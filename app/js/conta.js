import { desenhar } from './desenho.js';
import { estado } from './estado.js';
import { completarPreferencias, guardar } from './guardados.js';

const ERROS_SEM_VOLTA = ['revoked', 'not_granted', 'quota_exceeded', 'capability_disabled'];
const ESPERA_MAXIMA = 60_000;

const inicioDaSessao = Date.now();

const marcasNaFila = new Set();
let preferenciasNaFila = false;

let banco = null;
let pasta = '';
let conectado = false;
let enviando = false;
let falhasSeguidas = 0;
let proximaTentativa = 0;

const documentosCriados = new Set();

const temPendencias = () => marcasNaFila.size > 0 || preferenciasNaFila;

function redesenharAjustes() {
  if (estado.tela.aba === 'ajustes') desenhar();
}

// As marcas se dividem em 16 documentos, de b0 a bf. Mudar a conta separa as marcas já salvas.
function documentoDaMarca(id) {
  let hash = 0;
  for (const caractere of id) hash = (hash * 31 + caractere.codePointAt(0)) >>> 0;
  return `b${(hash % 16).toString(16)}`;
}

function gravar(documento, dados) {
  const referencia = banco.doc(`${pasta}/${documento}`);
  return documentosCriados.has(documento) ? referencia.update(dados) : referencia.set(dados);
}

async function gravarPreferencias() {
  const enviadas = estado.preferencias;
  await banco.doc(`${pasta}/prefs`).set({ tipo: 'prefs', ...enviadas });
  documentosCriados.add('prefs');
  if (estado.preferencias.q === enviadas.q) preferenciasNaFila = false;
}

async function gravarMarcas() {
  const [primeira] = marcasNaFila;
  const documento = documentoDaMarca(primeira);
  const ids = [...marcasNaFila].filter((id) => documentoDaMarca(id) === documento);
  const itens = Object.fromEntries(ids.map((id) => [id, { ...estado.marcas[id] }]));

  await gravar(documento, { tipo: 'marcas', itens });
  documentosCriados.add(documento);

  // Uma marca que mudou durante o envio continua na fila.
  for (const id of ids) {
    if (estado.marcas[id]?.q === itens[id].q) marcasNaFila.delete(id);
  }
}

function tratarFalha(erro) {
  if (erro?.code === 'invalid_argument') {
    estado.sincronia = 'recusado';
    return;
  }
  if (ERROS_SEM_VOLTA.includes(erro?.code)) {
    estado.sincronia = 'local';
    conectado = false;
    return;
  }

  estado.sincronia = 'pendente';
  falhasSeguidas += 1;
  const espera = Math.min(ESPERA_MAXIMA, 1500 * 2 ** falhasSeguidas);
  const variacao = 0.7 + Math.random() * 0.6;
  proximaTentativa = setTimeout(enviarFila, espera * variacao);
}

async function enviarFila() {
  if (enviando || !conectado || estado.sincronia === 'recusado' || !temPendencias()) return;

  enviando = true;
  clearTimeout(proximaTentativa);
  try {
    while (temPendencias()) {
      await (preferenciasNaFila ? gravarPreferencias() : gravarMarcas());
      falhasSeguidas = 0;
      estado.sincronia = 'conta';
    }
  } catch (erro) {
    tratarFalha(erro);
  } finally {
    enviando = false;
    redesenharAjustes();
  }
}

export function enviarMarca(...ids) {
  for (const id of ids) marcasNaFila.add(id);
  enviarFila();
}

export function enviarPreferencias() {
  preferenciasNaFila = true;
  enviarFila();
}

function receberPreferencias({ tipo, ...recebidas }) {
  if ((recebidas.q || 0) <= (estado.preferencias.q || 0)) return false;
  estado.preferencias = completarPreferencias(recebidas);
  return true;
}

function receberMarcas(itens, instantes) {
  let mudou = false;
  for (const [id, marca] of Object.entries(itens)) {
    if (!marca || typeof marca !== 'object' || !Number.isFinite(marca.q)) continue;

    instantes[id] = marca.q;
    if (!estado.marcas[id] || marca.q > (estado.marcas[id].q || 0)) {
      estado.marcas[id] = { ...marca };
      mudou = true;
    }
  }
  return mudou;
}

function enfileirarDiferencas(instantesNaConta, preferenciasNaConta) {
  for (const [id, marca] of Object.entries(estado.marcas)) {
    if ((marca.q || 0) > (instantesNaConta[id] || 0)) marcasNaFila.add(id);
  }
  if ((estado.preferencias.q || 0) > preferenciasNaConta) preferenciasNaFila = true;
}

function confirmarConexao(contaVazia, instantesNaConta, preferenciasNaConta) {
  if (!conectado) {
    conectado = true;
    enfileirarDiferencas(instantesNaConta, preferenciasNaConta);
  }
  if (estado.sincronia === 'local' || estado.sincronia === 'pendente') {
    estado.sincronia = contaVazia ? 'pronto' : 'conta';
  }
  enviarFila();
}

function receberDocumentos(retorno) {
  const veioDoServidor = !retorno.metadata.fromCache;
  const instantesNaConta = {};
  let preferenciasNaConta = 0;
  let mudou = false;

  for (const documento of retorno.docs) {
    const dados = documento.data();
    if (!dados) continue;
    if (veioDoServidor) documentosCriados.add(documento.id);

    if (dados.tipo === 'prefs') {
      preferenciasNaConta = dados.q || 0;
      mudou = receberPreferencias(dados) || mudou;
    } else if (dados.tipo === 'marcas' && dados.itens) {
      mudou = receberMarcas(dados.itens, instantesNaConta) || mudou;
    }
  }

  if (veioDoServidor) {
    confirmarConexao(!retorno.docs.length, instantesNaConta, preferenciasNaConta);
  }
  if (mudou) {
    guardar();
    desenhar();
  } else {
    redesenharAjustes();
  }
}

export function sincronizar(novoBanco, usuario) {
  banco = novoBanco;
  pasta = `data/users/${usuario}`;

  // O que foi marcado antes de a conta abrir também precisa subir.
  for (const [id, marca] of Object.entries(estado.marcas)) {
    if (marca.q > inicioDaSessao) marcasNaFila.add(id);
  }

  banco
    .collection(pasta)
    .limit(100)
    .onSnapshot(receberDocumentos, () => {
      conectado = false;
      if (estado.sincronia !== 'recusado') estado.sincronia = 'local';
    });
}

addEventListener('online', () => {
  falhasSeguidas = 0;
  enviarFila();
});
