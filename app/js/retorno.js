import { avisar } from './aviso.js';
import { marcaDe } from './estado.js';
import { marcar } from './marcas.js';
import { situacao } from './ofertas.js';

const TEMPO_MINIMO_NA_LOJA = 3000;

let visita = null;

export function registrarIdaALoja(oferta) {
  visita = { oferta, inicio: Date.now() };
}

function perguntarSePegou() {
  if (document.visibilityState !== 'visible' || !visita) return;
  if (Date.now() - visita.inicio < TEMPO_MINIMO_NA_LOJA) return;

  const { oferta } = visita;
  visita = null;
  if (marcaDe(oferta.id) === 'pego' || situacao(oferta) !== 'ativa') return;

  avisar(
    `Pegou ${oferta.titulo}?`,
    [{ texto: 'Já resgatei', aoClicar: () => marcar(oferta, 'pego') }, { texto: 'Ainda não' }],
    15000,
  );
}

document.addEventListener('visibilitychange', perguntarSePegou);
addEventListener('focus', () => setTimeout(perguntarSePegou, 300));
