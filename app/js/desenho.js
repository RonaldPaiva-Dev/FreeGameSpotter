import { buscarOferta, estado } from './estado.js';
import { devolverFoco, lembrarFoco } from './foco.js';
import {
  caixaDeAviso,
  conteudo,
  dialogoDetalhes,
  dialogoFiltros,
  lugarDoAviso,
  selecionar,
} from './pagina.js';
import { listaDeOfertas, telaAgora, vitrine } from './telas/agora.js';
import { telaAjustes } from './telas/ajustes.js';
import { telaDetalhes } from './telas/detalhes.js';
import { telaEmBreve } from './telas/em-breve.js';
import { telaFiltros } from './telas/filtros.js';
import { listaDeFontes, telaFontes } from './telas/fontes.js';
import { telaMeus } from './telas/meus.js';

const TELAS = {
  agora: telaAgora,
  'em-breve': telaEmBreve,
  meus: telaMeus,
  fontes: telaFontes,
  ajustes: telaAjustes,
};

const AREAS_QUE_ROLAM_DE_LADO = ['.estante', '.chips.rolavel'];

export const existeTela = (aba) => aba in TELAS;

// Quando uma versão nova é publicada no Claude, a página recarrega e retoma a tela deste ponto.
function lembrarTela() {
  window.claude?.hot?.snapshot?.(() => ({ ver: estado.tela }));
}

function marcarAbaAtual() {
  for (const aba of document.querySelectorAll('[data-aba]')) {
    if (aba.dataset.aba === estado.tela.aba) aba.setAttribute('aria-current', 'page');
    else aba.removeAttribute('aria-current');
  }
}

function lembrarRolagem() {
  const rolagens = AREAS_QUE_ROLAM_DE_LADO.map((seletor) => [
    seletor,
    selecionar(seletor)?.scrollLeft || 0,
  ]);
  return () => {
    for (const [seletor, rolagem] of rolagens) {
      const area = selecionar(seletor);
      if (area) area.scrollLeft = rolagem;
    }
  };
}

function lembrarFontesAbertas() {
  const abertas = [...document.querySelectorAll('.fonte details[open]')].map(
    (detalhes) => detalhes.closest('.fonte').dataset.fonte,
  );
  return () => {
    for (const fonte of document.querySelectorAll('.fonte[data-fonte]')) {
      if (abertas.includes(fonte.dataset.fonte)) selecionar('details', fonte).open = true;
    }
  };
}

function trocarMantendoRolagem(dialogo, html) {
  const { scrollTop } = dialogo;
  dialogo.innerHTML = html;
  dialogo.scrollTop = scrollTop;
}

function atualizarDialogos() {
  if (dialogoDetalhes.open) {
    const oferta = buscarOferta(selecionar('.painel', dialogoDetalhes)?.dataset.id);
    if (oferta) trocarMantendoRolagem(dialogoDetalhes, telaDetalhes(oferta));
  }
  if (dialogoFiltros.open) trocarMantendoRolagem(dialogoFiltros, telaFiltros());

  // Trocar o conteúdo do diálogo tira o aviso que estava dentro dele.
  if (!caixaDeAviso.hidden && !caixaDeAviso.isConnected) lugarDoAviso().append(caixaDeAviso);
}

export function desenhar() {
  const foco = lembrarFoco();
  const devolverRolagem = lembrarRolagem();
  const reabrirFontes = lembrarFontesAbertas();

  marcarAbaAtual();
  conteudo.innerHTML = TELAS[estado.tela.aba]();

  devolverRolagem();
  reabrirFontes();
  atualizarDialogos();
  devolverFoco(foco);
  lembrarTela();
}

// Estas atualizações parciais mantêm o campo de busca intacto enquanto a pessoa digita.
export function desenharOfertas() {
  const lista = selecionar('#lista-de-ofertas');
  if (!lista) {
    desenhar();
    return;
  }
  lista.innerHTML = listaDeOfertas();
  lembrarTela();
}

export function desenharFontes() {
  selecionar('#lista-de-fontes').innerHTML = listaDeFontes();
  lembrarTela();
}

export function atualizarTela() {
  const buscando = estado.tela.aba === 'agora' && document.activeElement?.id === 'busca';
  if (!buscando) {
    desenhar();
    return;
  }
  selecionar('.vitrine').outerHTML = vitrine();
  desenharOfertas();
}
