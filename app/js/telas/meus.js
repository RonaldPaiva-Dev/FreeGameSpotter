import {
  etiqueta,
  faixa,
  foto,
  linkDaOferta,
  nomeDaLoja,
  prazo,
  segmentos,
  vazio,
  verbo,
} from '../componentes.js';
import { buscarOferta, estado } from '../estado.js';
import { ICONES } from '../icones.js';
import { situacao, valorEmReais } from '../ofertas.js';
import { diaCompleto } from '../tempo.js';
import { contar, escapar, textoCurto } from '../texto.js';
import { LOJAS } from '../vocabulario.js';

const ULTIMA_DATA_POSSIVEL = 8e15;

const LISTAS = {
  pego: {
    nome: 'Resgatados',
    verbo: 'Marcado',
    tirar: 'Não resgatei',
    vazio: [
      'Nada resgatado ainda',
      'Depois de pegar um jogo na loja, toque em “Já resgatei”. Ele sai da lista e vem para cá.',
    ],
  },
  salvo: {
    nome: 'Salvos',
    verbo: 'Salvo',
    tirar: 'Tirar',
    vazio: ['Nada salvo ainda', 'Abra os detalhes de um jogo e toque em “Salvar”.'],
  },
  oculto: {
    nome: 'Escondidos',
    verbo: 'Escondido',
    tirar: 'Mostrar de novo',
    vazio: ['Nada escondido', 'Nos detalhes de um jogo que não interessa, toque em “Esconder”.'],
  },
};

function separarPorLista() {
  const separadas = { pego: [], salvo: [], oculto: [] };
  for (const [id, marca] of Object.entries(estado.marcas)) {
    separadas[marca.e]?.push({ ...marca, id, v: textoCurto(marca.v) });
  }
  for (const marcas of Object.values(separadas)) marcas.sort((a, b) => b.q - a.q);
  return separadas;
}

function botoesDoSalvo(oferta) {
  return `
    ${linkDaOferta(oferta, verbo(oferta))}
    <button type="button" class="botao-secundario" data-acao="pego">
      ${ICONES.visto}
      <span>Já resgatei</span>
    </button>`;
}

// A oferta pode já ter saído da lista. Nesse caso, a própria marca tem o que mostrar.
function item(marca) {
  const oferta = buscarOferta(marca.id);
  const lista = LISTAS[estado.tela.meus];
  const naListaDeSalvos = estado.tela.meus === 'salvo';
  const encerrada = !oferta || situacao(oferta) === 'encerrada';

  const plataforma = oferta?.plataforma || (LOJAS[marca.p] ? marca.p : 'outro');
  const nome = escapar(oferta?.titulo || textoCurto(marca.t) || marca.id);
  const data = diaCompleto(Math.min(marca.q, ULTIMA_DATA_POSSIVEL));

  return `
    <li class="jogo" data-id="${escapar(marca.id)}" data-plataforma="${plataforma}">
      <span class="capa">${foto({ foto: oferta?.foto || marca.f })}</span>
      <div class="descricao">
        ${nomeDaLoja(plataforma)}
        <h3>${oferta ? `<button type="button" data-acao="detalhes">${nome}</button>` : nome}</h3>
        <p class="informacoes">
          <span class="prazo">${lista.verbo} em ${data}</span>
          ${marca.v ? `<s>${escapar(marca.v)}</s>` : ''}
          ${oferta && naListaDeSalvos ? prazo(oferta) : ''}
          ${encerrada ? etiqueta('Oferta encerrada') : ''}
        </p>
      </div>
      <div class="acoes">
        ${naListaDeSalvos && !encerrada ? botoesDoSalvo(oferta) : ''}
        <button type="button" class="botao-secundario" data-acao="tirar">${lista.tirar}</button>
      </div>
    </li>`;
}

export function telaMeus() {
  const separadas = separarPorLista();
  const escolhida = estado.tela.meus;
  const marcas = separadas[escolhida];
  const { pego } = separadas;
  const soma = pego.reduce((total, marca) => total + valorEmReais(marca.v), 0);

  const titulo = pego.length
    ? contar(pego.length, 'resgate marcado', 'resgates marcados')
    : 'Seus resgates';
  const texto = soma
    ? `Cerca de R$ ${Math.round(soma).toLocaleString('pt-BR')} em preço normal, com dólar a R$ 5,40.`
    : 'O que você marcar como resgatado, salvo ou escondido fica guardado aqui.';

  const seletor = segmentos({
    rotulo: 'Lista',
    acao: 'filtrar-meus',
    atual: escolhida,
    opcoes: Object.entries(LISTAS).map(([id, { nome }]) => [
      id,
      `${nome} (${separadas[id].length})`,
    ]),
  });
  const lista = marcas.length
    ? `<ul class="jogos lista">${marcas.map(item).join('')}</ul>`
    : vazio(...LISTAS[escolhida].vazio, '<a class="botao" href="#agora">Ver jogos de agora</a>');

  return `
    ${faixa(titulo, texto)}
    <div class="limite pagina">${seletor}${lista}</div>`;
}
