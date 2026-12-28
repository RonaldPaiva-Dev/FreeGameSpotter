import { prepararComputador } from './computador.js';
import { sincronizar } from './conta.js';
import { receberGruposDoBanco } from './dados.js';
import { desenhar } from './desenho.js';
import { abrirGuardados } from './guardados.js';
import { nativo } from './nativo.js';

const noClaude = !nativo && Boolean(window.claude?.use);

async function descobrirUsuario() {
  try {
    const conta = await window.claude.use('user');
    return await conta?.id?.();
  } catch {
    return null;
  }
}

async function abrirBanco() {
  try {
    return await window.claude.use('db');
  } catch {
    return null;
  }
}

function acompanharOfertas(banco) {
  banco
    .collection('ofertas')
    .limit(200)
    .onSnapshot(
      ({ docs }) => receberGruposDoBanco(docs),
      () => {},
    );
}

/** No Claude, as marcas ficam na conta. Fora dele, só neste aparelho. */
export async function abrirConta() {
  if (!noClaude) return;

  prepararComputador();
  const buscaDoUsuario = descobrirUsuario();
  const banco = await abrirBanco();
  if (banco) acompanharOfertas(banco);

  const usuario = await buscaDoUsuario;
  abrirGuardados(usuario || 'anon');
  desenhar();
  if (usuario && banco) sincronizar(banco, usuario);
}
