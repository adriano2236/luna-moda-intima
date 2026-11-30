import { cores, recursos } from './config.js';
import { dinheiro, estado } from './comercio.js';
import { escapar } from './html.js';

const desenhos = {
  busca: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  coracao: '<path d="M20.8 8.6c0 4.2-8.8 9.6-8.8 9.6S3.2 12.8 3.2 8.6a4.4 4.4 0 0 1 8.8-.6 4.4 4.4 0 0 1 8.8.6Z"/>',
  sacola: '<path d="M5 8h14l2 12H3L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  cliente: '<circle cx="12" cy="8" r="3.2"/><path d="M4 20a8 8 0 0 1 16 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  conversa: '<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9h8m-8 3h5"/>',
};

export function icone(nome) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${desenhos[nome]}</svg>`;
}

export const linkProduto = id => 'produto.html?id=' + encodeURIComponent(id);
export const estiloCor = cor => '--cor:' + cores[cor][1];
export const nomeCor = cor => cores[cor][0];

export function favorito(produto) {
  if (!recursos.favoritos) return '';
  const marcado = estado.favoritos.includes(produto.id);
  return `<button type="button" class="icon-button favorite" data-favorito="${produto.id}" aria-pressed="${marcado}" aria-label="Favoritar ${escapar(produto.nome)}">${icone('coracao')}</button>`;
}

export function precos(produto) {
  const anterior = recursos.ofertas && estado.modo === 'varejo' && produto.anterior
    ? `<del><span class="sr-only">Preço anterior </span>${dinheiro(produto.anterior)}</del>` : '';
  return `${anterior}<strong>${dinheiro(produto[estado.modo])}</strong>`;
}

export function cartao(produto) {
  const principal = produto.variantes[0];
  const link = linkProduto(produto.id);
  const selo = recursos.lancamentos && produto.lancamento ? 'Lançamento' : recursos.ofertas && produto.anterior ? 'Oferta' : '';
  return `<li class="product-card">
    <div class="card-visual">
      <a href="${link}" tabindex="-1" aria-hidden="true"><picture>${principal.miniatura ? `<source media="(max-width: 480px)" srcset="${escapar(principal.miniatura)}">` : ''}<img src="${escapar(principal.arquivo)}" alt="" loading="lazy" decoding="async"></picture></a>
      ${selo ? `<span class="badge">${selo}</span>` : ''}
      ${favorito(produto)}
    </div>
    <div class="card-copy">
      <h3><a href="${link}">${escapar(produto.nome)}</a></h3>
      <p class="swatches"><span class="sr-only">Cores </span>${produto.variantes.map(({ cor }) =>
        `<span class="swatch" style="${estiloCor(cor)}" title="${escapar(nomeCor(cor))}"><span class="sr-only">${escapar(nomeCor(cor))} </span></span>`).join('')}</p>
      <p class="price">${precos(produto)}</p>
      <a class="detail-link" href="${link}" aria-label="Ver detalhes de ${escapar(produto.nome)}">Ver detalhes <span aria-hidden="true">›</span></a>
    </div>
  </li>`;
}

export function atualizarFavoritos() {
  for (const botao of document.querySelectorAll('[data-favorito]')) {
    botao.setAttribute('aria-pressed', String(estado.favoritos.includes(botao.dataset.favorito)));
  }
}

export function anunciar(texto) {
  document.getElementById('aviso-loja').textContent = texto;
}

export function dialogo(id, titulo, corpo, classe = '') {
  return `<dialog id="${id}" class="${classe}" aria-labelledby="${id}-titulo">
    <div class="dialog-head"><h2 id="${id}-titulo">${escapar(titulo)}</h2><form method="dialog"><button class="icon-button close" type="submit" aria-label="Fechar">×</button></form></div>
    ${corpo}
  </dialog>`;
}
