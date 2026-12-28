import { desenhar } from './desenho.js';
import { estado } from './estado.js';
import { nativo } from './nativo.js';
import { prepararOfertas } from './ofertas.js';
import { linkSeguro, textoCurto } from './texto.js';

const gruposDoBanco = new Set();

async function lerArquivo(nome) {
  const resposta = await fetch(`dados/${nome}`);
  if (!resposta.ok) throw new Error(`${nome}: ${resposta.status}`);
  return resposta.json();
}

const ehGrupo = (grupo) => Array.isArray(grupo?.itens) && Boolean(Date.parse(grupo.atualizadoEm));

function atualizarOfertas() {
  prepararOfertas();
  desenhar();
}

function receberGruposDoArquivo(grupos) {
  for (const [nome, grupo] of Object.entries(grupos)) {
    if (gruposDoBanco.has(nome) || !ehGrupo(grupo)) continue;

    const atual = estado.grupos[nome];
    if (atual && Date.parse(atual.atualizadoEm) >= Date.parse(grupo.atualizadoEm)) continue;
    estado.grupos[nome] = grupo;
  }
}

export function receberGruposDoBanco(documentos) {
  let mudou = false;
  for (const documento of documentos) {
    const grupo = documento.data();
    gruposDoBanco.add(documento.id);
    if (!ehGrupo(grupo)) continue;
    estado.grupos[documento.id] = grupo;
    mudou = true;
  }
  if (!mudou) return;

  estado.carregou = true;
  atualizarOfertas();
}

async function carregarOfertas() {
  try {
    const { grupos } = await lerArquivo('ofertas.json');
    receberGruposDoArquivo(grupos || {});
  } catch {
    estado.falhou = true;
  }
  estado.carregou = true;
  atualizarOfertas();
  nativo?.ligar(estado.grupos, atualizarOfertas);
}

async function carregarFontes() {
  let arquivo;
  try {
    arquivo = await lerArquivo('fontes.json');
  } catch {
    return;
  }

  const fontes = Array.isArray(arquivo.fontes) ? arquivo.fontes : [];
  estado.fontes = fontes.filter((fonte) => textoCurto(fonte?.nome) && linkSeguro(fonte.url));
  estado.fontesDescartadas = arquivo.foraDaLista || [];
  estado.fontesConferidasEm = arquivo.lidoEm || '';
  if (['fontes', 'agora'].includes(estado.tela.aba)) desenhar();
}

export function carregarDados() {
  carregarOfertas();
  carregarFontes();
}
