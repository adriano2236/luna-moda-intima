export const loja = {
  nome: 'Luna Moda Íntima',
  chaveLocal: 'luna-comercio-demo-v1',
  moeda: 'BRL',
  idioma: 'pt-BR',
  minimoAtacado: 6,
  maximoPorVariante: 99,
  intervaloCampanha: 7000,
  frete: 0,
  prazoEntrega: '5 a 8 dias úteis',
  diasTroca: 7,
};

export const categorias = {
  renda: 'Conjuntos de renda',
  classicos: 'Conjuntos clássicos',
  especiais: 'Coleção especial',
};

export const cores = {
  azul: ['Azul', '#587d9a'],
  fucsia: ['Fúcsia', '#9e295f'],
  preto: ['Preto', '#30272b'],
  'rosa-escuro': ['Rosa escuro', '#a7486d'],
  vermelho: ['Vermelho', '#b2243e'],
  branco: ['Branco', '#ffffff'],
  marinho: ['Marinho', '#253957'],
  pink: ['Pink', '#c13e78'],
  bege: ['Bege', '#d2ac87'],
  roxo: ['Roxo', '#603250'],
  rosa: ['Rosé', '#c78390'],
};

export const medidas = [
  ['P', '84–90', '64–70', '88–94'],
  ['M', '91–97', '71–77', '95–101'],
  ['G', '98–104', '78–84', '102–108'],
  ['GG', '105–112', '85–92', '109–116'],
];

export const campanhas = [
  { linha: 'Coleção Luna', titulo: 'O conforto de ser você.', texto: 'Conjuntos que combinam delicadeza e expressão.', imagem: '4-rosa', alt: 'Conjunto rosé da coleção Luna', acao: 'Explorar coleção', filtro: '' },
  { linha: 'Novidades', titulo: 'Renda em novos tons.', texto: 'Descubra as novas cores da nossa coleção de renda.', imagem: '3-roxo', alt: 'Conjunto roxo de renda', acao: 'Ver lançamentos', filtro: 'lancamentos' },
  { linha: 'Seleção Luna', titulo: 'Seus favoritos, agora em oferta.', texto: 'Explore os modelos com preços promocionais demonstrativos.', imagem: '2-marinho', alt: 'Conjunto clássico azul-marinho', acao: 'Ver ofertas', filtro: 'ofertas' },
];
