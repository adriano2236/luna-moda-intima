const imagem = (id, cor, arquivo = id + '-' + cor) => ({ cor, arquivo });

export const produtos = [
  {
    id: 'aurora', codigo: 'LUN-101', nome: 'Conjunto Aurora', categoria: 'renda',
    descricao: 'Renda floral com acabamento delicado e uma paleta que vai do azul suave ao vermelho intenso.',
    tamanhos: ['P', 'M', 'G'], varejo: 11990, atacado: 7490, anterior: 13990,
    variantes: ['azul', 'fucsia', 'preto', 'rosa-escuro', 'vermelho'].map(cor => imagem(1, cor)),
    extras: [{ cor: 'azul', arquivo: '1', vista: 'vista de costas' }],
  },
  {
    id: 'essencial', codigo: 'LUN-102', nome: 'Conjunto Essencial', categoria: 'classicos',
    descricao: 'Linhas clássicas e acabamento em renda para compor a seleção do dia a dia.',
    tamanhos: ['P', 'M', 'G', 'GG'], varejo: 9990, atacado: 6290, anterior: 11990,
    variantes: ['branco', 'marinho', 'pink', 'rosa-escuro', 'vermelho'].map(cor => imagem(2, cor)),
  },
  {
    id: 'eclipse', codigo: 'LUN-103', nome: 'Conjunto Eclipse', categoria: 'renda',
    descricao: 'Conjunto de renda com cintura alta e detalhes que destacam a textura do desenho floral.',
    tamanhos: ['M', 'G', 'GG'], varejo: 14990, atacado: 8990, lancamento: true,
    variantes: ['roxo', 'bege', 'vermelho'].map(cor => imagem(3, cor)),
  },
  {
    id: 'serena', codigo: 'LUN-104', nome: 'Conjunto Serena', categoria: 'classicos',
    descricao: 'Silhueta clássica, alças finas e opções de cores do rosé ao azul-marinho.',
    tamanhos: ['P', 'M', 'G'], varejo: 12990, atacado: 7990, lancamento: true,
    variantes: ['rosa', 'branco', 'marinho', 'preto', 'rosa-escuro'].map(cor => imagem(4, cor)),
  },
  {
    id: 'noite', codigo: 'LUN-105', nome: 'Conjunto Noite', categoria: 'especiais',
    descricao: 'Conjunto escuro com renda e tiras, selecionado para a coleção especial da Luna.',
    tamanhos: ['P', 'M'], varejo: 15990, atacado: 9990,
    variantes: [imagem(5, 'preto', '5')],
  },
];

export const porId = new Map(produtos.map(produto => [produto.id, produto]));
export const foto = arquivo => 'assets/catalogo/' + arquivo + '.webp';
