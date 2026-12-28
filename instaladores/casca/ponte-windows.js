const TENTATIVAS = 100;

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// O Wails publica as funções de main.go um pouco depois de a página abrir.
async function esperarApp() {
  for (let i = 0; i < TENTATIVAS; i += 1) {
    const app = window.go?.main?.App;
    if (app) return app;
    await esperar(100);
  }
  throw new Error('o programa não respondeu');
}

window.casca = {
  async buscarTexto(url) {
    const app = await esperarApp();
    return app.Buscar(url);
  },

  async abrirNoNavegador(url) {
    const app = await esperarApp();
    app.Abrir(url);
  },
};
