import { opcoesDeLista } from '../componentes.js';
import { estado } from '../estado.js';
import { listarOfertas } from '../filtro.js';
import { ICONES } from '../icones.js';
import { contar } from '../texto.js';
import { JEITOS } from '../vocabulario.js';
import { formularioDePreferencias } from './preferencias.js';

const PRAZOS = [
  ['', 'Qualquer'],
  ['1', 'Acaba hoje'],
  ['3', 'Em até 3 dias'],
  ['7', 'Em até 7 dias'],
  ['sempre', 'Sempre grátis'],
  ['encerradas', 'Já acabaram'],
];

export const nomeDoPrazo = (id) => PRAZOS.find(([prazo]) => prazo === id)?.[1];

const OPCOES_DE_JEITO = [
  ['', 'Todos'],
  ...Object.entries(JEITOS).map(([id, { nome }]) => [id, nome]),
];

const ORDENS = [
  ['melhor', 'Melhores'],
  ['prazo', 'Acaba primeiro'],
  ['valor', 'Mais caros primeiro'],
  ['novas', 'Mais novas'],
  ['nome', 'Nome'],
];

function selecoes() {
  const { prazo, jeito } = estado.tela;
  return `
    <div class="selecoes">
      <label>Prazo <select id="filtro-prazo" data-filtro="prazo">${opcoesDeLista(PRAZOS, prazo)}</select></label>
      <label>Jeito <select id="filtro-jeito" data-filtro="jeito">${opcoesDeLista(OPCOES_DE_JEITO, jeito)}</select></label>
      <label>Ordem <select id="filtro-ordem" data-preferencia="ordem">${opcoesDeLista(ORDENS, estado.preferencias.ordem)}</select></label>
    </div>`;
}

export function telaFiltros() {
  const total = listarOfertas().ofertas.length;
  const textoDoBotao = total
    ? `Ver ${contar(total, 'oferta', 'ofertas')}`
    : 'Nenhuma oferta com esses filtros';

  return `
    <div class="painel">
      <button type="button" class="fechar" data-acao="fechar" aria-label="Fechar">${ICONES.fechar}</button>
      <h2>Filtros</h2>
      ${selecoes()}
      ${formularioDePreferencias('filtros')}
      <button type="button" class="botao largura-total" data-acao="fechar">${textoDoBotao}</button>
    </div>`;
}
