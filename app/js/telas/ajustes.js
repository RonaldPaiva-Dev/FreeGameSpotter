import { dataDaBusca, faixa, segmentos } from '../componentes.js';
import { estado } from '../estado.js';
import { nativo } from '../nativo.js';
import { formularioDePreferencias } from './preferencias.js';

const SINCRONIA = {
  pronto: [
    'Pronto para guardar na sua conta Claude',
    'O que você marcar aqui aparece também no celular e no computador.',
  ],
  pendente: [
    'Esperando para enviar à sua conta',
    'O que você marcou está guardado neste aparelho e vai para a conta assim que a internet voltar.',
  ],
  conta: [
    'Guardado na sua conta Claude',
    'O que você marca no celular aparece no computador, e o contrário também.',
  ],
  local: [
    'Guardado só neste aparelho',
    'Entre na sua conta Claude para ver o que marcou no celular e no computador.',
  ],
  recusado: [
    'Guardado só neste aparelho',
    'Você pode ver esta página, mas o que marcar fica só neste aparelho.',
  ],
};

const linkExterno = (url, texto) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${texto}</a>`;

function secaoDaSincronia() {
  const [titulo, texto] = SINCRONIA[estado.sincronia];
  return `<h2>${titulo}</h2><p>${texto}</p>`;
}

function secaoDaAparencia() {
  const seletor = segmentos({
    rotulo: 'Aparência',
    acao: 'mudar-aparencia',
    atual: estado.preferencias.modo === 'lista' ? 'lista' : 'auto',
    opcoes: [
      ['auto', 'Fotos'],
      ['lista', 'Lista'],
    ],
  });
  return `<h2>Aparência da lista</h2>${seletor}`;
}

function instalacaoNoComputador() {
  if (estado.instalacao === 'available') {
    return `
      <p>Dá para ter uma janela e um ícone próprios.</p>
      <button type="button" class="botao" data-acao="instalar">Instalar no computador</button>`;
  }
  if (estado.instalacao === 'installed') {
    return `
      <p>O app já está instalado neste computador.</p>
      <button type="button" class="botao" data-acao="abrir-instalado">Abrir o app</button>`;
  }
  return '<p>Abra esta página no aplicativo do Claude para computador e use “Instalar como app” no menu dela. No navegador, ela funciona sem instalar.</p>';
}

const secaoDosAparelhos = () => `
  <h2>No computador</h2>
  ${instalacaoNoComputador()}
  <p>Atalhos: <kbd>/</kbd> busca, <kbd>J</kbd> e <kbd>K</kbd> andam pela lista, <kbd>R</kbd> marca como resgatado, <kbd>Enter</kbd> abre os detalhes.</p>
  <h2>No celular</h2>
  <p>Abra o mesmo link, no aplicativo do Claude ou no navegador. Para ter um ícone, use “Adicionar à tela inicial” no menu do Chrome.</p>`;

const secaoDoCodigo = () => `
  <h2>Levar minhas marcas</h2>
  <p>Copie o código aqui e cole em outro aparelho para juntar o que você já resgatou, salvou ou escondeu.</p>
  <div class="par-de-botoes">
    <button type="button" class="botao-secundario" data-acao="copiar-codigo">Copiar código</button>
    <button type="button" class="botao-secundario" data-acao="juntar-codigo">Juntar código</button>
  </div>
  <textarea id="codigo" rows="3" placeholder="Cole o código aqui" aria-label="Código das marcas" autocomplete="off" spellcheck="false"></textarea>`;

function secaoDaOrigem() {
  const fontes = [
    linkExterno('https://www.gamerpower.com/', 'GamerPower'),
    linkExterno('https://www.freesteamgames.now/', 'FreeSteamGames.now'),
    linkExterno('https://freetokeep.gg/', 'Free To Keep'),
  ];
  const ultimaFonte = linkExterno('https://itchclaim.tmbpeter.com/', 'ItchClaim');

  return `
    <h2>Como as ofertas chegam aqui</h2>
    <p>${dataDaBusca() || 'Ainda sem data de busca.'} O app mostra o caminho e você resgata: ele não entra em contas nem pega jogos sozinho, porque lojas como a Steam proíbem robôs.</p>
    ${nativo ? `<p>${nativo.origemDasOfertas}</p>` : ''}
    <p>Parte dos dados vem de ${fontes.join(', ')} e ${ultimaFonte}. As fotos são as artes oficiais dos jogos, das páginas das lojas e dos sorteios, e pertencem aos seus donos.</p>`;
}

export const telaAjustes = () => `
  ${faixa('Ajustes', 'Valem para a lista de agora e para as próximas entregas.')}
  <div class="limite pagina duas-colunas">
    <section>${formularioDePreferencias('ajustes')}</section>
    <section class="informativo">
      ${nativo ? nativo.sobreEstaVersao : secaoDaSincronia()}
      ${secaoDaAparencia()}
      ${nativo ? '' : secaoDosAparelhos()}
      ${secaoDoCodigo()}
      ${secaoDaOrigem()}
    </section>
  </div>`;
