import { buscarOferta } from './estado.js';
import { devolverFoco, lembrarFoco } from './foco.js';
import { caixaDeAviso, dialogoDetalhes, dialogoFiltros } from './pagina.js';
import { telaDetalhes } from './telas/detalhes.js';
import { telaFiltros } from './telas/filtros.js';

let origem = null;

function lembrarOrigem() {
  const foco = lembrarFoco();
  if (foco) origem = { foco, elemento: document.activeElement };
}

export function abrirDetalhes(id) {
  if (!dialogoDetalhes.open) lembrarOrigem();

  const oferta = buscarOferta(id);
  if (!oferta) return;

  dialogoDetalhes.innerHTML = telaDetalhes(oferta);
  if (!dialogoDetalhes.open) dialogoDetalhes.showModal();
  dialogoDetalhes.scrollTop = 0;
}

export function abrirFiltros(botao) {
  const foco = lembrarFoco() || { dados: JSON.stringify(botao.dataset) };
  origem = { foco, elemento: botao };
  dialogoFiltros.innerHTML = telaFiltros();
  dialogoFiltros.showModal();
}

// O navegador devolve o foco sozinho, menos quando o botão de origem foi refeito.
function aoFechar({ currentTarget: dialogo }) {
  if (caixaDeAviso.parentNode === dialogo) document.body.append(caixaDeAviso);

  if (origem && !origem.elemento.isConnected) {
    devolverFoco({ ...origem.foco, dialogo: '' });
  }
  origem = null;
}

for (const dialogo of [dialogoDetalhes, dialogoFiltros]) {
  dialogo.addEventListener('close', aoFechar);
}
