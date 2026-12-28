import { enviarMarca } from './conta.js';
import { desenhar } from './desenho.js';
import { estado } from './estado.js';
import { guardar } from './guardados.js';
import { CODIGO_DE_FOTO } from './ofertas.js';
import { DIA } from './tempo.js';
import { ID_VALIDO, linkSeguro, textoCurto } from './texto.js';
import { JEITOS, LOJAS, TIPOS } from './vocabulario.js';

const PREFIXO = 'RESGATE1:';
const FORMATO = /^\s*RESGATE1:([A-Za-z0-9+/=\s]+)$/;
const ESTADOS = ['pego', 'salvo', 'oculto', ''];
const MAXIMO_DE_MARCAS = 20000;

export function gerarCodigo() {
  const linhas = Object.entries(estado.marcas).map(([id, marca]) => [
    id,
    marca.e,
    marca.q,
    marca.t,
    marca.p,
    marca.m,
    marca.v,
    marca.u,
    marca.k,
    marca.f || '',
  ]);
  const bytes = new TextEncoder().encode(JSON.stringify(linhas));
  return PREFIXO + btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
}

function lerCodigo(codigo) {
  try {
    const [, base64] = FORMATO.exec(codigo);
    const binario = atob(base64.replace(/\s/g, ''));
    const bytes = Uint8Array.from(binario, (caractere) => caractere.charCodeAt(0));
    const linhas = JSON.parse(new TextDecoder().decode(bytes));
    return Array.isArray(linhas) ? linhas : null;
  } catch {
    return null;
  }
}

const ehLinhaValida = (linha) =>
  Array.isArray(linha) &&
  typeof linha[0] === 'string' &&
  ID_VALIDO.test(linha[0]) &&
  ESTADOS.includes(linha[1]) &&
  Number.isFinite(linha[2]) &&
  linha[2] <= Date.now() + DIA;

const paraMarca = ([, e, q, titulo, plataforma, metodo, valor, url, tipo, foto]) => ({
  e,
  q,
  t: textoCurto(titulo, 160),
  p: LOJAS[plataforma] ? plataforma : 'outro',
  m: JEITOS[metodo] ? metodo : 'loja',
  v: textoCurto(valor, 40),
  u: linkSeguro(url),
  k: TIPOS[tipo] ? tipo : 'jogo',
  f: CODIGO_DE_FOTO.test(foto || '') ? foto : '',
});

/** Devolve quantas marcas eram novas, ou null se o código não for do FreeGameSpotter. */
export function juntarCodigo(codigo) {
  const linhas = lerCodigo(codigo);
  if (!linhas) return null;

  const novas = [];
  for (const linha of linhas.slice(0, MAXIMO_DE_MARCAS)) {
    if (!ehLinhaValida(linha)) continue;

    const [id, , instante] = linha;
    if (estado.marcas[id] && (estado.marcas[id].q || 0) >= instante) continue;

    estado.marcas[id] = paraMarca(linha);
    novas.push(id);
  }

  if (novas.length) {
    guardar();
    enviarMarca(...novas);
    desenhar();
  }
  return novas.length;
}
