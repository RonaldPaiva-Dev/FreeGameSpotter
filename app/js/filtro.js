import { estado, marcaDe } from './estado.js';
import { relevancia, situacao, tempoRestante } from './ofertas.js';
import { DIA, ehHoje } from './tempo.js';
import { palavras } from './texto.js';
import { JEITOS, LOJAS } from './vocabulario.js';

const SEM_DATA = 9e15;

const maisRelevante = (a, b) => relevancia(b) - relevancia(a);

const ORDENACOES = {
  melhor: (a, b) => maisRelevante(a, b) || tempoRestante(a) - tempoRestante(b),
  prazo: (a, b) => (a.fimMs || SEM_DATA) - (b.fimMs || SEM_DATA) || maisRelevante(a, b),
  valor: (a, b) => b.valor - a.valor || maisRelevante(a, b),
  nome: (a, b) => a.titulo.localeCompare(b.titulo, 'pt'),
  novas: (a, b) => b.desde.localeCompare(a.desde) || maisRelevante(a, b),
};

const encerradaHaMenosTempo = (a, b) => b.fimMs - a.fimMs;

export function cabeNasPreferencias(oferta) {
  const { lojas, jeitos, assinaturas, soConfirmadas, itchFora } = estado.preferencias;

  if (lojas.length && !lojas.includes(oferta.plataforma)) return false;
  if (!jeitos.includes(oferta.metodo)) return false;
  if (oferta.assinatura && assinaturas.length && !assinaturas.includes(oferta.assinatura)) {
    return false;
  }
  if (soConfirmadas && !oferta.confirmada) return false;
  if (itchFora && oferta.plataforma === 'itch') return false;
  return marcaDe(oferta.id) !== 'oculto';
}

function cabeNoPrazo(oferta, buscando) {
  const { prazo } = estado.tela;

  if (prazo === 'sempre') return oferta.sempre;
  if (prazo === 'encerradas') return true;
  if (oferta.sempre && !estado.preferencias.sempre && !buscando) return false;

  if (prazo === '1') return Boolean(oferta.fimMs) && ehHoje(oferta.fimMs);
  if (prazo === '3') return tempoRestante(oferta) < 3 * DIA;
  if (prazo === '7') return tempoRestante(oferta) < 7 * DIA;
  return true;
}

function cabeNoTipo(oferta) {
  const { tipo } = estado.tela;
  if (tipo === 'extra') return oferta.tipo !== 'jogo';
  return !tipo || oferta.tipo === tipo;
}

function contarPorLoja(ofertas) {
  const { loja } = estado.tela;
  const totais = loja ? { [loja]: 0 } : {};
  for (const { plataforma } of ofertas) totais[plataforma] = (totais[plataforma] || 0) + 1;

  return Object.keys(LOJAS)
    .filter((id) => id in totais)
    .map((id) => ({ id, total: totais[id] }));
}

export function listarOfertas() {
  const { busca, jeito, loja, prazo } = estado.tela;
  const { mostrarPegos, ordem } = estado.preferencias;
  const termos = palavras(busca);
  const situacaoDesejada = prazo === 'encerradas' ? 'encerrada' : 'ativa';

  const encontradas = estado.ofertas.filter(
    (oferta) =>
      situacao(oferta) === situacaoDesejada &&
      cabeNasPreferencias(oferta) &&
      (mostrarPegos || marcaDe(oferta.id) !== 'pego') &&
      cabeNoPrazo(oferta, termos.length > 0) &&
      cabeNoTipo(oferta) &&
      (!jeito || oferta.metodo === jeito) &&
      termos.every((termo) => oferta.textoDeBusca.includes(termo)),
  );

  const ordenar =
    prazo === 'encerradas' ? encerradaHaMenosTempo : ORDENACOES[ordem] || ORDENACOES.melhor;

  return {
    ofertas: encontradas.filter((oferta) => !loja || oferta.plataforma === loja).sort(ordenar),
    lojas: contarPorLoja(encontradas),
    total: encontradas.length,
  };
}

export function listarProximas() {
  const comeco = (oferta) => (oferta.semData ? SEM_DATA : oferta.inicioMs);
  return estado.ofertas
    .filter((oferta) => situacao(oferta) === 'futura' && cabeNasPreferencias(oferta))
    .sort((a, b) => comeco(a) - comeco(b));
}

export function contarFiltrosAtivos() {
  const { lojas, jeitos, assinaturas, soConfirmadas, sempre, mostrarPegos, itchFora } =
    estado.preferencias;

  return [
    lojas.length,
    jeitos.length < Object.keys(JEITOS).length,
    assinaturas.length,
    soConfirmadas,
    sempre,
    mostrarPegos,
    itchFora,
    estado.tela.prazo,
    estado.tela.jeito,
  ].filter(Boolean).length;
}
