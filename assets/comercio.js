import { cores, demonstracao, loja, recursos } from './config.js';
import { porId, produtos } from './produtos.js';

const moeda = new Intl.NumberFormat(loja.idioma, { style: 'currency', currency: loja.moeda });
export const dinheiro = centavos => moeda.format(centavos / 100);
export const normalizar = texto => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export function filtrar(filtros, modo) {
  const termos = normalizar(filtros.busca).split(/\s+/).filter(Boolean);
  const resultado = produtos.filter(produto => {
    const texto = normalizar([produto.nome, produto.descricao, produto.codigo].join(' '));
    return termos.every(termo => texto.includes(termo)) &&
      (!filtros.categoria || produto.categoria === filtros.categoria) &&
      (!filtros.tamanho || produto.tamanhos.includes(filtros.tamanho)) &&
      (!filtros.cor || produto.variantes.some(variante => variante.cor === filtros.cor)) &&
      produto[modo] >= filtros.minimo && produto[modo] <= filtros.maximo &&
      (!filtros.ofertas || produto.anterior) &&
      (!filtros.lancamentos || produto.lancamento);
  });
  if (filtros.ordem === 'menor') resultado.sort((a, b) => a[modo] - b[modo]);
  if (filtros.ordem === 'maior') resultado.sort((a, b) => b[modo] - a[modo]);
  return resultado;
}

const inicial = () => ({ modo: 'varejo', favoritos: [], itens: [] });
const chave = ({ id, cor, tamanho }) => [id, cor, tamanho].join('/');
const valido = ({ id, cor, tamanho }) => {
  const produto = porId.get(id);
  return produto?.variantes.some(variante => variante.cor === cor) && produto.tamanhos.includes(tamanho);
};
const quantidadeValida = quantidade => Number.isInteger(quantidade) && quantidade >= 1 &&
  quantidade <= loja.maximoPorVariante;

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(loja.chaveLocal));
    if (!salvo) return inicial();
    const itens = new Map();
    for (const item of Array.isArray(salvo.itens) ? salvo.itens : []) {
      if (item && valido(item) && quantidadeValida(item.quantidade)) itens.set(chave(item), item);
    }
    return {
      modo: recursos.atacado && salvo.modo === 'atacado' ? 'atacado' : 'varejo',
      favoritos: !recursos.favoritos ? [] : [...new Set(Array.isArray(salvo.favoritos) ? salvo.favoritos.filter(id => porId.has(id)) : [])],
      itens: [...itens.values()],
    };
  } catch {
    return inicial();
  }
}

export const estado = carregar();

function atualizar() {
  try {
    localStorage.setItem(loja.chaveLocal, JSON.stringify(estado));
  } catch {
    // A navegação atual continua funcional quando o navegador bloqueia o armazenamento.
  }
  document.dispatchEvent(new Event('loja:atualizada'));
}

export function mudarModo(modo) {
  if ((!recursos.atacado && modo === 'atacado') || modo === estado.modo || !['varejo', 'atacado'].includes(modo)) return;
  estado.modo = modo;
  atualizar();
}

export function favoritar(id) {
  if (!recursos.favoritos || !porId.has(id)) return;
  estado.favoritos = estado.favoritos.includes(id)
    ? estado.favoritos.filter(favorito => favorito !== id)
    : [...estado.favoritos, id];
  atualizar();
}

export function adicionar(item) {
  if (!valido(item) || !quantidadeValida(item.quantidade)) return false;
  const existente = estado.itens.find(atual => chave(atual) === chave(item));
  if (existente) {
    const quantidade = existente.quantidade + item.quantidade;
    if (!quantidadeValida(quantidade)) return false;
    existente.quantidade = quantidade;
  } else {
    estado.itens.push(item);
  }
  atualizar();
  return true;
}

export function alterar(item, quantidade) {
  const existente = estado.itens.find(atual => chave(atual) === chave(item));
  if (!existente) return;
  if (quantidade === 0) estado.itens = estado.itens.filter(atual => atual !== existente);
  else if (quantidadeValida(quantidade)) existente.quantidade = quantidade;
  else return;
  atualizar();
}

export function resumo() {
  const itens = estado.itens.map(item => {
    const produto = porId.get(item.id);
    const unitario = produto[estado.modo];
    return { ...item, produto, unitario, subtotal: unitario * item.quantidade };
  });
  const quantidade = itens.reduce((total, item) => total + item.quantidade, 0);
  const subtotal = itens.reduce((soma, item) => soma + item.subtotal, 0);
  const frete = quantidade ? loja.frete : 0;
  return { itens, quantidade, subtotal, frete, total: subtotal + frete, faltam: estado.modo === 'atacado' ? Math.max(0, loja.minimoAtacado - quantidade) : 0 };
}

export function mensagemPedido(pedido) {
  return [
    (demonstracao ? 'Pedido demonstrativo ' : 'Solicitação de pedido ') + loja.nome + ' · ' + estado.modo,
    ...pedido.itens.map(item => `${item.quantidade} × ${item.produto.nome} (${item.produto.codigo}, ${cores[item.cor][0]}, ${item.tamanho}) · ${dinheiro(item.subtotal)}`),
    (demonstracao ? 'Frete demonstrativo: ' : 'Frete: ') + dinheiro(pedido.frete),
    (demonstracao ? 'Total demonstrativo: ' : 'Total estimado: ') + dinheiro(pedido.total),
    demonstracao ? 'Simulação de portfólio.' : 'Aguardo a confirmação das condições pela loja.',
  ].join('\n');
}
