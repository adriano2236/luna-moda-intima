import { categorias, loja, medidas } from './config.js';
import { dinheiro, estado, favoritar, mudarModo, resumo } from './comercio.js';
import { anunciar, atualizarFavoritos, cartao, dialogo, icone } from './componentes.js';
import { porId } from './produtos.js';

const categoriasMenu = Object.entries(categorias).map(([id, nome]) =>
  `<a href="index.html?categoria=${id}#catalogo" data-categoria="${id}">${nome}</a>`).join('');

export function iniciarEstrutura() {
  document.getElementById('cabecalho').innerHTML = `<header class="site-header">
    <p class="demo-strip">Loja fictícia para portfólio <span>·</span> Preços e condições demonstrativos</p>
    <div class="container header-main">
      <a class="wordmark" href="index.html" aria-label="Luna Moda Íntima, início"><span>LUNA</span><small>Moda íntima</small></a>
      <form class="search" id="busca-loja" action="index.html#catalogo" method="get" role="search">
        <label class="sr-only" for="busca">Pesquisar produtos</label>
        <input id="busca" name="busca" type="search" placeholder="Busque por nome, descrição ou código">
        <button class="icon-button" type="submit" aria-label="Pesquisar">${icone('busca')}</button>
      </form>
      <div class="header-actions">
        <button class="icon-button" type="button" data-abrir="cliente" aria-label="Área de cliente">${icone('cliente')}</button>
        <button class="icon-button" id="abrir-favoritos" type="button" data-abrir="favoritos" aria-label="Favoritos">${icone('coracao')}</button>
        <button class="basket-button" id="abrir-sacola" type="button" data-abrir="sacola">${icone('sacola')} <span><span id="contagem-sacola">0 itens</span><strong id="total-sacola"></strong></span></button>
      </div>
    </div>
    <div class="nav-band"><div class="container nav-inner">
      <nav aria-label="Categorias e coleções">
        <details id="menu-loja" open><summary>${icone('menu')} Categorias</summary>
          <div class="nav-links">${categoriasMenu}<a href="index.html?ofertas=1#catalogo" data-filtro="ofertas">Ofertas</a></div>
        </details>
      </nav>
      <fieldset class="mode-switch"><legend class="sr-only">Modalidade de compra</legend>
        <label><input type="radio" name="modalidade" value="varejo">Varejo</label>
        <label><input type="radio" name="modalidade" value="atacado">Atacado</label>
      </fieldset>
    </div></div>
  </header>`;
  document.getElementById('rodape').innerHTML = `<footer class="site-footer">
    <div class="container footer-inner">
      <div><p class="wordmark"><span>LUNA</span><small>Moda íntima</small></p><p>Uma loja fictícia de moda íntima desenvolvida para portfólio.</p></div>
      <nav aria-label="Informações da loja"><h2>Informações</h2>
        <button type="button" data-abrir="institucional">Sobre a Luna</button><button type="button" data-abrir="faq">Perguntas frequentes</button>
        <button type="button" data-abrir="medidas">Guia de medidas</button><button type="button" data-abrir="entrega">Entrega e troca</button>
      </nav>
      <div><h2>Newsletter de demonstração</h2><form id="newsletter"><label for="newsletter-exemplo">E-mail fictício</label><div class="newsletter-row"><input id="newsletter-exemplo" type="email" placeholder="exemplo@example.com" autocomplete="off" required><button class="button primary" type="submit">Simular</button></div><p id="newsletter-status" role="status">O endereço digitado é descartado ao concluir a simulação.</p></form></div>
    </div>
    <div class="container footer-bottom"><span>© Luna Moda Íntima</span><a href="#inicio" id="voltar-topo">Voltar ao topo ↑</a></div>
  </footer>
  <button type="button" class="top-float" id="topo-flutuante" aria-label="Voltar ao topo" hidden>↑</button>
  <button type="button" class="support-float" data-abrir="atendimento">${icone('conversa')} <span>Atendimento</span></button>
  <p class="sr-only" id="aviso-loja" role="status"></p>
  ${dialogo('cliente', 'Área de cliente', `<div class="dialog-body"><p>Você está navegando como visitante demonstrativo. Esta área simula as opções de uma conta, sem cadastro ou autenticação.</p><dl><dt>Perfil</dt><dd>Visitante Luna</dd><dt>Pedidos</dt><dd>Nenhuma compra real disponível.</dd></dl><p>Na modalidade de revenda, o pedido simulado exige pelo menos ${loja.minimoAtacado} peças.</p></div>`)}
  ${dialogo('favoritos', 'Meus favoritos', '<div class="dialog-body" id="lista-favoritos"></div>')}
  ${dialogo('sacola', 'Sua sacola', '<div class="dialog-body" id="conteudo-sacola"></div>', 'wide-dialog')}
  ${dialogo('atendimento', 'Atendimento demonstrativo', '<div class="dialog-body"><p>Este canal faz parte do portfólio Luna. Você pode preparar e copiar uma mensagem de pedido pela sacola.</p><button type="button" class="button primary" data-abrir="sacola">Abrir sacola</button></div>')}
  ${dialogo('institucional', 'Sobre a Luna', '<div class="dialog-body"><p>A Luna é uma marca fictícia criada para demonstrar um e-commerce de moda íntima com catálogo, variantes, varejo e revenda.</p></div>')}
  ${dialogo('faq', 'Perguntas frequentes', `<div class="dialog-body faq"><details><summary>Posso fazer uma compra real?</summary><p>A sacola e a finalização são simulações. Nenhum pagamento é processado.</p></details><details><summary>Como funciona o atacado?</summary><p>Ative o modo Atacado e escolha pelo menos ${loja.minimoAtacado} peças. O preço de todas as peças da sacola é atualizado automaticamente.</p></details><details><summary>Onde ficam meus favoritos?</summary><p>Os favoritos e a sacola são guardados neste navegador.</p></details></div>`)}
  ${dialogo('medidas', 'Guia de medidas demonstrativo', `<div class="dialog-body"><p>Medidas corporais em centímetros para ilustrar a experiência.</p><table><thead><tr><th scope="col">Tam.</th><th scope="col">Busto</th><th scope="col">Cintura</th><th scope="col">Quadril</th></tr></thead><tbody>${medidas.map(([tam, busto, cintura, quadril]) => `<tr><th scope="row">${tam}</th><td>${busto}</td><td>${cintura}</td><td>${quadril}</td></tr>`).join('')}</tbody></table></div>`)}
  ${dialogo('entrega', 'Entrega e troca', '<div class="dialog-body"><p>Na demonstração, o frete é de R$ 0,00. Como exemplo de conteúdo comercial, o prazo fictício de entrega é de 5 a 8 dias úteis e a solicitação de troca pode ser ilustrada em até 7 dias após o recebimento.</p></div>')}`;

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
  document.getElementById('newsletter').addEventListener('submit', evento => {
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
