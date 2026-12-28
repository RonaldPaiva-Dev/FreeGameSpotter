import { linkSeguro, simplificar, textoCurto } from './texto.js';

export const ENDERECO_GAMERPOWER = 'https://www.gamerpower.com/api/giveaways';

const PLATAFORMAS = [
  [/epic/i, 'epic'],
  [/steam/i, 'steam'],
  [/gog/i, 'gog'],
  [/itch/i, 'itch'],
  [/android/i, 'android'],
  [/ios/i, 'ios'],
  [/playstation/i, 'playstation'],
  [/xbox/i, 'xbox'],
  [/switch|nintendo/i, 'nintendo'],
  [/ubisoft/i, 'ubisoft'],
  [/origin|\bea\b/i, 'ea'],
  [/drm/i, 'drm-free'],
];

const LOJA_NO_TITULO =
  /\s*\((epic games?|steam|gog|itch\.?io|indiegala|android|ios|pc|stove|microsoft store|xbox[^)]*|ps\d[^)]*)\)/gi;
const FINAL_DO_TITULO = /\s+(key\s+)?giveaway\s*$/i;

function descobrirPlataforma(plataformas, titulo) {
  const [, plataforma] = PLATAFORMAS.find(([padrao]) => padrao.test(plataformas)) || [];
  if (plataforma) return plataforma;
  return /indiegala/i.test(titulo) ? 'indiegala' : 'outro';
}

function descobrirTipo(tipo, ehTeste) {
  if (ehTeste || /game/i.test(tipo)) return 'jogo';
  return /dlc/i.test(tipo) ? 'dlc' : 'itens';
}

function descobrirMetodo(titulo, ehTeste) {
  if (ehTeste) return 'teste';
  return /\bkeys?\b/i.test(titulo) ? 'tarefas' : 'loja';
}

const limparTitulo = (titulo) =>
  titulo.replace(LOJA_NO_TITULO, '').replace(FINAL_DO_TITULO, '').trim() || titulo;

function emDolares(valor) {
  if (!/\d/.test(textoCurto(valor))) return '';
  return textoCurto(valor, 20)
    .replace(/^\$/, 'US$ ')
    .replace(/\.(\d\d)$/, ',$1');
}

function paraOferta(sorteio) {
  const titulo = textoCurto(sorteio.title);
  const ehTeste = /early|beta/i.test(sorteio.type);
  const [, fimDia] = /^(\d{4}-\d\d-\d\d) /.exec(textoCurto(sorteio.end_date)) || [];
  const id = parseInt(sorteio.id, 10) || simplificar(titulo).replace(/ /g, '-').slice(0, 80);

  return {
    id: `gp-${id}`,
    titulo: limparTitulo(titulo),
    plataforma: descobrirPlataforma(textoCurto(sorteio.platforms), titulo),
    quemDa: 'Lista do GamerPower',
    fonte: 'gamerpower',
    metodo: descobrirMetodo(titulo, ehTeste),
    tipo: descobrirTipo(sorteio.type, ehTeste),
    url: sorteio.open_giveaway_url,
    ondeLi: linkSeguro(sorteio.gamerpower_url),
    ...(fimDia && { fimDia }),
    preco: emDolares(sorteio.worth),
    passos: [
      'Abra a página da oferta',
      'Siga o que ela pede, porque os passos mudam de oferta para oferta',
      'Confira se o total é zero antes de concluir',
    ],
    pede: [],
    generos: [],
    desde: `${textoCurto(sorteio.published_date).replace(' ', 'T')}Z`,
    confirmada: false,
    como: 'Está na lista do GamerPower, lida por este aparelho. A página da oferta não foi conferida.',
    fotoUrl: linkSeguro(sorteio.image) || linkSeguro(sorteio.thumbnail),
  };
}

const estaValendo = (sorteio) =>
  sorteio &&
  sorteio.status !== 'Expired' &&
  textoCurto(sorteio.title) &&
  linkSeguro(sorteio.open_giveaway_url);

export function lerGamerPower(texto) {
  const resposta = JSON.parse(texto);
  if (Array.isArray(resposta)) return resposta.filter(estaValendo).map(paraOferta);

  // Sem nenhuma oferta, a API responde com um objeto de status 0.
  if (resposta?.status === 0) return [];
  throw new Error('a lista do GamerPower mudou de formato');
}
