import { linkSeguro, textoCurto } from './texto.js';

export const ENDERECO_EPIC =
  'https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=pt-BR&country=BR';

const LOJA = 'https://store.epicgames.com/pt-BR';

const listarOfertas = (promocoes) =>
  (promocoes || []).flatMap((promocao) => promocao.promotionalOffers || []);

const deixaDeGraca = (oferta) =>
  oferta?.discountSetting?.discountPercentage === 0 &&
  Date.parse(oferta.startDate) &&
  Date.parse(oferta.endDate) > Date.now();

function acharPeriodoGratis({ promotions }) {
  const atuais = listarOfertas(promotions?.promotionalOffers);
  const futuras = listarOfertas(promotions?.upcomingPromotionalOffers);
  return [...atuais, ...futuras].find(deixaDeGraca);
}

function linkDoJogo(jogo, misterioso) {
  const slug = [
    jogo.catalogNs?.mappings?.[0]?.pageSlug,
    jogo.offerMappings?.[0]?.pageSlug,
    jogo.productSlug,
  ]
    .map((opcao) => textoCurto(opcao).replace(/\/home$/, ''))
    .find((opcao) => /^[\w-]+$/.test(opcao));

  return slug && !misterioso ? `${LOJA}/p/${slug}` : `${LOJA}/free-games`;
}

function precoNormal(jogo) {
  const preco = jogo.price?.totalPrice?.fmtPrice?.originalPrice;
  return /[1-9]/.test(preco || '') ? textoCurto(preco, 30).replace(/^R\$\s*/, 'R$ ') : '';
}

function fotoDoJogo({ keyImages }) {
  const fotos = keyImages || [];
  const foto =
    fotos.find(({ type }) => type === 'OfferImageWide')?.url ||
    fotos.find(({ type }) => type === 'DieselStoreFrontWide')?.url;
  return linkSeguro(foto);
}

function paraOferta(jogo, periodo) {
  const misterioso = /^mystery game/i.test(jogo.title);
  return {
    mist: misterioso,
    id: `epic-vivo-${textoCurto(jogo.id, 60).replace(/[^\w-]/g, '')}`,
    titulo: misterioso ? 'Jogo misterioso da Epic' : textoCurto(jogo.title),
    plataforma: 'epic',
    quemDa: 'Epic Games Store',
    fonte: 'epic-pagina-jogos-gratis',
    metodo: 'loja',
    tipo: 'jogo',
    url: linkDoJogo(jogo, misterioso),
    inicio: new Date(periodo.startDate).toISOString(),
    fim: new Date(periodo.endDate).toISOString(),
    preco: precoNormal(jogo),
    passos: [
      'Abra a página do jogo na Epic',
      'Entre na sua conta',
      'Clique em Obter e confira se o total é zero',
    ],
    pede: ['Conta Epic (gratuita)'],
    generos: [],
    confirmada: true,
    como: 'Lista oficial de jogos grátis da Epic para o Brasil, lida por este aparelho.',
    fotoUrl: fotoDoJogo(jogo),
  };
}

export function lerEpic(texto) {
  const jogos = JSON.parse(texto)?.data?.Catalog?.searchStore?.elements;
  if (!Array.isArray(jogos)) throw new Error('a lista da Epic mudou de formato');

  return jogos.flatMap((jogo) => {
    const periodo = acharPeriodoGratis(jogo);
    return periodo && textoCurto(jogo.title) ? [paraOferta(jogo, periodo)] : [];
  });
}
