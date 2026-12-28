const pedidos = new Map();
let ultimoPedido = 0;

window.casca = {
  buscarTexto(url) {
    return new Promise((resolver, rejeitar) => {
      ultimoPedido += 1;
      pedidos.set(ultimoPedido, { resolver, rejeitar });
      window.Android.buscar(ultimoPedido, url);
    });
  },

  // Chamada por MainActivity.java quando a busca termina.
  receberTexto(id, deuCerto, texto) {
    const pedido = pedidos.get(id);
    pedidos.delete(id);
    if (!pedido) return;
    if (deuCerto) pedido.resolver(texto);
    else pedido.rejeitar(new Error(texto));
  },

  abrirNoNavegador(url) {
    window.Android.abrir(url);
  },
};
