import { conteudo } from './pagina.js';

const NA_ESTANTE = '.estante li';

const comoTexto = (dados) => JSON.stringify(dados);

/** Descreve o elemento em foco, para achá-lo de novo depois que a tela for refeita. */
export function lembrarFoco() {
  const elemento = document.activeElement;
  if (!elemento || elemento === document.body) return null;

  const item = elemento.closest('[data-id]');
  return {
    id: elemento.id,
    acao: elemento.dataset.acao,
    dados: comoTexto(elemento.dataset),
    cursor: elemento.selectionStart,
    dialogo: elemento.closest('dialog')?.id,
    oferta: item?.dataset.id,
    naEstante: Boolean(item?.matches(NA_ESTANTE)),
    posicao: item ? [...conteudo.querySelectorAll('[data-id]')].indexOf(item) : -1,
  };
}

// A oferta pode aparecer na estante e na lista. Se ela saiu da tela, vale a que ficou no lugar.
function acharNaOferta(foco, raiz) {
  const iguais = [...raiz.querySelectorAll('[data-id]')].filter(
    (item) => item.dataset.id === foco.oferta,
  );
  const item = iguais.find((igual) => igual.matches(NA_ESTANTE) === foco.naEstante) || iguais[0];
  const botao = item?.querySelector(`[data-acao="${foco.acao || 'detalhes'}"]`);
  if (botao || foco.posicao < 0) return botao;

  return conteudo.querySelectorAll('[data-id]')[foco.posicao]?.querySelector('[data-acao]');
}

function acharElemento(foco) {
  const raiz = foco.dialogo ? document.getElementById(foco.dialogo) : conteudo;
  const porId = foco.id && document.getElementById(foco.id);
  if (porId) return porId;

  const naOferta = foco.oferta && acharNaOferta(foco, raiz);
  if (naOferta || foco.dados === '{}') return naOferta;

  return [...raiz.querySelectorAll('button, select')].find(
    (elemento) => comoTexto(elemento.dataset) === foco.dados,
  );
}

export function devolverFoco(foco) {
  const elemento = foco && acharElemento(foco);
  if (!elemento || elemento === document.activeElement) return;

  elemento.focus({ preventScroll: true });
  if (foco.cursor == null || !elemento.setSelectionRange) return;
  try {
    elemento.setSelectionRange(foco.cursor, foco.cursor);
  } catch {
    // Alguns tipos de campo não deixam mover o cursor.
  }
}
