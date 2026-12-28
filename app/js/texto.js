const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const ID_VALIDO = /^[\w.~:@+-]{1,150}$/;

export const escapar = (valor) =>
  String(valor ?? '').replace(/[&<>"']/g, (caractere) => ENTIDADES[caractere]);

export const semAcentos = (valor) =>
  String(valor || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const palavras = (valor) => semAcentos(valor).split(/\s+/).filter(Boolean);

export const linkSeguro = (url) => (/^https:\/\/[^\s"'<>]+$/.test(url || '') ? url : '');

export function textoCurto(valor, limite = 700) {
  if (typeof valor === 'string') return valor.slice(0, limite);
  return typeof valor === 'number' ? String(valor) : '';
}

export function listaDeTextos(valor) {
  if (!Array.isArray(valor)) return [];
  return valor
    .map((item) => textoCurto(item))
    .filter(Boolean)
    .slice(0, 12);
}

export const plural = (quantidade, singular, varios) => (quantidade === 1 ? singular : varios);

export const contar = (quantidade, singular, varios) =>
  `${quantidade} ${plural(quantidade, singular, varios)}`;
