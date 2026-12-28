import { estado } from './estado.js';
import { CODIGO_DE_FOTO, situacao, tempoRestante } from './ofertas.js';
import { nativo } from './nativo.js';
import { DIA, HORA, quando, relogio } from './tempo.js';
import { escapar, plural } from './texto.js';
import { ASSINATURAS, LOJAS } from './vocabulario.js';

export const SEM_FOTO = '<i>Sem foto oficial</i>';

const VERBOS = {
  loja: 'Resgatar',
  key: 'Pegar chave',
  tarefas: 'Ver tarefas',
  recompensa: 'Ver pontos',
  sorteio: 'Participar',
  assinatura: 'Resgatar',
  temporario: 'Jogar',
  teste: 'Pedir acesso',
};

export function foto(oferta, { imediata = false } = {}) {
  const carregamento = imediata ? '' : ' loading="lazy"';
  const [, folha, posicao] = CODIGO_DE_FOTO.exec(oferta.foto || '') || [];

  if (folha) {
    const coluna = posicao % 3;
    const linha = Math.floor(posicao / 3);
    return `
      <span class="foto">
        <img src="fotos/${folha}.webp" alt="" width="1440" height="810" decoding="async"
          ${carregamento} style="--coluna:${coluna};--linha:${linha}">
      </span>`;
  }
  if (oferta.fotoUrl) {
    return `
      <span class="foto">
        <img class="inteira" src="${escapar(oferta.fotoUrl)}" alt="" decoding="async"
          ${carregamento}>
      </span>`;
  }
  return `<span class="foto">${SEM_FOTO}</span>`;
}

export function nomeDaLoja(plataforma, complemento) {
  const texto = complemento ? `${LOJAS[plataforma]} · ${complemento}` : LOJAS[plataforma];
  return `<p class="loja" data-plataforma="${plataforma}">${escapar(texto)}</p>`;
}

export const nomeDaAssinatura = (oferta) => ASSINATURAS[oferta.assinatura]?.nome;

export const verbo = (oferta) =>
  situacao(oferta) === 'futura' ? 'Ver página' : VERBOS[oferta.metodo];

function textoSemFim(oferta) {
  if (oferta.sempre) return 'Sempre grátis';
  if (oferta.estoque <= 0) return 'Sem prazo informado';

  const estoque = oferta.estoque.toLocaleString('pt-BR');
  const restavam = plural(oferta.estoque, 'Restava', 'Restavam');
  return `${restavam} ${estoque} ${plural(oferta.estoque, 'chave', 'chaves')}`;
}

function textoDoPrazo(oferta) {
  if (oferta.semData) return 'Data ainda não divulgada';

  switch (situacao(oferta)) {
    case 'futura':
      return `Abre ${quando(oferta.inicioMs, Boolean(oferta.inicio))}`;
    case 'encerrada':
      return oferta.fimMs
        ? `Acabou ${quando(oferta.fimMs, Boolean(oferta.fim))}`
        : 'Sem confirmação recente';
    default:
      return oferta.fimMs
        ? `Até ${quando(oferta.fimMs, Boolean(oferta.fim))}`
        : textoSemFim(oferta);
  }
}

export function prazo(oferta) {
  const restante = tempoRestante(oferta);
  const acabaLogo = situacao(oferta) === 'ativa' && restante < 3 * DIA;

  if (acabaLogo && oferta.fim && restante < DIA) {
    return `<span class="prazo urgente">Acaba em <b data-ate="${oferta.fimMs}">${relogio(restante)}</b></span>`;
  }
  return `<span class="prazo${acabaLogo ? ' urgente' : ''}">${escapar(textoDoPrazo(oferta))}</span>`;
}

export function contagemRegressiva(oferta, classe = '') {
  const atributo = classe && ` class="${classe}"`;
  return `<strong${atributo} data-ate="${oferta.inicioMs}">${relogio(oferta.inicioMs - Date.now())}</strong>`;
}

export const etiqueta = (texto) => `<span class="etiqueta">${texto}</span>`;

export const avisoDeConfirmacao = (oferta) => (oferta.confirmada ? '' : etiqueta('Não confirmada'));

export const linkDaOferta = (oferta, conteudo, classe = 'botao') =>
  `<a class="${classe}" href="${escapar(oferta.url)}" target="_blank" rel="noopener noreferrer" data-acao="ir">${conteudo}</a>`;

export function chip({ acao, valor, texto, total, ativo, plataforma }) {
  const cor = plataforma ? ` data-plataforma="${plataforma}"` : '';
  const contagem = total === undefined ? '' : ` <i>${total}</i>`;
  return `<button type="button" class="chip" data-acao="${acao}" data-valor="${escapar(valor)}"${cor} aria-pressed="${ativo}">${escapar(texto)}${contagem}</button>`;
}

export function segmentos({ rotulo, acao, atual, opcoes }) {
  const botoes = opcoes.map(
    ([valor, texto]) =>
      `<button type="button" data-acao="${acao}" data-valor="${valor}" aria-pressed="${valor === atual}">${texto}</button>`,
  );
  return `<div class="segmentos" role="group" aria-label="${rotulo}">${botoes.join('')}</div>`;
}

export function opcoesDeLista(opcoes, atual) {
  return opcoes
    .map(
      ([valor, texto]) =>
        `<option value="${valor}"${valor === atual ? ' selected' : ''}>${texto}</option>`,
    )
    .join('');
}

export const vazio = (titulo, texto, botoes = '') => `
  <div class="vazio">
    <h2>${titulo}</h2>
    <p>${texto}</p>
    ${botoes}
  </div>`;

export const carregando = (texto) => `<p class="carregando">${texto}</p>`;

export const faixa = (titulo, texto) => `
  <section class="faixa">
    <div class="limite">
      <h1>${titulo}</h1>
      <p>${texto}</p>
    </div>
  </section>`;

export function dataDaBusca() {
  const { ultimaBusca } = estado;
  if (!ultimaBusca) return '';
  if (nativo) return nativo.dataDaBusca(quando);

  const data = escapar(quando(ultimaBusca, true));
  if (Date.now() - ultimaBusca > 36 * HORA) {
    return `<strong class="desatualizado">A última busca foi ${data}. Confira o prazo na loja antes.</strong>`;
  }
  return `Última busca ${data}, horário de Brasília.`;
}
