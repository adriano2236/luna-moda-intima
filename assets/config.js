import { dados } from './dados-loja.js';

export const { loja, textos, contatos, categorias, colecoes, cores, medidas, campanhas, recursos } = dados;
export const demonstracao = loja.perfil === 'demo';

export function urlWhatsApp(mensagem = '') {
  if (demonstracao || !recursos.atendimento || !contatos.whatsapp) return '';
  const url = new URL('https://wa.me/' + contatos.whatsapp);
  if (mensagem) url.searchParams.set('text', mensagem);
  return url.href;
}
