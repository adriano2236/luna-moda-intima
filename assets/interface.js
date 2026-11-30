import { atendimento } from './config.js';
import { produtos } from './produtos.js';

const menu = document.querySelector('.menu-button');
const navegacao = document.getElementById('menu-principal');
const telaCompacta = matchMedia('(max-width: 47.999rem)');

function ajustarMenu() {
  menu.hidden = !telaCompacta.matches;
  menu.setAttribute('aria-expanded', 'false');
  navegacao.hidden = telaCompacta.matches;
}

function alternarMenu(aberto) {
  menu.setAttribute('aria-expanded', String(aberto));
  navegacao.hidden = !aberto;
}

menu.addEventListener('click', () => alternarMenu(navegacao.hidden));
navegacao.addEventListener('click', (evento) => {
  const link = evento.target.closest('a');
  if (!link || !telaCompacta.matches) return;

  const destino = document.getElementById(link.hash.slice(1));
  if (destino) {
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
  }
  alternarMenu(false);
});
document.querySelector('.site-header').addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape' || !telaCompacta.matches || navegacao.hidden) return;

  alternarMenu(false);
  menu.focus();
});
telaCompacta.addEventListener('change', ajustarMenu);
ajustarMenu();

const { ativo, numero } = atendimento.whatsapp;
if (ativo && /^55\d{10,11}$/.test(numero)) {
  const criarLink = (mensagem) => {
    const url = new URL(numero, 'https://wa.me/');
    url.searchParams.set('text', mensagem);
    return url.href;
  };

  const linkAtendimento = document.getElementById('link-atendimento');
  linkAtendimento.href = criarLink('Olá! Gostaria de saber mais sobre o catálogo Luna.');
  linkAtendimento.hidden = false;
  document.getElementById('status-atendimento').textContent =
    'Fale com a Luna pelo WhatsApp para tirar dúvidas sobre o catálogo.';

  for (const link of document.querySelectorAll('[data-product]')) {
    const produto = produtos[link.dataset.product];
    if (produto) link.href = criarLink(`Olá! Tenho interesse em ${produto.nome}.`);
  }
}
