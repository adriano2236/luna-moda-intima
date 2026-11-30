import assert from 'node:assert/strict';
import { test } from 'node:test';

const memoria = new Map();
globalThis.localStorage = {
  getItem: chave => memoria.get(chave) ?? null,
  setItem: (chave, valor) => memoria.set(chave, valor),
};
globalThis.document = new EventTarget();

const { loja } = await import('../assets/config.js');
const { adicionar, alterar, estado, favoritar, filtrar, mensagemPedido, mudarModo, resumo } =
  await import('../assets/comercio.js');

test('busca e filtros conjugados usam o preço e a modalidade selecionados', () => {
  const filtros = {
    busca: ' lUn-102 linhas clássicas ', categoria: 'classicos', tamanho: 'GG', cor: 'marinho',
    minimo: 6000, maximo: 8000, ofertas: true, lancamentos: false, ordem: 'menor',
  };
  assert.deepEqual(filtrar(filtros, 'varejo'), []);
  assert.deepEqual(filtrar(filtros, 'atacado').map(produto => produto.id), ['essencial']);
  assert.deepEqual(filtrar({ ...filtros, busca: 'inexistente' }, 'atacado'), []);
});

test('sacola agrega variantes iguais e recalcula quando muda a modalidade', async () => {
  const pecas = { id: 'aurora', cor: 'vermelho', tamanho: 'M', quantidade: 2 };
  assert.equal(adicionar({ ...pecas, tamanho: 'GG' }), false);
  assert.equal(adicionar(pecas), true);
  assert.equal(adicionar({ ...pecas, quantidade: 1 }), true);
  const segunda = { id: 'aurora', cor: 'preto', tamanho: 'M', quantidade: 1 };
  assert.equal(adicionar(segunda), true);
  assert.equal(resumo().itens.length, 2);
  assert.equal(resumo().total, 47960);
  mudarModo('atacado');
  assert.equal(resumo().faltam, 2);
  alterar(segunda, 3);
  assert.equal(resumo().total, 44940);
  assert.equal(resumo().faltam, 0);
  assert.match(mensagemPedido(resumo()), /LUN-101, Vermelho, M/);
  favoritar('aurora');

  const recarregado = await import('../assets/comercio.js?recarregado');
  assert.deepEqual(recarregado.estado, estado);
  alterar(segunda, 0);
  assert.equal(resumo().itens.length, 1);
  assert.equal(resumo().faltam, 3);
});

test('estado antigo ou corrompido é descartado com segurança', async () => {
  memoria.set(loja.chaveLocal, '{"modo":"desconhecido","favoritos":["inexistente"],"itens":[null,{"id":"aurora","cor":"preto","tamanho":"G","quantidade":-1}]}');
  const antigo = await import('../assets/comercio.js?antigo');
  assert.deepEqual(antigo.estado, { modo: 'varejo', favoritos: [], itens: [] });
  memoria.set(loja.chaveLocal, '{');
  const corrompido = await import('../assets/comercio.js?corrompido');
  assert.deepEqual(corrompido.estado, antigo.estado);
});
