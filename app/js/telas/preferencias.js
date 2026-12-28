import { chip } from '../componentes.js';
import { estado } from '../estado.js';
import { ASSINATURAS, JEITOS, LOJAS } from '../vocabulario.js';

const INTERRUPTORES = [
  {
    campo: 'soConfirmadas',
    nome: 'Só ofertas confirmadas',
    descricao: 'Vistas na página de quem dá o jogo',
  },
  { campo: 'mostrarPegos', nome: 'Os que já resgatei' },
  { campo: 'sempre', nome: 'Jogos que são sempre grátis' },
  { campo: 'itchFora', nome: 'Esconder os jogos pequenos da itch.io' },
];

const interruptor = ({ id, dado, ligado, nome, descricao }) => `
  <label class="interruptor">
    <input type="checkbox" id="${id}" ${dado} ${ligado ? 'checked' : ''}>
    <span><b>${nome}</b>${descricao ? `<small>${descricao}</small>` : ''}</span>
  </label>`;

function chipsDeLojas({ lojas }) {
  return Object.keys(LOJAS)
    .filter((id) => lojas.includes(id) || estado.ofertas.some((o) => o.plataforma === id))
    .map((id) =>
      chip({
        acao: 'preferir-loja',
        valor: id,
        texto: LOJAS[id],
        ativo: lojas.includes(id),
        plataforma: id,
      }),
    )
    .join('');
}

const chipsDeAssinaturas = ({ assinaturas }) =>
  Object.entries(ASSINATURAS)
    .map(([id, { nome }]) =>
      chip({
        acao: 'preferir-assinatura',
        valor: id,
        texto: nome,
        ativo: assinaturas.includes(id),
      }),
    )
    .join('');

const interruptoresDeJeitos = (prefixo, { jeitos }) =>
  Object.entries(JEITOS)
    .map(([id, { nome, descricao }]) =>
      interruptor({
        id: `${prefixo}-jeito-${id}`,
        dado: `data-jeito="${id}"`,
        ligado: jeitos.includes(id),
        nome,
        descricao,
      }),
    )
    .join('');

const interruptoresDaLista = (prefixo, preferencias) =>
  INTERRUPTORES.map(({ campo, nome, descricao }) =>
    interruptor({
      id: `${prefixo}-${campo}`,
      dado: `data-preferencia="${campo}"`,
      ligado: preferencias[campo],
      nome,
      descricao,
    }),
  ).join('');

/** O prefixo evita ids repetidos: a tela de ajustes e o diálogo de filtros podem coexistir. */
export function formularioDePreferencias(prefixo) {
  const { preferencias } = estado;
  return `
    <fieldset>
      <legend>Minhas lojas</legend>
      <p class="dica">Sem nada marcado, aparecem todas.</p>
      <div class="chips">${chipsDeLojas(preferencias)}</div>
    </fieldset>
    <fieldset>
      <legend>Jeitos de pegar que aceito</legend>
      <div>${interruptoresDeJeitos(prefixo, preferencias)}</div>
    </fieldset>
    <fieldset>
      <legend>Assinaturas que eu tenho</legend>
      <p class="dica">Marque para esconder as ofertas das outras.</p>
      <div class="chips">${chipsDeAssinaturas(preferencias)}</div>
    </fieldset>
    <fieldset>
      <legend>Mostrar</legend>
      <div>${interruptoresDaLista(prefixo, preferencias)}</div>
    </fieldset>
    <button type="button" class="botao-secundario" data-acao="restaurar-preferencias">Voltar ao padrão</button>`;
}
