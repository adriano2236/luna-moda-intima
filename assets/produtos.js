import { dados } from './dados-loja.js';

export const { produtos } = dados;
export const porId = new Map(produtos.map(produto => [produto.id, produto]));
