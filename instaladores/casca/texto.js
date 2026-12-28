export const linkSeguro = (url) => (/^https:\/\/[^\s"'<>]+$/.test(url || '') ? url : '');

export const textoCurto = (valor, limite = 200) =>
  typeof valor === 'string' ? valor.slice(0, limite) : '';

export const simplificar = (titulo) =>
  textoCurto(titulo)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
