const icone = (desenho) => `<svg viewBox="0 0 24 24">${desenho}</svg>`;

export const ICONES = {
  visto: icone('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  linkExterno: icone('<path d="M10 5H5v14h14v-5M13 4h7v7M20 4l-9 9"/>'),
  filtros: icone('<path d="M4 7h16M7 12h10M10 17h4"/>'),
  fechar: icone('<path d="M6 6l12 12M18 6L6 18"/>'),
  lupa: icone('<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>'),
  marcador: icone('<path d="M6 4h12v16l-6-4-6 4z"/>'),
};
