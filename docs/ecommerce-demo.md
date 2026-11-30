# E-commerce demonstrativo da Luna

A Luna usa a configuração `_lojas/luna.json` e o perfil de demonstração. Consulte o [guia da base reutilizável](guia-nova-loja.md) para gerar as duas identidades de teste ou publicar outra loja em um endereço próprio.

As regras de busca, filtros, preços, persistência e pedidos continuam em `assets/comercio.js`. Os módulos de estrutura, catálogo, detalhe e sacola consomem essas regras. As páginas e o tema são gerados a partir de `_modelo/` e da configuração da loja.

A sacola, os favoritos e a modalidade ficam no navegador. O atacado aplica o preço de revenda desde a seleção e exige seis peças para finalizar. A quantidade é um limite da simulação, sem integração de estoque. A mensagem pode ser copiada ou selecionada manualmente quando o navegador não disponibilizar a área de transferência.

As 25 fotografias originais continuam em `imagens/`. O catálogo usa as 20 imagens distintas em `assets/catalogo/`. Veja o [inventário](inventario-imagens.md).
