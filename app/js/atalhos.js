import { limparBusca } from './campos.js';
import { conteudo, dialogoDetalhes, dialogoFiltros, selecionar } from './pagina.js';

const ITENS = '.jogo, .entrega';

const itemEmFoco = () => document.activeElement.closest(ITENS);

function irParaBusca(evento) {
  const busca = selecionar('#busca, #busca-de-fontes');
  if (!busca) return;
  evento.preventDefault();
  busca.focus();
}

function andar(evento, passo) {
  const itens = [...conteudo.querySelectorAll(ITENS)];
  if (!itens.length) return;

  const atual = itens.indexOf(itemEmFoco());
  const destino = atual < 0 ? 0 : Math.max(0, Math.min(itens.length - 1, atual + passo));
  selecionar('h3 button', itens[destino])?.focus();
  itens[destino].scrollIntoView({ block: 'nearest' });
  evento.preventDefault();
}

function marcarEmFoco() {
  const jogo = document.activeElement.closest('.jogo');
  jogo?.querySelector('[data-acao="pego"]')?.click();
}

const ATALHOS = {
  '/': irParaBusca,
  j: (evento) => andar(evento, 1),
  k: (evento) => andar(evento, -1),
  r: marcarEmFoco,
};

document.addEventListener('keydown', (evento) => {
  const { target, key } = evento;
  const temModificador = evento.ctrlKey || evento.metaKey || evento.altKey;

  if (temModificador || target.matches('input, select, textarea')) {
    if (key === 'Escape' && limparBusca(target)) evento.preventDefault();
    return;
  }
  if (dialogoDetalhes.open || dialogoFiltros.open) return;
  ATALHOS[key.toLowerCase()]?.(evento);
});
