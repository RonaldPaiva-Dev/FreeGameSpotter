import { avisar } from './aviso.js';
import { enviarMarca, enviarPreferencias } from './conta.js';
import { desenhar } from './desenho.js';
import { estado, PREFERENCIAS_PADRAO } from './estado.js';
import { guardar } from './guardados.js';
import { textoCurto } from './texto.js';

const MENSAGENS = {
  pego: 'Marcado como já resgatado',
  salvo: 'Salvo para depois',
  oculto: 'Escondido da lista',
};

// Garante que a mudança nova vença a anterior mesmo com o relógio do aparelho atrasado.
const proximoInstante = (anterior) => Math.max(Date.now(), (anterior || 0) + 1);

/*
 * Os nomes curtos já estão gravados no aparelho e na conta de quem usa o app:
 * e = estado, q = quando, t = título, p = plataforma, m = método, v = valor,
 * u = url, k = tipo, f = foto.
 */
function trocarMarca(oferta, novoEstado) {
  const antes = estado.marcas[oferta.id] || {};
  estado.marcas[oferta.id] = {
    e: novoEstado,
    q: proximoInstante(antes.q),
    t: textoCurto(oferta.titulo || antes.t, 160),
    p: oferta.plataforma || antes.p || 'outro',
    m: oferta.metodo || antes.m || 'loja',
    v: oferta.preco || antes.v || '',
    u: oferta.url || antes.u || '',
    k: oferta.tipo || antes.k || 'jogo',
    f: oferta.foto || antes.f || '',
  };
  guardar();
  enviarMarca(oferta.id);
}

export function marcar(oferta, novoEstado) {
  const estadoAnterior = estado.marcas[oferta.id]?.e || '';
  trocarMarca(oferta, novoEstado);

  const desfazer = () => {
    trocarMarca(oferta, estadoAnterior);
    desenhar();
  };
  const mensagem = MENSAGENS[novoEstado] || 'Voltou para a lista';
  avisar(`${mensagem}: ${estado.marcas[oferta.id].t}`, [{ texto: 'Desfazer', aoClicar: desfazer }]);
  desenhar();
}

export function mudarPreferencias(mudancas) {
  estado.preferencias = {
    ...estado.preferencias,
    ...mudancas,
    q: proximoInstante(estado.preferencias.q),
  };
  guardar();
  enviarPreferencias();
  desenhar();
}

export function alternarPreferencia(campo, valor) {
  const lista = estado.preferencias[campo];
  const novaLista = lista.includes(valor)
    ? lista.filter((item) => item !== valor)
    : [...lista, valor];
  mudarPreferencias({ [campo]: novaLista });
}

export function restaurarPreferencias() {
  const { modo, ordem } = estado.preferencias;
  mudarPreferencias({ ...PREFERENCIAS_PADRAO, modo, ordem });
}
