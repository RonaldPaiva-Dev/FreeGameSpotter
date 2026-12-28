import { caixaDeAviso, lugarDoAviso, selecionar } from './pagina.js';
import { escapar } from './texto.js';

let temporizador;

export function avisar(mensagem, botoes = [], duracao = 7000) {
  const htmlDosBotoes = botoes.map(
    ({ texto }, indice) =>
      `<button type="button" data-botao="${indice}">${escapar(texto)}</button>`,
  );
  caixaDeAviso.innerHTML = `<span></span>${htmlDosBotoes.join('')}`;
  selecionar('span', caixaDeAviso).textContent = mensagem;
  caixaDeAviso.hidden = false;

  caixaDeAviso.onclick = (evento) => {
    const botao = evento.target.closest('[data-botao]');
    if (!botao) return;
    caixaDeAviso.hidden = true;
    botoes[botao.dataset.botao].aoClicar?.();
  };

  const lugar = lugarDoAviso();
  if (caixaDeAviso.parentNode !== lugar) lugar.append(caixaDeAviso);

  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    caixaDeAviso.hidden = true;
  }, duracao);
}
