import { estado, PREFERENCIAS_PADRAO } from './estado.js';

// "resgate" foi o primeiro nome do app. Trocar as chaves apagaria as marcas de quem já usa.
const CHAVE_DA_VISITA = 'resgate:visita';

let dono = '';

const chaveDoDono = () => `resgate:v1:${dono}`;

function ler(chave) {
  try {
    return JSON.parse(localStorage.getItem(chave));
  } catch {
    return null;
  }
}

function gravar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    // Navegação privada ou armazenamento cheio: o app segue sem guardar.
  }
}

const maisRecente = (a, b) => (a?.q || 0) > (b?.q || 0);

export function completarPreferencias(salvas) {
  const preferencias = { ...PREFERENCIAS_PADRAO, ...salvas };
  for (const campo of ['lojas', 'assinaturas', 'jeitos']) {
    if (!Array.isArray(preferencias[campo])) preferencias[campo] = PREFERENCIAS_PADRAO[campo];
  }
  return preferencias;
}

function juntarMarcas(outras) {
  for (const [id, marca] of Object.entries(outras)) {
    if (!estado.marcas[id] || maisRecente(marca, estado.marcas[id])) estado.marcas[id] = marca;
  }
}

// Lê antes de gravar para não apagar o que outra aba do app acabou de guardar.
export function guardar() {
  if (!dono) return;

  const salvo = ler(chaveDoDono());
  if (salvo?.marcas) juntarMarcas(salvo.marcas);
  if (maisRecente(salvo?.prefs, estado.preferencias)) {
    estado.preferencias = completarPreferencias(salvo.prefs);
  }
  gravar(chaveDoDono(), { marcas: estado.marcas, prefs: estado.preferencias });
}

export function abrirGuardados(novoDono) {
  const { marcas: marcasDaSessao, preferencias: preferenciasDaSessao } = estado;
  dono = novoDono;

  const salvo = ler(chaveDoDono()) || {};
  estado.marcas = salvo.marcas && typeof salvo.marcas === 'object' ? salvo.marcas : {};
  estado.preferencias = completarPreferencias(salvo.prefs);

  juntarMarcas(marcasDaSessao);
  if (maisRecente(preferenciasDaSessao, estado.preferencias)) {
    estado.preferencias = preferenciasDaSessao;
  }
  guardar();
}

export const ehDoDono = (evento) => Boolean(dono) && evento.key === chaveDoDono();

export function registrarVisita() {
  estado.visitaAnterior = ler(CHAVE_DA_VISITA) || 0;
  gravar(CHAVE_DA_VISITA, Date.now());
}
