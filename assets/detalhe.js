import { categorias, demonstracao, loja, recursos, textos } from './config.js';
import { adicionar, estado } from './comercio.js';
import { anunciar, cartao, dialogo, estiloCor, favorito, nomeCor, precos } from './componentes.js';
import { escapar } from './html.js';
import { porId, produtos } from './produtos.js';

export function iniciarDetalhe() {
  const raiz = document.getElementById('detalhe');
  const produto = porId.get(new URLSearchParams(location.search).get('id'));
  if (!produto) {
    raiz.innerHTML = '<div class="empty"><h1>Produto indisponível</h1><p>Escolha outro modelo no catálogo.</p><a class="button primary" href="index.html#catalogo">Voltar ao catálogo</a></div>';
    return;
  }

  document.title = produto.nome + ' | ' + loja.nome;
  document.querySelector('meta[name="description"]').content = produto.descricao;
  const atual = document.getElementById('produto-atual');
  atual.hidden = false;
  atual.textContent = produto.nome;
  const fotos = [...produto.variantes, ...(produto.extras || [])];
  const legenda = ({ cor, vista }) => `${produto.nome}, ${nomeCor(cor)}${vista ? ', ' + vista : ''}`;
  raiz.innerHTML = `<article class="product-detail">
    <div class="gallery">
      <figure><button type="button" id="ampliar" data-abrir="ampliacao" aria-label="Ampliar foto"><img id="foto-produto" alt="" fetchpriority="high"><span>Ampliar foto</span></button><figcaption>${demonstracao ? 'Fotografia ilustrativa' : 'Fotografia do produto'}</figcaption></figure>
      <div class="thumbnails" role="group" aria-label="Fotografias do produto">${fotos.map((item, indice) => `
        <button type="button" data-foto="${indice}" aria-pressed="false" aria-label="Ver ${escapar(legenda(item))}"><img src="${escapar(item.miniatura || item.arquivo)}" alt="" loading="lazy" decoding="async"></button>`).join('')}</div>
    </div>
    <div class="detail-copy">
      <p class="eyebrow">${escapar(categorias[produto.categoria])}</p>
      <div class="detail-heading"><h1>${escapar(produto.nome)}</h1>${favorito(produto)}</div>
      <p class="product-code">Código ${escapar(produto.codigo)}</p>
      <p>${escapar(produto.descricao)}</p>
      <p class="price detail-price" id="preco-produto"></p>
      <form id="adicionar-form" class="variant-form">
        <fieldset><legend>${escapar(textos.cor)} <strong id="cor-atual"></strong></legend><div class="color-options">
          ${produto.variantes.map((item, indice) => `<label class="color-option"><input type="radio" name="cor" value="${item.cor}" ${indice === 0 ? 'checked' : ''}><span class="swatch" style="${estiloCor(item.cor)}" aria-hidden="true"></span><span class="sr-only">${escapar(nomeCor(item.cor))}</span></label>`).join('')}
        </div></fieldset>
        <div class="size-row"><label>${escapar(textos.tamanho)}<select name="tamanho" required><option value="">Selecione</option>${produto.tamanhos.map(tamanho => `<option>${escapar(tamanho)}</option>`).join('')}</select></label>${recursos.medidas ? '<button type="button" class="text-button" data-abrir="medidas">Guia de medidas</button>' : ''}</div>
        <label class="quantity-input">Quantidade<input type="number" name="quantidade" min="1" max="${loja.maximoPorVariante}" step="1" value="1" required></label>
        <button class="button primary" type="submit">Adicionar à sacola</button>
        <p id="variante-status" role="status"></p>
      </form>
    </div>
  </article>`;
  document.body.insertAdjacentHTML('beforeend', dialogo('ampliacao', 'Fotografia ampliada', '<div class="dialog-body"><img id="foto-ampliada" alt=""></div>', 'zoom-dialog'));
  const form = document.getElementById('adicionar-form');
  const fotoPrincipal = document.getElementById('foto-produto');
  const ampliada = document.getElementById('foto-ampliada');
  const status = document.getElementById('variante-status');

  function mostrarFoto(indice) {
    const item = fotos[indice];
    fotoPrincipal.src = item.arquivo;
    fotoPrincipal.alt = legenda(item);

    form.elements.cor.value = item.cor;
    document.getElementById('cor-atual').textContent = nomeCor(item.cor);
    for (const botao of raiz.querySelectorAll('[data-foto]')) {
      botao.setAttribute('aria-pressed', String(Number(botao.dataset.foto) === indice));
    }
  }
  document.getElementById('ampliar').addEventListener('click', () => {
    ampliada.src = fotoPrincipal.src;
    ampliada.alt = fotoPrincipal.alt;
  });
  raiz.querySelector('.thumbnails').addEventListener('click', evento => {
    const botao = evento.target.closest('[data-foto]');
    if (botao) mostrarFoto(Number(botao.dataset.foto));
  });
  form.addEventListener('change', evento => {
    if (evento.target.name === 'cor') mostrarFoto(produto.variantes.findIndex(item => item.cor === evento.target.value));
    status.textContent = '';
  });
  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const item = { id: produto.id, cor: form.elements.cor.value, tamanho: form.elements.tamanho.value, quantidade: form.elements.quantidade.valueAsNumber };
    if (!adicionar(item)) {
      status.textContent = `A sacola aceita até ${loja.maximoPorVariante} unidades por combinação.`;
      return;
    }
    status.textContent = 'Produto adicionado à sacola.';
    anunciar(`${item.quantidade} × ${produto.nome}, ${nomeCor(item.cor)}, ${item.tamanho}, na sacola.`);
  });
  const relacionados = produtos.filter(item => item.id !== produto.id);
  relacionados.sort((a, b) => Number(b.categoria === produto.categoria) - Number(a.categoria === produto.categoria));
  const listaRelacionados = document.getElementById('lista-relacionados');
  function renderizarPrecos() {
    document.getElementById('preco-produto').innerHTML = precos(produto) + `<small> · ${estado.modo}${demonstracao ? ' demonstrativo' : ''}</small>`;
    const focado = listaRelacionados.contains(document.activeElement) ? document.activeElement.dataset.favorito : null;
    listaRelacionados.innerHTML = relacionados.slice(0, 3).map(cartao).join('');
    if (focado) listaRelacionados.querySelector(`[data-favorito="${focado}"]`)?.focus({ preventScroll: true });
  }
  document.addEventListener('loja:atualizada', renderizarPrecos);
  document.getElementById('relacionados').hidden = !relacionados.length;
  mostrarFoto(0);
  renderizarPrecos();
}
