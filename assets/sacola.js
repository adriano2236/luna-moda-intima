import { demonstracao, loja, urlWhatsApp } from './config.js';
import { alterar, dinheiro, estado, mensagemPedido, resumo } from './comercio.js';
import { anunciar, linkProduto, nomeCor } from './componentes.js';
import { escapar } from './html.js';

const plural = quantidade => quantidade === 1 ? 'peça' : 'peças';
const identificador = item => [item.id, item.cor, item.tamanho].join('/');

function linha(item, indice) {
  const { produto, cor, quantidade, subtotal, tamanho, unitario } = item;
  const { arquivo, miniatura } = produto.variantes.find(variante => variante.cor === cor);
  const rotulo = `${produto.nome}, ${nomeCor(cor)}, ${tamanho}`;
  return `<li class="cart-item" data-item="${indice}">
    <img src="${escapar(miniatura || arquivo)}" alt="" decoding="async">
    <div class="cart-copy"><h3><a href="${linkProduto(produto.id)}">${escapar(produto.nome)}</a></h3><p>${escapar(nomeCor(cor))} · ${escapar(tamanho)} · ${escapar(produto.codigo)}</p><p>${dinheiro(unitario)} por peça</p></div>
    <div class="cart-controls"><div class="stepper" role="group" aria-label="Quantidade de ${escapar(rotulo)}">
      <button type="button" data-acao="menos" aria-label="Diminuir quantidade de ${escapar(rotulo)}" ${quantidade === 1 ? 'disabled' : ''}>−</button>
      <span>${quantidade}</span>
      <button type="button" data-acao="mais" aria-label="Aumentar quantidade de ${escapar(rotulo)}" ${quantidade === loja.maximoPorVariante ? 'disabled' : ''}>+</button>
    </div><button class="text-button" type="button" data-acao="remover" aria-label="Remover ${escapar(rotulo)}">Remover</button></div>
    <strong class="item-subtotal"><span class="sr-only">Subtotal </span>${dinheiro(subtotal)}</strong>
  </li>`;
}

export function iniciarSacola() {
  const dialogo = document.getElementById('sacola');
  const conteudo = document.getElementById('conteudo-sacola');
  let pedido;

  function renderizar() {
    const ativo = document.activeElement;
    const linhaAtiva = ativo.closest('[data-item]');
    const itemAtivo = linhaAtiva && pedido?.itens[Number(linhaAtiva.dataset.item)];
    const acaoAtiva = ativo.dataset.acao;
    pedido = resumo();
    if (!pedido.itens.length) {
      conteudo.innerHTML = '<p>Sua sacola está vazia.</p><a class="button outline" href="index.html#catalogo">Explorar catálogo</a>';
      if (itemAtivo) conteudo.querySelector('a').focus();
      return;
    }
    const minimo = pedido.faltam
      ? `<p class="cart-notice">Atacado a partir de ${loja.minimoAtacado} peças. Faltam ${pedido.faltam} ${plural(pedido.faltam)} para finalizar.</p>` : '';
    conteudo.innerHTML = `<ul class="cart-items">${pedido.itens.map(linha).join('')}</ul>
      <section class="order-summary" aria-labelledby="titulo-resumo">
        <h3 id="titulo-resumo">Resumo do pedido</h3>
        <dl><div><dt>Modalidade</dt><dd>${estado.modo}</dd></div><div><dt>Quantidade</dt><dd>${pedido.quantidade} ${plural(pedido.quantidade)}</dd></div>
        <div><dt>Subtotal</dt><dd>${dinheiro(pedido.subtotal)}</dd></div><div><dt>${demonstracao ? 'Frete demonstrativo' : 'Frete estimado'}</dt><dd>${dinheiro(pedido.frete)}</dd></div><div class="order-total"><dt>Total</dt><dd>${dinheiro(pedido.total)}</dd></div></dl>
        ${minimo}
        <button class="button primary" id="finalizar" type="button" ${pedido.faltam ? 'disabled' : ''}>${demonstracao ? 'Simular finalização' : 'Preparar pedido'}</button>
      </section>
      <section id="pedido-pronto" class="order-summary" aria-labelledby="titulo-pedido" hidden>
        <h3 id="titulo-pedido" tabindex="-1">${demonstracao ? 'Pedido simulado' : 'Solicitação de pedido'}</h3>
        <p>${demonstracao ? 'Simulação concluída. Nenhuma compra foi realizada.' : 'Confirme os valores, a disponibilidade e a entrega com a loja.'}</p>
        <label for="mensagem-pedido">Mensagem de pedido para WhatsApp</label>
        <textarea id="mensagem-pedido" rows="5" readonly></textarea>
        <button class="button outline" id="copiar-pedido" type="button">Copiar mensagem</button>
        ${urlWhatsApp() ? '<a class="button primary" id="enviar-pedido" target="_blank" rel="noopener noreferrer">Abrir pedido no WhatsApp</a>' : ''}
        <p id="copiar-status" role="status"></p>
      </section>`;
    if (itemAtivo && acaoAtiva) {
      const indice = pedido.itens.findIndex(item => identificador(item) === identificador(itemAtivo));
      const linhaAtual = conteudo.querySelector(`[data-item="${indice}"]`);
      const controle = linhaAtual?.querySelector(`[data-acao="${acaoAtiva}"]:not(:disabled)`) ||
        linhaAtual?.querySelector('[data-acao="remover"]') ||
        conteudo.querySelector('[data-acao="remover"]');
      controle?.focus({ preventScroll: true });
    }
  }

  conteudo.addEventListener('click', async evento => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    const linhaAtiva = botao.closest('[data-item]');
    if (linhaAtiva) {
      const item = pedido.itens[Number(linhaAtiva.dataset.item)];
      const { acao } = botao.dataset;
      const quantidade = acao === 'remover' ? 0 : item.quantidade + (acao === 'mais' ? 1 : -1);
      alterar(item, quantidade);
      anunciar(quantidade === 0 ? 'Produto removido da sacola.' : 'Quantidade atualizada para ' + quantidade + '.');
    }
    if (botao.id === 'finalizar' && !pedido.faltam && pedido.quantidade) {
      const mensagem = mensagemPedido(pedido);
      document.getElementById('mensagem-pedido').value = mensagem;
      const enviar = document.getElementById('enviar-pedido');
      if (enviar) enviar.href = urlWhatsApp(mensagem);
      document.getElementById('pedido-pronto').hidden = false;
      document.getElementById('titulo-pedido').focus();
    }
    if (botao.id === 'copiar-pedido') {
      const campo = document.getElementById('mensagem-pedido');
      const status = document.getElementById('copiar-status');
      try {
        await navigator.clipboard.writeText(campo.value);
        status.textContent = 'Mensagem copiada. Nenhum envio foi realizado.';
      } catch {
        campo.focus();
        campo.select();
        status.textContent = 'Texto selecionado. Use o comando de copiar do dispositivo.';
      }
    }
  });
  dialogo.addEventListener('close', () => {
    document.getElementById('pedido-pronto')?.setAttribute('hidden', '');
  });
  document.addEventListener('loja:atualizada', renderizar);
  renderizar();
}
