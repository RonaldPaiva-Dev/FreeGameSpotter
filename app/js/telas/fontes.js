import { carregando, etiqueta, faixa, opcoesDeLista, segmentos, vazio } from '../componentes.js';
import { estado } from '../estado.js';
import { ICONES } from '../icones.js';
import { situacao } from '../ofertas.js';
import { diaCurto } from '../tempo.js';
import { contar, escapar, linkSeguro, palavras, semAcentos } from '../texto.js';
import { daJogos, TIPOS_DE_FONTE } from '../vocabulario.js';

const NOTA_MAXIMA = 5;

const ORDENS = [
  ['ganho', 'Maior ganho'],
  ['esforco', 'Menor esforço'],
  ['nome', 'Nome'],
];

const COMPARACOES = {
  ganho: (a, b) =>
    b.aberta - a.aberta || b.ganho - a.ganho || a.risco - b.risco || a.esforco - b.esforco,
  esforco: (a, b) => a.esforco - b.esforco || b.ganho - a.ganho,
  nome: (a, b) => a.nome.localeCompare(b.nome, 'pt'),
};

const contem = (texto, termos) => termos.every((termo) => semAcentos(texto).includes(termo));

function nivel(valor, nome) {
  const nota = Math.max(1, Math.min(NOTA_MAXIMA, Math.round(Number(valor)) || 1));
  const barras = Array.from(
    { length: NOTA_MAXIMA },
    (_, indice) => `<i${indice < nota ? ' class="cheio"' : ''}></i>`,
  );
  return `
    <span class="nivel">
      <small>${nome} ${nota}/${NOTA_MAXIMA}</small>
      <span role="img" aria-label="${nota} de ${NOTA_MAXIMA}">${barras.join('')}</span>
    </span>`;
}

function contarOfertasDaFonte(fonte) {
  const ids = [fonte.id, ...(fonte.apelidos || [])];
  return estado.ofertas.filter(
    (oferta) => ids.includes(oferta.fonte) && situacao(oferta) !== 'encerrada',
  ).length;
}

function itemDeFonte(fonte) {
  const ofertas = contarOfertasDaFonte(fonte);
  const noApp = ofertas
    ? `${contar(ofertas, 'oferta', 'ofertas')} no app`
    : 'Só link: abra o site para ver';

  return `
    <li class="fonte" data-fonte="${escapar(fonte.id)}">
      <div class="fonte-topo">
        <h3><a href="${escapar(linkSeguro(fonte.url))}" target="_blank" rel="noopener noreferrer">${escapar(fonte.nome)}${ICONES.linkExterno}</a></h3>
        ${etiqueta(escapar(TIPOS_DE_FONTE[fonte.tipo] || fonte.tipo))}
      </div>
      <p>${escapar(fonte.da)}</p>
      <div class="niveis">
        ${nivel(fonte.ganho, 'Ganho')}
        ${nivel(fonte.esforco, 'Esforço')}
        ${nivel(fonte.risco, 'Risco')}
      </div>
      <p class="informacoes">
        <span class="prazo">${noApp}</span>
        ${fonte.aberta ? '' : etiqueta('Não abriu quando conferimos')}
        ${fonte.brasil === 'nao' ? etiqueta('Não vale no Brasil') : ''}
      </p>
      <details>
        <summary>O que pede e como funciona</summary>
        <dl>
          <dt>Pede</dt>
          <dd>${escapar((fonte.pede || []).join('; ') || 'Nada')}</dd>
          <dt>Quando sai</dt>
          <dd>${escapar(fonte.frequencia || 'Sem ritmo certo')}</dd>
          <dt>Vale a pena?</dt>
          <dd>${escapar(fonte.porque)}</dd>
        </dl>
      </details>
    </li>`;
}

function listaDeDescartadas(termos) {
  const itens = estado.fontesDescartadas
    .filter((fonte) => contem(`${fonte.nome} ${fonte.porque}`, termos))
    .map(
      (fonte) => `
        <li class="fonte">
          <h3>${escapar(fonte.nome)}</h3>
          <p>${escapar(fonte.porque)}</p>
        </li>`,
    );
  return `<ul class="fontes">${itens.join('')}</ul>`;
}

export function listaDeFontes() {
  const { buscaFontes, limiteFontes, ordemFontes, tipoFonte } = estado.tela;
  const termos = palavras(buscaFontes);

  if (!estado.fontes.length) return carregando('Abrindo as fontes…');
  if (tipoFonte === 'fora') return listaDeDescartadas(termos);

  const fontes = estado.fontes
    .filter((fonte) => daJogos(fonte) === (tipoFonte === 'dao'))
    .filter(({ nome, da, tipo, url }) =>
      contem([nome, da, TIPOS_DE_FONTE[tipo], url].join(' '), termos),
    )
    .sort(COMPARACOES[ordemFontes]);

  if (!fontes.length) {
    return vazio(
      'Nenhuma fonte com essa busca',
      'Tente o nome de uma loja, de um site ou de uma comunidade.',
    );
  }

  const mostrarMais =
    fontes.length > limiteFontes
      ? '<button type="button" class="botao-secundario mostrar-mais" data-acao="mais-fontes">Mostrar mais fontes</button>'
      : '';
  return `
    <p class="contagem" role="status">${contar(fontes.length, 'fonte', 'fontes')}</p>
    <ul class="fontes">${fontes.slice(0, limiteFontes).map(itemDeFonte).join('')}</ul>
    ${mostrarMais}`;
}

function resumo() {
  const dao = estado.fontes.filter(daJogos).length;
  const avisam = estado.fontes.length - dao;
  const conferidasEm = estado.fontesConferidasEm
    ? `Conferidas em ${escapar(diaCurto(Date.parse(estado.fontesConferidasEm)))}.`
    : '';
  return `${dao} dão jogos, chaves ou itens. Os outros ${avisam} avisam quando aparece algo. ${conferidasEm}`;
}

export function telaFontes() {
  const { buscaFontes, ordemFontes, tipoFonte } = estado.tela;
  const titulo = estado.fontes.length
    ? `${estado.fontes.length} lugares para achar jogo grátis`
    : 'Lugares para achar jogo grátis';
  const tipos = segmentos({
    rotulo: 'Tipo de fonte',
    acao: 'filtrar-fontes',
    atual: tipoFonte,
    opcoes: [
      ['dao', 'Dão jogos'],
      ['avisam', 'Avisam'],
      ['fora', 'Ficaram de fora'],
    ],
  });

  return `
    ${faixa(titulo, resumo())}
    <div class="limite pagina">
      <div class="barra">
        <label class="busca">
          ${ICONES.lupa}
          <input id="busca-de-fontes" type="search" placeholder="Buscar fonte" value="${escapar(buscaFontes)}" autocomplete="off" aria-label="Buscar fonte">
        </label>
        <label class="ordem">Ordem <select id="ordem-das-fontes" data-filtro="ordemFontes">${opcoesDeLista(ORDENS, ordemFontes)}</select></label>
      </div>
      ${tipos}
      <div id="lista-de-fontes">${listaDeFontes()}</div>
    </div>`;
}
