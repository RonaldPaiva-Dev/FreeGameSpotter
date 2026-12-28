import { atualizarTela } from './desenho.js';
import { estado } from './estado.js';
import { situacao } from './ofertas.js';
import { relogio } from './tempo.js';

let situacoesAnteriores = '';

const situacoesComPrazo = () =>
  estado.ofertas
    .filter((oferta) => oferta.fimMs || oferta.inicioMs)
    .map(situacao)
    .join();

setInterval(() => {
  for (const elemento of document.querySelectorAll('[data-ate]')) {
    elemento.textContent = relogio(Number(elemento.dataset.ate) - Date.now());
  }

  const situacoes = situacoesComPrazo();
  if (situacoes === situacoesAnteriores) return;
  if (situacoesAnteriores) atualizarTela();
  situacoesAnteriores = situacoes;
}, 1000);
