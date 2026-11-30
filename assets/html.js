const entidades = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapar = valor => String(valor).replace(/[&<>"']/g, caractere => entidades[caractere]);
