import { JEITOS } from './vocabulario.js';

export const OFERTAS_POR_PAGINA = 48;
export const FONTES_POR_PAGINA = 60;

export const PREFERENCIAS_PADRAO = {
  lojas: [],
  assinaturas: [],
  jeitos: Object.keys(JEITOS),
  soConfirmadas: false,
  mostrarPegos: false,
  sempre: false,
  itchFora: false,
  ordem: 'melhor',
  modo: 'auto',
  q: 0,
};

export const FILTROS_PADRAO = {
  tipo: 'jogo',
  busca: '',
  prazo: '',
  loja: '',
  jeito: '',
  limite: OFERTAS_POR_PAGINA,
};

export const estado = {
  grupos: {},
  ofertas: [],
  ultimaBusca: 0,
  carregou: false,
  falhou: false,

  fontes: [],
  fontesDescartadas: [],
  fontesConferidasEm: '',

  marcas: {},
  preferencias: { ...PREFERENCIAS_PADRAO },
  visitaAnterior: 0,

  sincronia: 'local',
  instalacao: null,

  tela: {
    aba: 'agora',
    ...FILTROS_PADRAO,
    meus: 'pego',
    buscaFontes: '',
    tipoFonte: 'dao',
    ordemFontes: 'ganho',
    limiteFontes: FONTES_POR_PAGINA,
  },
};

export const marcaDe = (id) => estado.marcas[id]?.e || '';

export const buscarOferta = (id) => estado.ofertas.find((oferta) => oferta.id === id);
