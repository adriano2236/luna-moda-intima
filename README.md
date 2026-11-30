# Luna Moda Íntima

A Luna é a loja fictícia de portfólio que acompanha esta base de e-commerce estático. A vitrine, o catálogo, a sacola e os favoritos rodam no navegador.

- [Luna no GitHub Pages](https://adriano2236.github.io/luna-moda-intima/)
- [Guia para criar e publicar uma loja](docs/guia-nova-loja.md)
- [Apresentação para portfólio](docs/portfolio.md)
- [Inventário das fotos originais](docs/inventario-imagens.md)

## Executar a Luna

Na raiz do repositório, execute `python3 -m http.server 3000` e abra `http://localhost:3000/`. O site publicado usa os arquivos estáticos versionados na raiz. A geração usa Node.js 24, sem instalação de pacotes.

```bash
node _scripts/gerar.mjs --luna
node _scripts/gerar.mjs --check
node --test tests/*.test.mjs
```

Edite [a configuração Luna](_lojas/luna.json) e regenere a raiz quando precisar atualizar dados, identidade ou metadados. Use o [exemplo Vereda](_lojas/exemplo/vereda.json) para ver outra configuração. Gere a Vereda localmente em um diretório separado, conforme o guia.
