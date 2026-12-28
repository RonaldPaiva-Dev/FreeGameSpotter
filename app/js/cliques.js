import { avisar } from './aviso.js';
import { gerarCodigo, juntarCodigo } from './codigo.js';
import { abrirInstalado, instalar } from './computador.js';
import { carregarDados } from './dados.js';
import { desenhar } from './desenho.js';
import { abrirDetalhes, abrirFiltros } from './dialogos.js';
import {
  buscarOferta,
  estado,
  FILTROS_PADRAO,
  FONTES_POR_PAGINA,
  marcaDe,
  OFERTAS_POR_PAGINA,
} from './estado.js';
import { listarOfertas } from './filtro.js';
import { alternarPreferencia, marcar, mudarPreferencias, restaurarPreferencias } from './marcas.js';
import { dialogoDetalhes, dialogoFiltros, selecionar } from './pagina.js';
import { registrarIdaALoja } from './retorno.js';
import { contar, plural } from './texto.js';

function mudarTela(mudancas) {
  Object.assign(estado.tela, mudancas);
  desenhar();
}

function alternarMarca(oferta, marca) {
  if (oferta) marcar(oferta, marcaDe(oferta.id) === marca ? '' : marca);
}

function esconder({ oferta }) {
  if (!oferta) return;
  if (marcaDe(oferta.id) !== 'oculto') dialogoDetalhes.close();
  alternarMarca(oferta, 'oculto');
}

// Se nada aparece nem sem os filtros, quem está escondendo as ofertas são as preferências.
function limparFiltros() {
  Object.assign(estado.tela, FILTROS_PADRAO);
  if (listarOfertas().ofertas.length) desenhar();
  else restaurarPreferencias();
}

function tentarDeNovo() {
  estado.falhou = false;
  estado.carregou = false;
  desenhar();
  carregarDados();
}

function copiarCodigo() {
  const caixa = selecionar('#codigo');
  caixa.value = gerarCodigo();
  caixa.select();

  let copiou = false;
  try {
    copiou = document.execCommand('copy');
  } catch {
    // O código continua selecionado na caixa para a pessoa copiar.
  }

  const total = Object.values(estado.marcas).filter((marca) => marca.e).length;
  avisar(
    copiou
      ? `Código copiado, com ${contar(total, 'marca', 'marcas')}.`
      : 'O código está na caixa. Selecione e copie.',
  );
}

function colarCodigo() {
  const novas = juntarCodigo(selecionar('#codigo').value);
  if (novas === null) {
    avisar('Esse código não é do FreeGameSpotter. Copie de novo no outro aparelho.');
  } else if (novas === 0) {
    avisar('Nada novo: este aparelho já tinha essas marcas.');
  } else {
    avisar(`${novas} ${plural(novas, 'marca nova', 'marcas novas')} neste aparelho.`);
  }
}

const ACOES = {
  detalhes: ({ id }) => abrirDetalhes(id),
  ir: ({ oferta }) => oferta && registrarIdaALoja(oferta),
  pego: ({ oferta }) => alternarMarca(oferta, 'pego'),
  salvo: ({ oferta }) => alternarMarca(oferta, 'salvo'),
  oculto: esconder,
  tirar: ({ oferta }) => oferta && marcar(oferta, ''),
  fechar: ({ botao }) => botao.closest('dialog').close(),

  'filtrar-loja': ({ valor }) => mudarTela({ loja: valor, limite: OFERTAS_POR_PAGINA }),
  'filtrar-tipo': ({ valor }) => mudarTela({ tipo: valor, loja: '', limite: OFERTAS_POR_PAGINA }),
  'filtrar-meus': ({ valor }) => mudarTela({ meus: valor }),
  'filtrar-fontes': ({ valor }) => mudarTela({ tipoFonte: valor, limiteFontes: FONTES_POR_PAGINA }),
  'mais-ofertas': () => mudarTela({ limite: estado.tela.limite + OFERTAS_POR_PAGINA }),
  'mais-fontes': () => mudarTela({ limiteFontes: estado.tela.limiteFontes + FONTES_POR_PAGINA }),
  'abrir-filtros': ({ botao }) => abrirFiltros(botao),
  'limpar-filtros': limparFiltros,
  'tentar-de-novo': tentarDeNovo,

  'preferir-loja': ({ valor }) => alternarPreferencia('lojas', valor),
  'preferir-assinatura': ({ valor }) => alternarPreferencia('assinaturas', valor),
  'mudar-aparencia': ({ valor }) => mudarPreferencias({ modo: valor }),
  'restaurar-preferencias': restaurarPreferencias,

  'copiar-codigo': copiarCodigo,
  'juntar-codigo': colarCodigo,
  instalar,
  'abrir-instalado': abrirInstalado,
};

// Uma oferta que já saiu da lista ainda pode ser desmarcada em Meus.
function ofertaDaMarca(id) {
  const marca = estado.marcas[id];
  if (!marca) return null;
  return {
    id,
    titulo: marca.t,
    plataforma: marca.p,
    metodo: marca.m,
    preco: marca.v,
    url: marca.u,
    tipo: marca.k,
    foto: marca.f,
  };
}

document.addEventListener('click', ({ target }) => {
  if (target === dialogoDetalhes || target === dialogoFiltros) {
    target.close();
    return;
  }

  const botao = target.closest('button, a');
  const acao = ACOES[botao?.dataset.acao];
  if (!acao) return;

  const id = botao.closest('[data-id]')?.dataset.id;
  acao({ botao, id, valor: botao.dataset.valor, oferta: buscarOferta(id) || ofertaDaMarca(id) });
});
