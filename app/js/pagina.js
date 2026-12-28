export const selecionar = (seletor, raiz = document) => raiz.querySelector(seletor);

export const conteudo = selecionar('#conteudo');
export const dialogoDetalhes = selecionar('#detalhes');
export const dialogoFiltros = selecionar('#filtros');
export const caixaDeAviso = selecionar('#aviso');

// Um diálogo aberto cobre a página toda, então o aviso precisa ficar dentro dele.
export function lugarDoAviso() {
  if (dialogoDetalhes.open) return dialogoDetalhes;
  return dialogoFiltros.open ? dialogoFiltros : document.body;
}
