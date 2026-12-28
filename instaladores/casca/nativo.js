import { acompanhar, ultimaLeitura } from './ao-vivo.js';

const { versao, dataDaLista } = window.pacote;

window.nativo = {
  ligar: acompanhar,

  dataDaBusca(quando) {
    const leitura = ultimaLeitura();
    return leitura
      ? `Epic e GamerPower lidos ${quando(leitura, true)}, horário de Brasília. O resto da lista é de ${dataDaLista}.`
      : `Lista de ${dataDaLista}. As ofertas novas entram quando houver internet.`;
  },

  origemDasOfertas: `As ofertas novas da Epic e do GamerPower entram sozinhas, lidas por este aparelho. As outras, como Lenovo, OPQuests e itch.io, são da lista de ${dataDaLista} e somem quando o prazo acaba.`,

  sobreEstaVersao: `
    <h2>Esta versão</h2>
    <p>FreeGameSpotter ${versao} instalado. O que você marca aqui fica só neste aparelho. Para levar para outro, use o código abaixo.</p>`,
};

/** O botão Voltar do Android chama esta função e só fecha o app quando ela devolve false. */
window.casca.voltar = () => {
  const dialogo = document.querySelector('dialog[open]');
  if (dialogo) {
    dialogo.close();
    return true;
  }
  if (location.hash && location.hash !== '#agora') {
    location.hash = '#agora';
    return true;
  }
  return false;
};

document.addEventListener(
  'click',
  (evento) => {
    const link = evento.target.closest?.('a[href^="https://"]');
    if (!link) return;
    evento.preventDefault();
    window.casca.abrirNoNavegador(link.href);
  },
  true,
);
