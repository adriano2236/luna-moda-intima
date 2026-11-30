# E-commerce demonstrativo da Luna

A loja funciona em hospedagem estática. Para executar na raiz do repositório, use `python3 -m http.server 3000` e abra a página no navegador. Para simular o GitHub Pages com o prefixo do projeto, execute o mesmo comando no diretório pai e abra `/luna-moda-intima/`. Os testes de regras comerciais podem ser executados com `node --test tests/comercio.test.mjs` no Node.js 24.

## Organização

- `index.html` contém a vitrine e os controles de catálogo. `produto.html?id=<id>` é o endereço individual de cada produto e usa um único modelo compartilhado para evitar duplicar a interface.
- `assets/config.js` define marca, moeda, campanhas, cores, categorias, medidas e condições de revenda, entrega e troca. `assets/produtos.js` contém os modelos e variantes com preços em centavos.
- `assets/comercio.js` contém busca, filtros, regras de quantidade, preços, persistência e composição do pedido. Os módulos da vitrine, dos detalhes e da sacola usam essas mesmas regras.
- `assets/estrutura.js` contém cabeçalho, atendimento, diálogos institucionais e rodapé compartilhados. `assets/estilos.css` contém a paleta e as regras de layout.

## Adaptação a outra demonstração

Ajuste as configurações e os produtos, mantenha IDs e códigos estáveis e use uma chave local distinta para cada loja. Para trocar a marca, ajuste também o logotipo, os metadados e o texto editorial das páginas e dos diálogos. Use imagens autorizadas. No acervo Luna, os cinco pares duplicados documentados no [inventário](inventario-imagens.md) foram deduplicados na exibição. Os 25 originais continuam em `imagens/`, e as 20 versões WebP distintas usadas na demonstração ficam em `assets/catalogo/`.

## Limites da simulação

A vitrine dinâmica requer JavaScript. A sacola, os favoritos e a modalidade ficam no navegador. O modo atacado usa o preço de revenda desde a seleção e exige seis peças no total para finalizar. A quantidade é um limite da simulação, sem controle de estoque. A área de cliente, a newsletter e a finalização são demonstrações. A mensagem pode ser copiada para a área de transferência ou selecionada manualmente quando a API do navegador estiver indisponível.
