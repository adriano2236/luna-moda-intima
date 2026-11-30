import { categorias, contatos, demonstracao, loja, medidas, recursos, textos, urlWhatsApp } from './config.js';
import { dinheiro, estado, favoritar, mudarModo, resumo } from './comercio.js';
import { anunciar, atualizarFavoritos, cartao, dialogo, icone } from './componentes.js';
import { escapar } from './html.js';
import { porId } from './produtos.js';

const categoriasMenu = Object.entries(categorias).map(([id, nome]) =>
  `<a href="index.html?categoria=${id}#catalogo" data-categoria="${id}">${escapar(nome)}</a>`).join('');

const marca = loja.logo
  ? `<img src="${escapar(loja.logo)}" alt="${escapar(loja.nome)}">`
  : `<span>${escapar(loja.marca)}</span><small>${escapar(loja.assinatura)}</small>`;
const contato = urlWhatsApp();
const clienteDemo = demonstracao && recursos.cliente;
const newsletterDemo = demonstracao && recursos.newsletter;
const redes = (demonstracao ? [] : contatos.redes).map(rede =>
  `<a href="${escapar(rede.url)}" rel="noopener noreferrer">${escapar(rede.nome)}</a>`).join('');

export function iniciarEstrutura() {
  document.getElementById('cabecalho').innerHTML = `<header class="site-header">
    ${demonstracao ? '<p class="demo-strip">Loja fictícia para portfólio <span>·</span> Preços e condições demonstrativos</p>' : ''}
    <div class="container header-main">
      <a class="wordmark" href="index.html" aria-label="${escapar(loja.nome)}, início">${marca}</a>
      <form class="search" id="busca-loja" action="index.html#catalogo" method="get" role="search">
        <label class="sr-only" for="busca">Pesquisar produtos</label>
        <input id="busca" name="busca" type="search" placeholder="Busque por nome, descrição ou código">
        <button class="icon-button" type="submit" aria-label="Pesquisar">${icone('busca')}</button>
      </form>
      <div class="header-actions">
        ${clienteDemo ? `<button class="icon-button" type="button" data-abrir="cliente" aria-label="Área de cliente">${icone('cliente')}</button>` : ''}
        <button class="icon-button" id="abrir-favoritos" ${recursos.favoritos ? '' : 'hidden'} type="button" data-abrir="favoritos" aria-label="Favoritos">${icone('coracao')}</button>
        <button class="basket-button" id="abrir-sacola" type="button" data-abrir="sacola">${icone('sacola')} <span><span id="contagem-sacola">0 itens</span><strong id="total-sacola"></strong></span></button>
      </div>
    </div>
    <div class="nav-band"><div class="container nav-inner">
      <nav aria-label="Categorias e coleções">
        <details id="menu-loja" open><summary>${icone('menu')} Categorias</summary>
          <div class="nav-links">${categoriasMenu}${recursos.ofertas ? '<a href="index.html?ofertas=1#catalogo" data-filtro="ofertas">Ofertas</a>' : ''}</div>
        </details>
      </nav>
      <fieldset class="mode-switch" ${recursos.atacado ? '' : 'hidden'}><legend class="sr-only">Modalidade de compra</legend>
        <label><input type="radio" name="modalidade" value="varejo">Varejo</label>
        <label><input type="radio" name="modalidade" value="atacado">Atacado</label>
      </fieldset>
    </div></div>
  </header>`;
  document.getElementById('rodape').innerHTML = `<footer class="site-footer">
    <div class="container footer-inner">
      <div><p class="wordmark">${marca}</p><p>${escapar(textos.rodape)}</p>${redes ? `<div class="social-links" aria-label="Redes sociais" role="group">${redes}</div>` : ''}</div>
      <nav aria-label="Informações da loja"><h2>Informações</h2>
        <button type="button" data-abrir="institucional">${escapar(textos.sobreTitulo)}</button><button type="button" data-abrir="faq">Perguntas frequentes</button>
        <button type="button" data-abrir="medidas" ${recursos.medidas ? '' : 'hidden'}>Guia de medidas</button><button type="button" data-abrir="entrega">Entrega e troca</button>
      </nav>
      ${newsletterDemo ? '<div><h2>Newsletter de demonstração</h2><form id="newsletter"><label for="newsletter-exemplo">E-mail fictício</label><div class="newsletter-row"><input id="newsletter-exemplo" type="email" placeholder="exemplo@example.com" autocomplete="off" required><button class="button primary" type="submit">Simular</button></div><p id="newsletter-status" role="status">O endereço digitado é descartado ao concluir a simulação.</p></form></div>' : ''}
    </div>
    <div class="container footer-bottom"><span>© ${escapar(loja.nome)}</span><a href="#inicio" id="voltar-topo">Voltar ao topo ↑</a></div>
  </footer>
  <button type="button" class="top-float" id="topo-flutuante" aria-label="Voltar ao topo" hidden>↑</button>
  <button type="button" class="support-float" ${recursos.atendimento ? '' : 'hidden'} data-abrir="atendimento" aria-label="Atendimento">${icone('conversa')} <span>Atendimento</span></button>
  <p class="sr-only" id="aviso-loja" role="status"></p>
  ${clienteDemo ? dialogo('cliente', 'Área de cliente', `<div class="dialog-body"><p>Você está navegando como visitante demonstrativo. Esta área simula as opções de uma conta, sem cadastro ou autenticação.</p><dl><dt>Perfil</dt><dd>${escapar(textos.visitante)}</dd><dt>Pedidos</dt><dd>Nenhuma compra real disponível.</dd></dl>${recursos.atacado ? `<p>Na modalidade de revenda, o pedido simulado exige pelo menos ${loja.minimoAtacado} peças.</p>` : ''}</div>`) : ''}
  ${dialogo('favoritos', 'Meus favoritos', '<div class="dialog-body" id="lista-favoritos"></div>')}
  ${dialogo('sacola', 'Sua sacola', '<div class="dialog-body" id="conteudo-sacola"></div>', 'wide-dialog')}
  ${dialogo('atendimento', demonstracao ? 'Atendimento demonstrativo' : 'Atendimento', `<div class="dialog-body">
    <p>${demonstracao ? 'Este canal faz parte do portfólio. Você pode preparar e copiar uma mensagem de pedido pela sacola.' :
      'Você pode preparar uma solicitação de pedido pela sacola.'}</p>
    ${contato ? `<a class="button primary" href="${escapar(contato)}" target="_blank" rel="noopener noreferrer">Conversar no WhatsApp</a>` : ''}
    <button type="button" class="button outline" data-abrir="sacola">Abrir sacola</button></div>`)}
  ${dialogo('institucional', textos.sobreTitulo, `<div class="dialog-body"><p>${escapar(textos.sobre)}</p></div>`)}
  ${dialogo('faq', 'Perguntas frequentes', `<div class="dialog-body faq">
    <details><summary>Como funciona o pedido?</summary><p>${demonstracao ? 'A sacola e a finalização são simulações. Nenhum pagamento é processado.' :
      'A sacola prepara uma solicitação. Preço, disponibilidade e entrega dependem da confirmação da loja.'}</p></details>
    ${recursos.atacado ? `<details><summary>Como funciona o atacado?</summary><p>Ative o modo Atacado e escolha pelo menos ${loja.minimoAtacado} peças. O preço de todas as peças da sacola é atualizado automaticamente.</p></details>` : ''}
    ${recursos.favoritos ? '<details><summary>Onde ficam meus favoritos?</summary><p>Os favoritos e a sacola são guardados neste navegador.</p></details>' : ''}
  </div>`)}
  ${recursos.medidas ? dialogo('medidas', medidas.titulo, `<div class="dialog-body"><p>${escapar(medidas.descricao)}</p><table>
    <thead><tr>${medidas.colunas.map(coluna => `<th scope="col">${escapar(coluna)}</th>`).join('')}</tr></thead>
    <tbody>${medidas.linhas.map(([titulo, ...celulas]) => `<tr><th scope="row">${escapar(titulo)}</th>${celulas.map(celula => `<td>${escapar(celula)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`) : ''}
  ${dialogo('entrega', 'Entrega e troca', `<div class="dialog-body"><p>${demonstracao ? 'Na demonstração, o frete é de' : 'O frete estimado é de'} ${dinheiro(loja.frete)}.
    Prazo ${demonstracao ? 'fictício ' : 'estimado '}de entrega: ${escapar(loja.prazoEntrega)}. Prazo para solicitar troca: até ${loja.diasTroca} dias após o recebimento.</p></div>`)}`;

  const cabecalho = document.getElementById('cabecalho');
  const atualizarAltura = () => {
    document.documentElement.style.setProperty('--header-offset', (cabecalho.offsetHeight + 12) + 'px');
  };
  atualizarAltura();
  new ResizeObserver(atualizarAltura).observe(cabecalho);

  const menu = document.getElementById('menu-loja');
  const compacto = matchMedia('(max-width: 47.999rem)');
  const ajustar = () => { menu.open = !compacto.matches; };
  compacto.addEventListener('change', ajustar);
  ajustar();
  menu.addEventListener('click', evento => {
    if (compacto.matches && evento.target.closest('a')) menu.open = false;
  });
  menu.addEventListener('keydown', evento => {
    if (evento.key !== 'Escape' || !compacto.matches || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
  });

  document.addEventListener('click', evento => {
    const abrir = evento.target.closest('[data-abrir]');
    if (abrir) {
      const atual = abrir.closest('dialog');
      if (atual) atual.close();
      document.getElementById(abrir.dataset.abrir).showModal();
    }
    const favorito = evento.target.closest('[data-favorito]');
    if (favorito) {
      const id = favorito.dataset.favorito;
      favoritar(id);
      const marcou = estado.favoritos.includes(id);
      if (favorito.closest('#favoritos') && !marcou) document.querySelector('#favoritos .close').focus();
      anunciar(porId.get(id).nome + (marcou ? ' adicionado aos favoritos.' : ' removido dos favoritos.'));
    }
  });
  document.querySelector('.mode-switch').addEventListener('change', evento => {
    mudarModo(evento.target.value);
    anunciar('Modalidade atual: ' + evento.target.value + '. Preços atualizados.');
  });
  document.getElementById('newsletter')?.addEventListener('submit', evento => {
    evento.preventDefault();
    evento.target.reset();
    document.getElementById('newsletter-status').textContent = 'Inscrição demonstrativa concluída. O endereço foi descartado.';
  });
  const topo = document.getElementById('topo-flutuante');
  function voltarAoTopo() {
    document.querySelector('.site-header .wordmark').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  document.getElementById('voltar-topo').addEventListener('click', evento => {
    evento.preventDefault();
    voltarAoTopo();
  });
  topo.addEventListener('click', voltarAoTopo);
  function atualizarTopo() { topo.hidden = window.scrollY < window.innerHeight; }
  window.addEventListener('scroll', atualizarTopo, { passive: true });
  atualizarTopo();

  function sincronizar() {
    const pedido = resumo();
    document.querySelector(`[name="modalidade"][value="${estado.modo}"]`).checked = true;
    document.getElementById('contagem-sacola').textContent = `${pedido.quantidade} ${pedido.quantidade === 1 ? 'item' : 'itens'}`;
    document.getElementById('total-sacola').textContent = dinheiro(pedido.total);
    document.getElementById('abrir-sacola').setAttribute('aria-label', `Sacola, ${pedido.quantidade} itens, ${dinheiro(pedido.total)}`);
    document.getElementById('abrir-favoritos').setAttribute('aria-label', `Favoritos, ${estado.favoritos.length} produtos`);
    const lista = document.getElementById('lista-favoritos');
    const focado = lista.contains(document.activeElement) ? document.activeElement.dataset.favorito : null;
    lista.innerHTML = estado.favoritos.length ? `<ul class="product-grid">${estado.favoritos.map(id => cartao(porId.get(id))).join('')}</ul>` : '<p>Adicione produtos aos favoritos pelo botão de coração.</p>';
    if (focado) lista.querySelector(`[data-favorito="${focado}"]`)?.focus({ preventScroll: true });
    atualizarFavoritos();
  }
  document.addEventListener('loja:atualizada', sincronizar);
  sincronizar();
}
