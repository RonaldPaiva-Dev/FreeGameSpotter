import {
  avisoDeConfirmacao,
  carregando,
  contagemRegressiva,
  faixa,
  foto,
  nomeDaLoja,
  prazo,
  vazio,
} from '../componentes.js';
import { estado, marcaDe } from '../estado.js';
import { listarProximas } from '../filtro.js';
import { ICONES } from '../icones.js';
import { escapar } from '../texto.js';
import { LOJAS } from '../vocabulario.js';

function botaoSalvar(oferta) {
  const salvo = marcaDe(oferta.id) === 'salvo';
  return `
    <button type="button" class="botao-secundario${salvo ? ' ativo' : ''}" data-acao="salvo" aria-pressed="${salvo}">
      ${ICONES.marcador}
      <span>${salvo ? 'Salvo' : 'Salvar'}</span>
    </button>`;
}

function entrega(oferta) {
  const nome = escapar(oferta.titulo);
  const quemDaEhALoja = oferta.quemDa.startsWith(LOJAS[oferta.plataforma]);

  return `
    <li class="entrega" data-id="${escapar(oferta.id)}" data-plataforma="${oferta.plataforma}">
      <button class="capa" type="button" data-acao="detalhes" aria-label="Detalhes de ${nome}">${foto(oferta)}</button>
      <div class="descricao">
        ${nomeDaLoja(oferta.plataforma, quemDaEhALoja ? '' : oferta.quemDa)}
        <h3><button type="button" data-acao="detalhes">${nome}</button></h3>
        <p class="informacoes">${prazo(oferta)}${avisoDeConfirmacao(oferta)}</p>
      </div>
      ${oferta.inicio ? contagemRegressiva(oferta, 'contagem-regressiva') : ''}
      <div class="acoes">
        <a class="botao-secundario" href="${escapar(oferta.url)}" target="_blank" rel="noopener noreferrer">Ver página</a>
        ${botaoSalvar(oferta)}
      </div>
    </li>`;
}

const listaDeEntregas = (ofertas) => `<ul class="entregas">${ofertas.map(entrega).join('')}</ul>`;

function entregasComTitulo(titulo, ofertas) {
  return ofertas.length ? `<h2>${titulo}</h2>${listaDeEntregas(ofertas)}` : '';
}

function entregasComHora(ofertas) {
  if (ofertas.length) return listaDeEntregas(ofertas);
  if (!estado.carregou) return carregando('Buscando as entregas…');
  return vazio(
    'Nenhuma entrega com hora marcada',
    'Assim que uma fonte publicar o horário, a contagem aparece aqui.',
  );
}

export function telaEmBreve() {
  const proximas = listarProximas();
  const comHora = proximas.filter((oferta) => oferta.inicio);
  const soComDia = proximas.filter((oferta) => !oferta.inicio && !oferta.semData);
  const semData = proximas.filter((oferta) => oferta.semData);

  return `
    ${faixa(
      'Quando começam as próximas entregas',
      'A contagem só aparece quando quem dá o jogo já divulgou a hora. Tudo no horário de Brasília.',
    )}
    <div class="limite pagina">
      ${entregasComHora(comHora)}
      ${entregasComTitulo('Com dia marcado, sem hora', soComDia)}
      ${entregasComTitulo('Prometidas, ainda sem data', semData)}
    </div>`;
}
