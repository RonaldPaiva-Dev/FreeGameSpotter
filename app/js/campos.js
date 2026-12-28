import { desenhar, desenharFontes, desenharOfertas } from './desenho.js';
import { estado, FONTES_POR_PAGINA, OFERTAS_POR_PAGINA } from './estado.js';
import { alternarPreferencia, mudarPreferencias } from './marcas.js';

function buscarOfertas(texto) {
  estado.tela.busca = texto;
  desenharOfertas();
}

function buscarFontes(texto) {
  estado.tela.buscaFontes = texto;
  desenharFontes();
}

export function limparBusca(campo) {
  if (campo.id === 'busca') buscarOfertas('');
  else if (campo.id === 'busca-de-fontes') buscarFontes('');
  else return false;

  campo.value = '';
  campo.blur();
  return true;
}

document.addEventListener('input', ({ target }) => {
  if (target.id === 'busca') {
    estado.tela.limite = OFERTAS_POR_PAGINA;
    buscarOfertas(target.value);
  } else if (target.id === 'busca-de-fontes') {
    estado.tela.limiteFontes = FONTES_POR_PAGINA;
    buscarFontes(target.value);
  }
});

document.addEventListener('change', ({ target }) => {
  const { filtro, jeito, preferencia } = target.dataset;

  if (preferencia) {
    const valor = target.type === 'checkbox' ? target.checked : target.value;
    mudarPreferencias({ [preferencia]: valor });
  } else if (jeito) {
    alternarPreferencia('jeitos', jeito);
  } else if (filtro) {
    estado.tela[filtro] = target.value;
    estado.tela.limite = OFERTAS_POR_PAGINA;
    desenhar();
  }
});
