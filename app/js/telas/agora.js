import {
  avisoDeConfirmacao,
  carregando,
  chip,
  contagemRegressiva,
  dataDaBusca,
  etiqueta,
  foto,
  linkDaOferta,
  nomeDaAssinatura,
  nomeDaLoja,
  prazo,
  segmentos,
  vazio,
  verbo,
} from '../componentes.js';
import { estado, marcaDe, OFERTAS_POR_PAGINA } from '../estado.js';
import {
  cabeNasPreferencias,
  contarFiltrosAtivos,
  listarOfertas,
  listarProximas,
} from '../filtro.js';
import { ICONES } from '../icones.js';
import { ehNova, relevancia, situacao, tempoRestante } from '../ofertas.js';
import { DIA } from '../tempo.js';
import { contar, escapar } from '../texto.js';
import { JEITOS, LOJAS } from '../vocabulario.js';
import { nomeDoPrazo } from './filtros.js';

function titulo(principais, daItch) {
  if (principais) {
    return `${contar(principais, 'jogo', 'jogos')} para resgatar agora, sem tarefa`;
  }
  if (daItch) return `${contar(daItch, 'jogo', 'jogos')} da itch.io para resgatar agora`;
  if (!estado.carregou) return 'Procurando os jogos grátis de agora';
  if (!estado.ofertas.length) return 'As ofertas não abriram';
  return 'Nenhum jogo direto na loja com esses filtros';
}

function resumo(principais, daItch, acabando) {
  const frases = [];
  if (principais && daItch) {
    frases.push(`E mais ${contar(daItch, 'jogo pequeno', 'jogos pequenos')} na itch.io.`);
  }
  if (acabando) {
    frases.push(`${contar(acabando, 'acaba', 'acabam')} em menos de dois dias.`);
  } else if (principais) {
    frases.push('Nenhum acaba nos próximos dois dias.');
  }
  frases.push(dataDaBusca());
  return frases.join(' ');
}

function proximaEntrega() {
  const proxima = listarProximas().find((oferta) => oferta.inicio);
  if (!proxima) return '';
  return `
    <a class="proxima" href="#em-breve">
      ${foto(proxima, { imediata: true })}
      <span>Próxima entrega: <b>${escapar(proxima.titulo)}</b></span>
      ${contagemRegressiva(proxima)}
    </a>`;
}

const itemDaEstante = (oferta, indice) => `
  <li data-id="${escapar(oferta.id)}">
    <button type="button" data-acao="detalhes">
      ${foto(oferta, { imediata: indice < 4 })}
      ${nomeDaLoja(oferta.plataforma, nomeDaAssinatura(oferta))}
      <b>${escapar(oferta.titulo)}</b>
      ${prazo(oferta)}
    </button>
  </li>`;

function estante(jogos) {
  const melhores = [...jogos].sort((a, b) => relevancia(b) - relevancia(a)).slice(0, 10);
  if (!melhores.length) return '';
  return `
    <ul class="estante" aria-label="Melhores de agora" tabindex="0">
      ${melhores.map(itemDaEstante).join('')}
    </ul>`;
}

export function vitrine() {
  const jogos = estado.ofertas.filter(
    (oferta) =>
      oferta.tipo === 'jogo' &&
      !oferta.sempre &&
      situacao(oferta) === 'ativa' &&
      cabeNasPreferencias(oferta) &&
      marcaDe(oferta.id) !== 'pego',
  );
  const semTarefa = jogos.filter(({ metodo }) => metodo === 'loja' || metodo === 'key');
  const principais = semTarefa.filter(({ plataforma }) => plataforma !== 'itch');
  const daItch = semTarefa.length - principais.length;
  const acabando = principais.filter((oferta) => tempoRestante(oferta) < 2 * DIA).length;

  return `
    <section class="vitrine">
      <div class="vitrine-conteudo">
        <div class="manchete">
          <div>
            <h1>${titulo(principais.length, daItch)}</h1>
            <p>${resumo(principais.length, daItch, acabando)}</p>
          </div>
          ${proximaEntrega()}
        </div>
        ${estante(jogos)}
      </div>
    </section>`;
}

function cartao(oferta) {
  const marca = marcaDe(oferta.id);
  const pego = marca === 'pego';
  const nome = escapar(oferta.titulo);

  return `
    <li class="jogo${pego ? ' pego' : ''}" data-id="${escapar(oferta.id)}" data-plataforma="${oferta.plataforma}">
      <button class="capa" type="button" data-acao="detalhes" aria-label="Detalhes de ${nome}">${foto(oferta)}</button>
      <div class="descricao">
        ${nomeDaLoja(oferta.plataforma, nomeDaAssinatura(oferta))}
        <h3><button type="button" data-acao="detalhes">${nome}</button></h3>
        <p class="informacoes">
          ${prazo(oferta)}
          ${oferta.preco ? `<s>${escapar(oferta.preco)}</s>` : ''}
          ${avisoDeConfirmacao(oferta)}
          ${ehNova(oferta) ? '<span class="novo">Novo</span>' : ''}
          ${marca === 'salvo' ? etiqueta('Salvo') : ''}
        </p>
      </div>
      <div class="acoes">
        ${situacao(oferta) === 'encerrada' ? '' : linkDaOferta(oferta, verbo(oferta))}
        <button class="marcar" type="button" data-acao="pego" aria-pressed="${pego}" aria-label="Já resgatei ${nome}" title="${pego ? 'Resgatado' : 'Já resgatei'}">${ICONES.visto}</button>
      </div>
    </li>`;
}

function semOfertas(total) {
  const { busca, loja, prazo: prazoEscolhido } = estado.tela;

  if (!estado.carregou) return carregando('Buscando as ofertas…');
  if (estado.falhou && !estado.ofertas.length) {
    return vazio(
      'As ofertas não abriram',
      'Confira a internet e tente de novo.',
      '<button type="button" class="botao" data-acao="tentar-de-novo">Tentar de novo</button>',
    );
  }
  if (prazoEscolhido === 'encerradas') {
    return vazio(
      'Nada encerrado por aqui',
      'Quando uma oferta acaba, ela fica aqui por uns dois dias.',
    );
  }

  const verTodas =
    loja && total
      ? `<button type="button" class="botao" data-acao="filtrar-loja" data-valor="">Ver em todas as lojas (${total})</button> `
      : '';
  return vazio(
    loja
      ? `Nada para ${escapar(LOJAS[loja])} com esses filtros`
      : 'Nenhuma oferta com esses filtros',
    busca
      ? `Nada encontrado para “${escapar(busca)}”.`
      : 'Tente outra loja, outro prazo ou aceite mais jeitos de pegar.',
    `${verTodas}<button type="button" class="botao-secundario" data-acao="limpar-filtros">Limpar filtros</button>`,
  );
}

function grade(ofertas) {
  const { limite } = estado.tela;
  const faltam = ofertas.length - limite;
  const classe = estado.preferencias.modo === 'lista' ? 'jogos lista' : 'jogos';
  const mostrarMais =
    faltam > 0
      ? `<button type="button" class="botao-secundario mostrar-mais" data-acao="mais-ofertas">Mostrar mais ${Math.min(OFERTAS_POR_PAGINA, faltam)}</button>`
      : '';

  return `<ul class="${classe}">${ofertas.slice(0, limite).map(cartao).join('')}</ul>${mostrarMais}`;
}

function contagem(ofertas) {
  if (!ofertas.length) return '';

  const { prazo: prazoEscolhido, jeito } = estado.tela;
  const filtros = [prazoEscolhido && nomeDoPrazo(prazoEscolhido), JEITOS[jeito]?.nome]
    .filter(Boolean)
    .map((nome) => `, ${nome.toLowerCase()}`);

  return `<span>${contar(ofertas.length, 'oferta', 'ofertas')}${filtros.join('')}</span><span>Use ${ICONES.visto} para marcar o que já resgatou</span>`;
}

export function listaDeOfertas() {
  const { loja: lojaEscolhida, tipo } = estado.tela;
  const { ofertas, lojas, total } = listarOfertas();

  const chips = lojas.map((loja) =>
    chip({
      acao: 'filtrar-loja',
      valor: loja.id,
      texto: LOJAS[loja.id],
      total: loja.total,
      ativo: loja.id === lojaEscolhida,
      plataforma: loja.id,
    }),
  );
  const todas = chip({
    acao: 'filtrar-loja',
    valor: '',
    texto: 'Todas',
    total,
    ativo: !lojaEscolhida,
  });
  const tipos = segmentos({
    rotulo: 'Tipo',
    acao: 'filtrar-tipo',
    atual: tipo,
    opcoes: [
      ['jogo', 'Jogos'],
      ['extra', 'DLCs e itens'],
      ['', 'Tudo'],
    ],
  });

  return `
    <div class="chips rolavel" role="group" aria-label="Loja">${todas}${chips.join('')}</div>
    <div class="tipos">${tipos}</div>
    <p class="contagem" role="status">${contagem(ofertas)}</p>
    ${ofertas.length ? grade(ofertas) : semOfertas(total)}`;
}

export function telaAgora() {
  const filtrosAtivos = contarFiltrosAtivos();
  return `
    ${vitrine()}
    <div class="corpo">
      <section aria-label="Lista de ofertas">
        <div class="barra">
          <label class="busca">
            ${ICONES.lupa}
            <input id="busca" type="search" placeholder="Buscar jogo" value="${escapar(estado.tela.busca)}" autocomplete="off" aria-label="Buscar jogo, loja ou gênero">
          </label>
          <button type="button" class="botao-secundario" data-acao="abrir-filtros">
            ${ICONES.filtros}
            <span>Filtros${filtrosAtivos ? ` (${filtrosAtivos})` : ''}</span>
          </button>
        </div>
        <div id="lista-de-ofertas">${listaDeOfertas()}</div>
      </section>
    </div>`;
}
