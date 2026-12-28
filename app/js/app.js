import './atalhos.js';
import './cliques.js';
import './relogios.js';
import { abrirConta } from './claude.js';
import { SEM_FOTO } from './componentes.js';
import { carregarDados } from './dados.js';
import { desenhar, existeTela } from './desenho.js';
import { estado } from './estado.js';
import { abrirGuardados, ehDoDono, guardar, registrarVisita } from './guardados.js';

function abrirAbaDoEndereco() {
  const { tela } = estado;
  const endereco = location.hash.slice(1);
  const abaAnterior = tela.aba;

  if (existeTela(endereco)) tela.aba = endereco;
  else if (endereco !== 'conteudo') tela.aba = 'agora';

  desenhar();
  if (tela.aba !== abaAnterior) scrollTo(0, 0);
}

function iniciar(retomada) {
  Object.assign(estado.tela, retomada?.ver);
  if (!window.claude?.use) abrirGuardados('anon');
  registrarVisita();
  abrirAbaDoEndereco();
  carregarDados();
  abrirConta();
}

addEventListener('hashchange', abrirAbaDoEndereco);

addEventListener('storage', (evento) => {
  if (!ehDoDono(evento)) return;
  guardar();
  desenhar();
});

document.addEventListener(
  'error',
  ({ target }) => {
    if (target.matches?.('.foto img')) target.outerHTML = SEM_FOTO;
  },
  true,
);

const atualizacao = window.claude?.hot;
if (atualizacao?.ready) atualizacao.ready(iniciar);
else iniciar(atualizacao?.data);
