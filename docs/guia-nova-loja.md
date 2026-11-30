# Criar e publicar uma loja estática

1. **Crie a configuração.** Copie `_lojas/luna.json` ou `_lojas/exemplo/vereda.json` para o diretório da nova loja. Use uma `loja.chaveLocal` exclusiva para separar sacola, favoritos e modalidade dos demais projetos na mesma origem.
2. **Defina a identidade.** Em `loja`, informe nome, marca tipográfica, assinatura, favicon e, se houver, o arquivo de logotipo. Edite `tema` para ajustar as cores e as listas de fontes locais. Use `textos` para os rótulos editoriais, institucionais e nomes das opções de produto. Em `seo`, configure títulos, descrições, imagem social, idioma e a URL pública da raiz da nova loja, terminada em `/`.
3. **Organize a vitrine.** Use IDs simples em `categorias` e associe cada coleção ao ID da categoria. Cada campanha recebe título, texto, foto, texto alternativo e botão. O botão pode abrir o catálogo geral, as ofertas ou os lançamentos.
4. **Cadastre produtos.** Informe `id`, `codigo`, nome, descrição e categoria. Os preços são inteiros em centavos. `varejo: 8990` equivale a R$ 89,90. Informe `atacado` quando o recurso estiver ativo, `anterior` quando houver promoção e `lancamento: true` quando aplicável. Mantenha os IDs e códigos estáveis. Cada produto tem uma lista `tamanhos` e uma lista `variantes`. Em cada variante, indique a chave de `cores` e um caminho relativo sob `assets/`. Use `extras` para outras vistas de uma variante. Informe `miniatura` para usar um arquivo leve em telas pequenas, galerias e sacola. Em segmentos sem tamanhos ou cores, use opções como “Unidade” ou “Sem fragrância” e personalize os rótulos de `textos`.
5. **Configure as condições e recursos.** Em `loja`, ajuste o mínimo de atacado, limite por combinação, frete, prazo e condições de troca. Use `recursos` para controlar campanhas, coleções, ofertas, lançamentos, guia, favoritos, atacado, atendimento, área demonstrativa de cliente e newsletter simulada. O guia pode ter títulos e colunas próprios. Insira arquivos de imagem em `assets/` ao lado da configuração. O gerador também encontra arquivos já existentes na pasta `assets/` do projeto.
6. **Gere e teste.** Use Node.js 24 e um diretório de saída vazio. Sirva o diretório pai para testar o site por um subdiretório, como no GitHub Pages.

```bash
node _scripts/gerar.mjs _lojas/exemplo/vereda.json /tmp/lojas-preview/vereda
node _scripts/gerar.mjs _lojas/luna.json /tmp/lojas-preview/luna-moda-intima
python3 -m http.server 3000 --directory /tmp/lojas-preview
```

Abra `http://localhost:3000/vereda/` e `http://localhost:3000/luna-moda-intima/`. Teste pesquisa, seleção de variantes, recarga da sacola, recursos opcionais, links relativos e contraste no tema escolhido.

7. **Publique a nova loja.** Copie somente o conteúdo gerado para a raiz da branch que o Pages utilizará em um repositório próprio. Em **Settings → Pages**, selecione a branch e a pasta `/ (root)` como origem. Aguarde a execução em **Actions** e teste a URL pública com o subdiretório do repositório. Neste repositório, `--luna` atualiza somente os arquivos gerados da Luna. A origem do Pages exclui as configurações e os materiais da Vereda.

## Perfis

| Perfil | Comportamento |
| --- | --- |
| `demo` | Exibe a identificação de portfólio. A solicitação pode ser simulada e a mensagem pode ser copiada. O perfil oculta links de WhatsApp e de redes comerciais e permite exibir a conta e a newsletter fictícias. |
| `comercial` | Exibe a solicitação de pedido com valores estimados. Configure um número público da loja em `contatos.whatsapp`, com DDI e somente dígitos. Com atendimento ativo, o cliente pode abrir o WhatsApp e decidir se envia a mensagem. Os endereços HTTPS de `contatos.redes` aparecem no rodapé. A conta e a newsletter simuladas ficam indisponíveis. |

A aplicação é estática e depende de JavaScript no navegador. As informações de preço, frete e prazo são configuradas pela loja e devem ser confirmadas no atendimento. Autenticação, estoque em tempo real, pagamentos, cálculo de frete por CEP, registro de pedidos e newsletter real exigem serviços externos. A configuração gerada é pública. Inclua apenas informações destinadas aos clientes.
