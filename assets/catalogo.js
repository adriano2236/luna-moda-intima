import { campanhas, categorias, colecoes, cores, loja, recursos } from './config.js';
import { dinheiro, estado, filtrar } from './comercio.js';
import { cartao, linkProduto } from './componentes.js';
import { escapar } from "./html.js";
import { produtos } from './produtos.js';

function iniciarCampanhas() {
  const secao = document.getElementById('campanhas');
  const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
  let atual = 0;
  let pausado = movimentoReduzido.matches;
  let timer;
  secao.innerHTML = '<div id="campanha-slide"></div><div class="campaign-controls" role="group" aria-label="Controles do banner"><button type="button" data-passo="-1" aria-label="Campanha anterior">‹</button><span id="campanha-posicao"></span><button type="button" data-passo="1" aria-label="Próxima campanha">›</button><button type="button" id="pausar-campanha"></button></div>';
  secao.querySelector(".campaign-controls").hidden = campanhas.length < 2;
  const slide = document.getElementById('campanha-slide');
  const posicao = document.getElementById('campanha-posicao');
  const pausa = document.getElementById('pausar-campanha');

  function mostrar() {
    const c = campanhas[atual];
    slide.innerHTML = `<div class="hero-copy"><p class="eyebrow">${escapar(c.linha)}</p><h2>${escapar(c.titulo)}</h2><p>${escapar(c.texto)}</p><a class="button primary" href="#catalogo" data-filtro="${recursos[c.filtro] ? c.filtro : ''}">${escapar(c.acao)} <span aria-hidden="true">›</span></a></div>
      <figure class="hero-photo"><picture>${c.imagemCompacta ? `<source media="(max-width: 560px)" srcset="${escapar(c.imagemCompacta)}">` : ''}<img src="${escapar(c.imagem)}" alt="${escapar(c.alt)}" fetchpriority="${atual === 0 ? 'high' : 'auto'}"></picture><figcaption>${escapar(c.legenda)}</figcaption></figure>`;
    posicao.textContent = `${atual + 1} / ${campanhas.length}`;
    pausa.textContent = pausado ? 'Reproduzir' : 'Pausar';
  }
  function agendar() {
    clearInterval(timer);
    if (campanhas.length > 1 && !pausado && !secao.contains(document.activeElement) && !secao.matches(':hover') && !document.hidden) {
      timer = setInterval(() => {
        atual = (atual + 1) % campanhas.length;
        mostrar();
      }, loja.intervaloCampanha);
    }
  }
  secao.addEventListener('click', evento => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    if (botao === pausa) pausado = !pausado;
    else {
      pausado = true;
      atual = (atual + Number(botao.dataset.passo) + campanhas.length) % campanhas.length;
    }
    mostrar();
    agendar();
  });
  secao.addEventListener('focusin', agendar);
  secao.addEventListener('focusout', () => queueMicrotask(agendar));
  secao.addEventListener('mouseenter', agendar);
  secao.addEventListener('mouseleave', agendar);
  document.addEventListener('visibilitychange', agendar);
  movimentoReduzido.addEventListener('change', evento => {
    if (evento.matches) pausado = true;
    mostrar();
    agendar();
  });
  mostrar();
  agendar();
}

export function iniciarCatalogo() {
  if (recursos.campanhas && campanhas.length) iniciarCampanhas();
  document.querySelector('[data-minimo]').textContent = `Atacado a partir de ${loja.minimoAtacado} peças`;
  document.getElementById('lista-colecoes').innerHTML = colecoes.map(({ categoria: id, nome, imagem }) => {
    return `<a href="?categoria=${id}#catalogo" data-categoria="${id}"><img src="${escapar(imagem)}" alt="" loading="lazy" decoding="async"><span>${escapar(nome)} <span aria-hidden="true">›</span></span></a>`;
  }).join('');

  for (const [id, selecionados] of Object.entries({
    lancamentos: produtos.filter(produto => produto.lancamento),
    ofertas: produtos.filter(produto => produto.anterior),
  })) {
    document.getElementById('selecao-' + id).innerHTML = selecionados.map(produto =>
      `<li><a href="${linkProduto(produto.id)}">${escapar(produto.nome)}</a></li>`).join('');
  }

  const form = document.getElementById('filtros');
  const busca = document.getElementById('busca');
  const lista = document.getElementById('produtos');
  const vazio = document.getElementById('vazio');
  const preco = document.getElementById('preco');
  const painel = document.getElementById('painel-filtros');
  const params = new URLSearchParams(location.search);
  const maximo = Math.ceil(Math.max(...produtos.map(p => Math.max(p.varejo, recursos.atacado ? p.atacado : 0))) / 1000) * 1000;
  preco.max = maximo;
  preco.defaultValue = maximo;
  const opcoes = (campo, valores) => {
    for (const [id, nome] of valores) campo.add(new Option(nome, id));
  };
  opcoes(form.elements.categoria, Object.entries(categorias));
  opcoes(form.elements.tamanho, [...new Set(produtos.flatMap(produto => produto.tamanhos))].map(tam => [tam, tam]));
  opcoes(form.elements.cor, Object.entries(cores).map(([id, [nome]]) => [id, nome]));
  busca.value = params.get('busca') || '';
  if (Object.hasOwn(categorias, params.get('categoria'))) form.elements.categoria.value = params.get('categoria');
  form.elements.ofertas.checked = recursos.ofertas && params.get('ofertas') === '1';
  const compacto = matchMedia('(max-width: 47.999rem)');
  const ajustar = () => { painel.open = !compacto.matches; };
  compacto.addEventListener('change', ajustar);
  ajustar();

  function renderizar() {
    const { categoria, tamanho, cor, ordem, ofertas, lancamentos, minimo } = form.elements;
    const resultado = filtrar({ busca: busca.value, categoria: categoria.value, tamanho: tamanho.value,
      cor: cor.value, ordem: ordem.value, minimo: Math.max(0, minimo.valueAsNumber || 0) * 100, maximo: Number(preco.value), ofertas: ofertas.checked,
      lancamentos: lancamentos.checked }, estado.modo);
    document.getElementById('preco-valor').value = dinheiro(Number(preco.value));
    preco.setAttribute('aria-valuetext', dinheiro(Number(preco.value)));
    document.getElementById('resultado').textContent = `${resultado.length} ${resultado.length === 1 ? 'produto encontrado' : 'produtos encontrados'}`;
    const focado = lista.contains(document.activeElement) ? document.activeElement.dataset.favorito : null;
    lista.innerHTML = resultado.map(cartao).join('');
    if (focado) lista.querySelector(`[data-favorito="${focado}"]`)?.focus({ preventScroll: true });
    vazio.hidden = resultado.length > 0;
  }
  function irCatalogo() {
    history.replaceState(null, '', '#catalogo');
    const titulo = document.getElementById('titulo-catalogo');
    titulo.focus({ preventScroll: true });
    document.getElementById('catalogo').scrollIntoView();
  }
  form.addEventListener('input', renderizar);
  form.addEventListener('submit', evento => evento.preventDefault());
  form.addEventListener('reset', evento => {
    evento.preventDefault();
    busca.value = '';
    form.elements.categoria.value = '';
    form.elements.tamanho.value = '';
    form.elements.cor.value = '';
    form.elements.ordem.value = '';
    form.elements.minimo.value = '0';
    form.elements.ofertas.checked = false;
    form.elements.lancamentos.checked = false;
    preco.value = preco.defaultValue;
    history.replaceState(null, '', location.pathname + location.hash);
    renderizar();
  });
  document.getElementById('limpar-vazio').addEventListener('click', () => { form.reset(); irCatalogo(); });
  document.getElementById('busca-loja').addEventListener('submit', evento => {
    evento.preventDefault();
    renderizar();
    irCatalogo();
  });
  busca.addEventListener('input', renderizar);
  document.addEventListener('click', evento => {
    const link = evento.target.closest('[data-categoria], [data-filtro]');
    if (!link || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    form.reset();
    if (link.dataset.categoria) form.elements.categoria.value = link.dataset.categoria;
    if (recursos[link.dataset.filtro]) form.elements[link.dataset.filtro].checked = true;
    renderizar();
    irCatalogo();
  });
  document.addEventListener('loja:atualizada', renderizar);
  renderizar();
}
