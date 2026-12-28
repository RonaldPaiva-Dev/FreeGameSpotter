import { estado } from './estado.js';
import { nativo } from './nativo.js';
import { DIA, fimDoDia, inicioDoDia, instante } from './tempo.js';
import { ID_VALIDO, linkSeguro, listaDeTextos, semAcentos, textoCurto } from './texto.js';
import { ASSINATURAS, JEITOS, LOJAS, TIPOS } from './vocabulario.js';

// "p12-4" é a posição 4 da folha fotos/p12.webp, que guarda nove fotos em 3x3.
export const CODIGO_DE_FOTO = /^([a-z]\w{0,15})-([0-8])$/;

const CAMPOS_DE_TEXTO = [
  'foto',
  'titulo',
  'plataforma',
  'quemDa',
  'fonte',
  'metodo',
  'tipo',
  'nota',
  'preco',
  'sobre',
  'regiao',
  'como',
  'desde',
  'lidoEm',
  'fim',
  'fimDia',
  'inicio',
  'inicioDia',
];

const REAIS_POR_DOLAR = 5.4;
const REAIS_POR_EURO = 6.3;

const PONTOS_POR_JEITO = {
  loja: 100,
  key: 70,
  tarefas: 55,
  recompensa: 45,
  assinatura: 45,
  temporario: 25,
  sorteio: 20,
  teste: 15,
};

const PONTOS_POR_LOJA = {
  epic: 28,
  gog: 28,
  steam: 25,
  playstation: 22,
  nintendo: 22,
  xbox: 20,
  amazon: 18,
  android: 4,
  ios: 4,
  itch: -12,
};

const PONTOS_POR_TIPO = { jogo: 0, dlc: -20, itens: -45 };

export function valorEmReais(preco) {
  if (!preco) return 0;

  const numero = preco
    .replace(/[^\d.,]/g, '')
    .replace(/\.(?=\d{3})/g, '')
    .replace(',', '.');
  const valor = parseFloat(numero) || 0;

  if (/R\$/.test(preco)) return valor;
  if (/US\$/.test(preco)) return valor * REAIS_POR_DOLAR;
  if (/€|£/.test(preco)) return valor * REAIS_POR_EURO;
  return 0;
}

function descobrirAssinatura(oferta) {
  if (oferta.metodo !== 'assinatura') return '';
  const origem = `${oferta.fonte} ${oferta.quemDa}`;
  return Object.keys(ASSINATURAS).find((id) => ASSINATURAS[id].padrao.test(origem)) || '';
}

function pontosFixos(oferta) {
  let pontos = PONTOS_POR_JEITO[oferta.metodo] + (PONTOS_POR_LOJA[oferta.plataforma] || 0);
  pontos +=
    Math.min(30, oferta.valor * 0.35) + (oferta.confirmada ? 15 : 0) + PONTOS_POR_TIPO[oferta.tipo];
  if (oferta.sempre) pontos -= 60;
  if (oferta.fonte === 'giveaway-su') pontos -= 25;
  if (oferta.destaque) pontos += 40;
  if (oferta.fontesQueConferem > 1) pontos += 6;
  return pontos;
}

function completarPrazo(oferta) {
  if (oferta.fim) oferta.fimMs = instante(oferta.fim);
  else oferta.fimMs = oferta.fimDia ? fimDoDia(oferta.fimDia) : 0;

  if (oferta.inicio) oferta.inicioMs = instante(oferta.inicio);
  else oferta.inicioMs = oferta.inicioDia ? inicioDoDia(oferta.inicioDia) : 0;

  if (!oferta.fimMs) oferta.fim = oferta.fimDia = '';
  if (!oferta.inicioMs) oferta.inicio = oferta.inicioDia = '';
}

function normalizar(bruta, grupoAtualizadoEm) {
  const oferta = {
    id: bruta.id,
    url: bruta.url,
    ondeLi: linkSeguro(bruta.ondeLi),
    confirmada: bruta.confirmada === true,
    fica: bruta.fica !== false,
    sempre: bruta.sempre === true,
    semData: bruta.semData === true,
    destaque: bruta.destaque === true,
    estoque: Number(bruta.estoque) || 0,
    fontesQueConferem: Number(bruta.fontesQueConferem) || 0,
    generos: listaDeTextos(bruta.generos),
    passos: listaDeTextos(bruta.passos),
    pede: listaDeTextos(bruta.pede),
  };
  for (const campo of CAMPOS_DE_TEXTO) oferta[campo] = textoCurto(bruta[campo]);

  if (!LOJAS[oferta.plataforma]) oferta.plataforma = 'outro';
  if (!JEITOS[oferta.metodo]) oferta.metodo = 'loja';
  if (!TIPOS[oferta.tipo]) oferta.tipo = 'jogo';
  if (!CODIGO_DE_FOTO.test(oferta.foto)) oferta.foto = '';
  if (nativo && linkSeguro(bruta.fotoUrl)) oferta.fotoUrl = bruta.fotoUrl;

  completarPrazo(oferta);
  oferta.lidoMs = instante(oferta.lidoEm) || instante(grupoAtualizadoEm);
  oferta.valor = valorEmReais(oferta.preco);
  oferta.assinatura = descobrirAssinatura(oferta);
  oferta.pontos = pontosFixos(oferta);
  oferta.textoDeBusca = semAcentos(
    [
      oferta.titulo,
      oferta.quemDa,
      LOJAS[oferta.plataforma],
      oferta.generos.join(' '),
      oferta.sobre,
    ].join(' '),
  );
  return oferta;
}

const ehValida = (bruta) =>
  bruta &&
  typeof bruta === 'object' &&
  ID_VALIDO.test(bruta.id) &&
  textoCurto(bruta.titulo) &&
  linkSeguro(bruta.url);

export function prepararOfertas() {
  const grupos = Object.values(estado.grupos);
  const porId = new Map();

  for (const grupo of grupos) {
    for (const bruta of grupo.itens || []) {
      if (!ehValida(bruta) || porId.has(bruta.id)) continue;
      porId.set(bruta.id, normalizar(bruta, grupo.atualizadoEm));
    }
  }

  estado.ofertas = [...porId.values()];
  estado.ultimaBusca = Math.max(0, ...grupos.map((grupo) => instante(grupo.atualizadoEm)));
}

export const tempoRestante = (oferta) => (oferta.fimMs ? oferta.fimMs - Date.now() : Infinity);

// Sem prazo e sem a busca diária, a versão instalada não tem como saber que a oferta acabou.
function sumiuDasFontes(oferta) {
  if (!nativo || oferta.fimMs || oferta.sempre || oferta.semData) return false;
  return Date.now() - Math.max(oferta.lidoMs, oferta.inicioMs) > 10 * DIA;
}

export function situacao(oferta) {
  const agora = Date.now();
  if (sumiuDasFontes(oferta) || (oferta.fimMs && oferta.fimMs < agora)) return 'encerrada';
  return oferta.inicioMs > agora || oferta.semData ? 'futura' : 'ativa';
}

export const ehNova = (oferta) =>
  estado.visitaAnterior && Date.parse(oferta.desde) > estado.visitaAnterior;

export function relevancia(oferta) {
  const restante = tempoRestante(oferta);
  let pontos = oferta.pontos;
  if (restante < 2 * DIA) pontos += 14;
  else if (restante < 7 * DIA) pontos += 6;
  if (estado.preferencias.assinaturas.includes(oferta.assinatura)) pontos += 40;
  return pontos;
}
