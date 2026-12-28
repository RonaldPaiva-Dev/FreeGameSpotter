import { ENDERECO_EPIC, lerEpic } from './epic.js';
import { ENDERECO_GAMERPOWER, lerGamerPower } from './gamerpower.js';
import { simplificar } from './texto.js';

const CHAVE = 'resgate:vivo';
const MINUTO = 60 * 1000;
const HORA = 60 * MINUTO;

const leituras = lerGuardadas();
let grupos = null;
let gruposDoPacote = {};
let aoMudar = () => {};
let buscando = false;

function lerGuardadas() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || {};
  } catch {
    return {};
  }
}

function guardar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(leituras));
  } catch {
    // Sem espaço, a próxima abertura busca tudo de novo.
  }
}

const copiar = (dados) => JSON.parse(JSON.stringify(dados));

export const ultimaLeitura = () =>
  Math.max(0, ...Object.values(leituras).map((leitura) => Date.parse(leitura?.em) || 0));

const mesmoJogo = (a, b) =>
  a.plataforma === b.plataforma && simplificar(a.titulo) === simplificar(b.titulo);

// Na lista do pacote, o jogo do dia ainda aparece como misterioso. Só o horário liga um ao outro.
const mesmaEntregaMisteriosa = (daLista, daEpic) =>
  /^epic-jogo-misterioso-/.test(daLista.id) &&
  daLista.inicio &&
  Date.parse(daLista.inicio) === Date.parse(daEpic.inicio);

function atualizarComEpic(daLista, daEpic, misterioso) {
  const { inicio, fim, url, lidoEm } = daEpic;

  if (misterioso) {
    Object.assign(daLista, { inicio, fim, lidoEm, confirmada: true });
    return;
  }
  if (simplificar(daLista.titulo) === simplificar(daEpic.titulo)) {
    delete daLista.inicioDia;
    delete daLista.fimDia;
    Object.assign(daLista, { inicio, fim, url, lidoEm });
    return;
  }

  // O misterioso foi revelado. O id fica para não perder a marca de quem já salvou.
  const { id } = daLista;
  for (const campo of Object.keys(daLista)) delete daLista[campo];
  Object.assign(daLista, daEpic, { id });
}

function juntarEpic(lista) {
  const novas = [];
  for (const { mist: misterioso, ...lida } of leituras.epic.itens) {
    if (Date.parse(lida.fim) < Date.now()) continue;

    const oferta = { ...lida, lidoEm: leituras.epic.em };
    const repetida =
      (!misterioso && lista.find((item) => mesmoJogo(item, oferta))) ||
      lista.find((item) => mesmaEntregaMisteriosa(item, oferta));

    if (repetida) atualizarComEpic(repetida, oferta, misterioso);
    else novas.push({ ...oferta, desde: oferta.inicio });
  }
  return novas;
}

function juntarGamerPower(lista) {
  const { em, itens } = leituras.gp;
  const novas = [];
  for (const lida of itens) {
    const repetida = lista.find((item) => mesmoJogo(item, lida));
    if (repetida) repetida.lidoEm = em;
    else if (!novas.some((nova) => mesmoJogo(nova, lida))) novas.push({ ...lida, lidoEm: em });
  }
  return novas;
}

function juntarLeituras() {
  delete grupos['vivo-epic'];
  delete grupos['vivo-gp'];
  Object.assign(grupos, copiar(gruposDoPacote));

  const lista = Object.values(grupos)
    .flatMap((grupo) => grupo.itens || [])
    .filter(Boolean);
  if (leituras.epic) {
    const itens = juntarEpic(lista);
    grupos['vivo-epic'] = { atualizadoEm: leituras.epic.em, itens };
    lista.push(...itens);
  }
  if (leituras.gp) {
    grupos['vivo-gp'] = { atualizadoEm: leituras.gp.em, itens: juntarGamerPower(lista) };
  }
  aoMudar();
}

async function lerFonte(nome, endereco, interpretar) {
  try {
    const itens = interpretar(await window.casca.buscarTexto(endereco));
    leituras[nome] = { em: new Date().toISOString(), itens };
    return true;
  } catch (erro) {
    console.warn(nome, erro?.message || erro);
    return false;
  }
}

async function buscar() {
  if (buscando || !grupos) return;

  buscando = true;
  const resultados = await Promise.all([
    lerFonte('epic', ENDERECO_EPIC, lerEpic),
    lerFonte('gp', ENDERECO_GAMERPOWER, lerGamerPower),
  ]);
  buscando = false;

  if (resultados.some(Boolean)) {
    guardar();
    juntarLeituras();
  } else {
    aoMudar();
  }
}

function buscarSePassou(tempo) {
  const visivel = document.visibilityState === 'visible';
  if (visivel && Date.now() - ultimaLeitura() > tempo) buscar();
}

export function acompanhar(gruposDoApp, avisarMudanca) {
  grupos = gruposDoApp;
  aoMudar = avisarMudanca;
  gruposDoPacote = copiar(gruposDoApp);
  if (ultimaLeitura()) juntarLeituras();
  buscar();
}

document.addEventListener('visibilitychange', () => buscarSePassou(30 * MINUTO));
setInterval(() => buscarSePassou(3 * HORA), 10 * MINUTO);
addEventListener('online', () => setTimeout(buscar, 1500));
