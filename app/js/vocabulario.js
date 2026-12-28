export const LOJAS = {
  steam: 'Steam',
  epic: 'Epic Games',
  gog: 'GOG',
  amazon: 'Amazon Games',
  android: 'Android',
  ios: 'iPhone',
  playstation: 'PlayStation',
  xbox: 'Xbox',
  microsoft: 'Microsoft',
  nintendo: 'Nintendo',
  ubisoft: 'Ubisoft',
  ea: 'EA',
  indiegala: 'IndieGala',
  itch: 'itch.io',
  'drm-free': 'Sem DRM',
  outro: 'Outros',
};

export const JEITOS = {
  loja: {
    nome: 'Direto na loja',
    descricao: 'Resgate na hora, o jogo fica na sua conta',
  },
  key: {
    nome: 'Chave na hora',
    descricao: 'A chave aparece sem tarefa',
  },
  tarefas: {
    nome: 'Chave com tarefas',
    descricao: 'Pede seguir perfis, entrar em grupos ou coisa parecida',
  },
  recompensa: {
    nome: 'Troca por pontos',
    descricao: 'Você junta pontos antes de trocar',
  },
  sorteio: {
    nome: 'Sorteio',
    descricao: 'Depende de sorte',
  },
  assinatura: {
    nome: 'Com assinatura',
    descricao: 'Só para quem já paga o serviço',
  },
  temporario: {
    nome: 'Jogar por tempo limitado',
    descricao: 'Não fica na conta',
  },
  teste: {
    nome: 'Teste ou beta',
    descricao: 'Acesso antecipado que acaba',
  },
};

export const TIPOS = {
  jogo: 'Jogo completo',
  dlc: 'DLC',
  itens: 'Itens de jogo',
};

export const ASSINATURAS = {
  prime: { nome: 'Amazon Prime', padrao: /amazon|prime/i },
  psplus: { nome: 'PlayStation Plus', padrao: /ps-plus|ps-blog|playstation plus/i },
  gamepass: { nome: 'Xbox Game Pass', padrao: /game-pass|xbox-wire|xboxygen|game pass/i },
  eaplay: { nome: 'EA Play', padrao: /ea-play/i },
  humble: { nome: 'Humble Choice', padrao: /humble/i },
  horizon: { nome: 'Meta Horizon+', padrao: /horizon/i },
};

export const TIPOS_DE_FONTE = {
  loja: 'Loja',
  'site-de-keys': 'Site de chaves',
  sorteio: 'Sorteio',
  assinatura: 'Assinatura',
  recompensas: 'Pontos',
  hardware: 'Fabricante',
  rastreador: 'Lista de ofertas',
  noticias: 'Notícias',
  comunidade: 'Comunidade',
};

const FONTES_QUE_DAO_JOGOS = [
  'loja',
  'site-de-keys',
  'sorteio',
  'assinatura',
  'recompensas',
  'hardware',
];

export const daJogos = (fonte) => FONTES_QUE_DAO_JOGOS.includes(fonte.tipo);
