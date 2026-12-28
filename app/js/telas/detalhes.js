import {
  contagemRegressiva,
  foto,
  linkDaOferta,
  nomeDaAssinatura,
  nomeDaLoja,
  prazo,
  verbo,
} from '../componentes.js';
import { estado, marcaDe } from '../estado.js';
import { ICONES } from '../icones.js';
import { situacao } from '../ofertas.js';
import { quando } from '../tempo.js';
import { escapar } from '../texto.js';
import { JEITOS, TIPOS } from '../vocabulario.js';

const RISCO_QUE_PEDE_AVISO = 2;

const itens = (textos) => textos.map((texto) => `<li>${escapar(texto)}</li>`).join('');

const detalhe = (texto) => (texto ? `<small>${escapar(texto)}</small>` : '');

function botaoDeMarca({ marca, atual, icone, ligado, desligado }) {
  const ativo = marca === atual;
  return `
    <button type="button" class="botao-secundario${ativo ? ' ativo' : ''}" data-acao="${marca}" aria-pressed="${ativo}">
      ${icone}
      <span>${ativo ? ligado : desligado}</span>
    </button>`;
}

function cabecalho(oferta) {
  const preco = oferta.preco ? `, normalmente <s>${escapar(oferta.preco)}</s>` : '';
  return `
    <div class="painel-foto">${foto(oferta, { imediata: true })}</div>
    <div class="painel-topo">
      ${nomeDaLoja(oferta.plataforma)}
      <h2 id="titulo-dos-detalhes">${escapar(oferta.titulo)}</h2>
      <p>${TIPOS[oferta.tipo]}${preco}</p>
    </div>`;
}

function acoesPrincipais(oferta, marca) {
  const situacaoAtual = situacao(oferta);
  const link =
    situacaoAtual === 'encerrada'
      ? ''
      : linkDaOferta(oferta, `${verbo(oferta)}${ICONES.linkExterno}`);
  const jaResgatei =
    situacaoAtual === 'futura'
      ? ''
      : botaoDeMarca({
          marca: 'pego',
          atual: marca,
          icone: ICONES.visto,
          ligado: 'Resgatado',
          desligado: 'Já resgatei',
        });
  return `<div class="par-de-botoes">${link}${jaResgatei}</div>`;
}

function fatos(oferta) {
  const jeito = JEITOS[oferta.metodo];
  const assinatura = nomeDaAssinatura(oferta);
  const permanencia = oferta.fica ? `${jeito.descricao}.` : 'Não fica na conta para sempre.';

  return `
    <dl class="fatos">
      <dt>Prazo</dt>
      <dd>${prazo(oferta)}${detalhe(oferta.nota)}</dd>
      <dt>Jeito</dt>
      <dd>${jeito.nome}${assinatura ? ` (${assinatura})` : ''}${detalhe(permanencia)}</dd>
      <dt>Quem dá</dt>
      <dd>${escapar(oferta.quemDa)}${detalhe(oferta.regiao)}</dd>
    </dl>`;
}

function instrucoes({ sobre, generos, passos, pede }) {
  return `
    ${sobre ? `<p>${escapar(sobre)}</p>` : ''}
    ${generos.length ? `<p class="suave">${escapar(generos.join(', '))}</p>` : ''}
    ${passos.length ? `<h3>Como pegar</h3><ol>${itens(passos)}</ol>` : ''}
    ${pede.length ? `<h3>O que pede</h3><ul class="exigencias">${itens(pede)}</ul>` : ''}`;
}

function conferencia(oferta) {
  const fonte = estado.fontes.find(
    ({ id, apelidos }) => id === oferta.fonte || apelidos?.includes(oferta.fonte),
  );
  const checagem = oferta.lidoMs
    ? `Checada ${escapar(quando(oferta.lidoMs, true))}`
    : 'Sem data de checagem';
  const emQuantasFontes =
    oferta.fontesQueConferem > 1 ? `, em ${oferta.fontesQueConferem} fontes` : '';
  const alerta =
    fonte?.risco >= RISCO_QUE_PEDE_AVISO ? `<p>Sobre esta fonte: ${escapar(fonte.porque)}</p>` : '';

  return `
    <div class="conferencia">
      <h3>${oferta.confirmada ? 'Confirmada na fonte' : 'Não confirmada'}</h3>
      <p>${escapar(oferta.como)}</p>
      <p>${checagem}${emQuantasFontes}. <a href="${escapar(oferta.ondeLi || oferta.url)}" target="_blank" rel="noopener noreferrer">Ver a página de origem</a></p>
      ${alerta}
    </div>`;
}

function acoesSecundarias(marca) {
  const salvar =
    marca === 'pego'
      ? ''
      : botaoDeMarca({
          marca: 'salvo',
          atual: marca,
          icone: ICONES.marcador,
          ligado: 'Salvo',
          desligado: 'Salvar',
        });
  return `
    <div class="par-de-botoes">
      ${salvar}
      <button type="button" class="botao-secundario" data-acao="oculto">${marca === 'oculto' ? 'Mostrar de novo' : 'Esconder'}</button>
    </div>`;
}

export function telaDetalhes(oferta) {
  const marca = marcaDe(oferta.id);
  const comHoraMarcada = situacao(oferta) === 'futura' && oferta.inicio;

  return `
    <div class="painel" data-id="${escapar(oferta.id)}" data-plataforma="${oferta.plataforma}">
      <button type="button" class="fechar" data-acao="fechar" aria-label="Fechar">${ICONES.fechar}</button>
      ${cabecalho(oferta)}
      ${comHoraMarcada ? `<p class="ate-comecar">${contagemRegressiva(oferta)} para começar</p>` : ''}
      ${acoesPrincipais(oferta, marca)}
      ${fatos(oferta)}
      ${instrucoes(oferta)}
      ${conferencia(oferta)}
      ${acoesSecundarias(marca)}
    </div>`;
}
