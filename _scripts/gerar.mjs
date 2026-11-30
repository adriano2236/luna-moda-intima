import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { escapar } from '../assets/html.js';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const doProjeto = caminho => join(raiz, caminho);
const texto = valor => typeof valor === 'string' && valor.trim().length > 0;
const inteiro = valor => Number.isSafeInteger(valor) && valor >= 0 && valor <= 100_000_000;
const id = valor => typeof valor === 'string' && /^[a-z][a-z0-9-]*$/.test(valor) && !['constructor', 'prototype'].includes(valor);
const hex = valor => typeof valor === 'string' && /^#(?:[a-f0-9]{6}|[a-f0-9]{8})$/i.test(valor);
const imagem = valor => typeof valor === 'string' && valor.startsWith('assets/') &&
  valor.split('/').every(parte => /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(parte)) &&
  /\.(?:webp|jpe?g|png|gif|avif|svg|ico)$/i.test(valor);
const temaCores = ['surface','accent','primary','ink','paper','border','muted','soft','separator','footerText','footerBorder','inputBorder','swatchBorder','disabled','backdrop'];
const fontes = ['headingFont','bodyFont'];
const flags = ['atacado','favoritos','campanhas','colecoes','ofertas','lancamentos','atendimento','cliente','newsletter','medidas'];
const camposTexto = ['sobreTitulo','sobre','rodape','visitante','campanhaRotulo','revenda','colecoes','selecao','catalogo','tamanho','cor'];
const read = caminho => readFile(caminho, 'utf8');

function https(valor, campo) {
  assert(texto(valor), campo + ' precisa de uma URL HTTPS');
  const url = new URL(valor);
  assert(url.protocol === 'https:' && !url.username && !url.password, campo + ' precisa de uma URL HTTPS sem credenciais');
  return url;
}

function validar(dados) {
  const { loja, seo, textos, tema, recursos, contatos, categorias, colecoes, cores, medidas, campanhas, produtos } = dados;
  assert(['demo','comercial'].includes(loja.perfil), 'Perfil inválido');
  for (const campo of ['nome','marca','chaveLocal','idioma','moeda','prazoEntrega']) assert(texto(loja[campo]), 'loja.' + campo + ' é obrigatório');
  assert(typeof loja.assinatura === 'string', 'loja.assinatura é obrigatória');
  new Intl.NumberFormat(loja.idioma, { style:'currency', currency:loja.moeda });
  for (const campo of ['frete','diasTroca','minimoAtacado','maximoPorVariante','intervaloCampanha']) assert(inteiro(loja[campo]), 'Número inválido em loja.' + campo);
  assert(loja.minimoAtacado > 0 && loja.maximoPorVariante > 0 && loja.intervaloCampanha >= 1000, 'Limites comerciais inválidos');
  assert(imagem(loja.favicon) && (loja.logo === null || imagem(loja.logo)), 'Logo ou favicon inválido');
  for (const campo of temaCores) assert(hex(tema[campo]), 'Cor inválida em tema.' + campo);
  for (const campo of fontes) assert(texto(tema[campo]) && /^[A-Za-z0-9 ,"' -]+$/.test(tema[campo]), 'Fonte inválida em tema.' + campo);
  for (const campo of camposTexto) assert(texto(textos[campo]), 'textos.' + campo + ' é obrigatório');
  for (const campo of ['titulo','descricao','tituloSocial','descricaoSocial','locale','altImagem']) assert(texto(seo[campo]), 'seo.' + campo + ' é obrigatório');
  if (seo.url) {
    const url = https(seo.url, 'seo.url');
    assert(url.pathname.endsWith('/') && !url.search && !url.hash, 'seo.url precisa terminar em /');
  }
  assert(seo.imagem === null || imagem(seo.imagem), 'Imagem social inválida');
  if (seo.dimensoesImagem !== undefined) {
    assert(seo.imagem && Array.isArray(seo.dimensoesImagem) && seo.dimensoesImagem.length === 2 &&
      seo.dimensoesImagem.every(valor => inteiro(valor) && valor > 0), 'Dimensões da imagem social inválidas');
  }
  for (const flag of flags) assert(typeof recursos[flag] === 'boolean', 'Flag inválida em recursos.' + flag);
  assert(contatos.whatsapp === null || /^[1-9]\d{7,14}$/.test(contatos.whatsapp), 'WhatsApp precisa de DDI e número, somente dígitos');
  for (const rede of contatos.redes) {
    assert(texto(rede.nome), 'Informe o nome da rede social');
    https(rede.url, 'Rede social');
  }

  assert(Object.keys(categorias).length && Object.entries(categorias).every(([chave, nome]) => id(chave) && texto(nome)), 'Categorias inválidas');
  for (const [chave, detalhes] of Object.entries(cores)) assert(id(chave) && Array.isArray(detalhes) && texto(detalhes[0]) && hex(detalhes[1]), 'Cor de variante inválida: ' + chave);
  const imagens = new Set([loja.favicon, loja.logo, seo.imagem].filter(Boolean));
  for (const colecao of colecoes) {
    assert(Object.hasOwn(categorias, colecao.categoria) && texto(colecao.nome) && imagem(colecao.imagem), 'Coleção inválida');
    imagens.add(colecao.imagem);
  }
  for (const campanha of campanhas) {
    assert(['', 'ofertas', 'lancamentos'].includes(campanha.filtro) && imagem(campanha.imagem), 'Campanha inválida');
    for (const campo of ['linha','titulo','texto','alt','acao','legenda']) assert(texto(campanha[campo]), 'Campanha precisa de ' + campo);
    imagens.add(campanha.imagem);
    if (campanha.imagemCompacta !== undefined) {
      assert(imagem(campanha.imagemCompacta), 'Imagem compacta da campanha inválida');
      imagens.add(campanha.imagemCompacta);
    }
  }
  if (recursos.medidas) {
    assert(texto(medidas.titulo) && texto(medidas.descricao) && medidas.colunas.length && medidas.colunas.every(texto), 'Guia de medidas inválido');
    assert(medidas.linhas.length && medidas.linhas.every(linha => linha.length === medidas.colunas.length && linha.every(texto)), 'Linhas do guia de medidas inválidas');
  }
  assert(Array.isArray(produtos) && produtos.length, 'Cadastre ao menos um produto');
  const ids = new Set();
  const codigos = new Set();
  for (const produto of produtos) {
    assert(id(produto.id) && !ids.has(produto.id), 'ID inválido ou duplicado: ' + produto.id);
    ids.add(produto.id);
    assert(texto(produto.codigo) && !codigos.has(produto.codigo), 'Código inválido ou duplicado: ' + produto.codigo);
    codigos.add(produto.codigo);
    assert(Object.hasOwn(categorias, produto.categoria) && texto(produto.nome) && texto(produto.descricao), 'Cadastro incompleto: ' + produto.id);
    assert(Number.isSafeInteger(produto.varejo) && inteiro(produto.varejo), 'Preço de varejo inválido: ' + produto.id);
    if (recursos.atacado) assert(inteiro(produto.atacado), 'Preço de atacado inválido: ' + produto.id);
    if (produto.anterior !== undefined) assert(inteiro(produto.anterior) && produto.anterior > produto.varejo, 'Preço anterior inválido: ' + produto.id);
    assert(produto.tamanhos.length && produto.tamanhos.every(texto) && new Set(produto.tamanhos).size === produto.tamanhos.length, 'Opções inválidas: ' + produto.id);
    const variantes = new Set(produto.variantes.map(item => item.cor));
    assert(variantes.size && variantes.size === produto.variantes.length, 'Variantes inválidas: ' + produto.id);
    for (const item of [...produto.variantes, ...produto.extras || []]) {
      assert(variantes.has(item.cor) && Object.hasOwn(cores, item.cor) && imagem(item.arquivo), 'Foto/variante inválida: ' + produto.id);
      imagens.add(item.arquivo);
      if (item.miniatura !== undefined) {
        assert(imagem(item.miniatura), 'Miniatura inválida: ' + produto.id);
        imagens.add(item.miniatura);
      }
    }
  }
  return imagens;
}

function gerarHtml(modelo, dados, pagina) {
  const { loja, seo, textos, recursos, colecoes, campanhas } = dados;
  const inicio = pagina === 'index.html';
  const titulo = inicio ? seo.titulo : 'Produto | ' + loja.nome;
  const meta = (tipo, chave, valor) => `<meta ${tipo}="${chave}" content="${escapar(valor)}">`;
  const imagemSocial = seo.imagem && (seo.url ? new URL(seo.imagem, seo.url).href : seo.imagem);
  const campanha = inicio && recursos.campanhas && campanhas[0];
  const preload = (caminho, media = '') =>
    `<link rel="preload" as="image" href="${escapar(caminho)}"${media ? ` media="${media}"` : ''} fetchpriority="high">`;
  const metadados = [
    '<title>' + escapar(titulo) + '</title>',
    meta('name', 'description', seo.descricao),
    meta('property', 'og:title', inicio ? seo.tituloSocial : titulo),
    meta('property', 'og:description', seo.descricaoSocial),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:locale', seo.locale),
    inicio && seo.url && meta('property', 'og:url', seo.url),
    inicio && seo.url && `<link rel="canonical" href="${escapar(seo.url)}">`,
    imagemSocial && meta('property', 'og:image', imagemSocial),
    seo.imagem && meta('property', 'og:image:alt', seo.altImagem),
    seo.dimensoesImagem && meta('property', 'og:image:width', seo.dimensoesImagem[0]),
    seo.dimensoesImagem && meta('property', 'og:image:height', seo.dimensoesImagem[1]),
    meta('name', 'twitter:card', imagemSocial ? 'summary_large_image' : 'summary'),
    meta('name', 'twitter:title', inicio ? seo.tituloSocial : titulo),
    meta('name', 'twitter:description', seo.descricaoSocial),
    imagemSocial && meta('name', 'twitter:image', imagemSocial),
    imagemSocial && meta('name', 'twitter:image:alt', seo.altImagem),
    campanha && preload(campanha.imagem, campanha.imagemCompacta ? '(width > 560px)' : ''),
    campanha?.imagemCompacta && preload(campanha.imagemCompacta, '(max-width: 560px)'),
    meta('name', 'theme-color', dados.tema.surface),
  ].filter(Boolean).join('\n  ');
  const ocultar = ativo => ativo ? '' : 'hidden ';
  const valores = { ...loja, ...textos, metadados,
    rotuloEntrega: loja.perfil === 'demo' ? 'Consulte as condições fictícias' : 'Consulte as condições da loja',
    ocultarCampanhas: ocultar(recursos.campanhas && campanhas.length),
    ocultarColecoes: ocultar(recursos.colecoes && colecoes.length),
    ocultarAtacado: ocultar(recursos.atacado),
    ocultarSelecoes: ocultar(recursos.ofertas || recursos.lancamentos),
    ocultarOfertas: ocultar(recursos.ofertas),
    ocultarLancamentos: ocultar(recursos.lancamentos),
  };
  return modelo.replace(/\{\{(\w+)\}\}( ?)/g, (_, chave, espaco) => {
    assert(Object.hasOwn(valores, chave), 'Marcador desconhecido: ' + chave);
    if (chave === 'metadados' || chave.startsWith('ocultar')) return valores[chave];
    return escapar(valores[chave]) + espaco;
  });
}

async function gerar(config, destino, modo) {
  const dados = JSON.parse(await read(config));
  const imagens = validar(dados);
  const fontesImagens = new Map();
  for (const imagem of imagens) {
    const local = resolve(dirname(config), imagem);
    const origem = await stat(local).then(info => info.isFile() ? local : null).catch(() => null) ?? doProjeto(imagem);
    assert((await stat(origem).catch(() => null))?.isFile(), 'Imagem ausente: ' + imagem);
    fontesImagens.set(imagem, origem);
  }
  const paginas = ['index.html', 'produto.html'];
  const gerados = new Map();
  for (const pagina of paginas) gerados.set(pagina, gerarHtml(await read(doProjeto('_modelo/' + pagina)), dados, pagina));
  gerados.set('assets/dados-loja.js', '// Gerado por _scripts/gerar.mjs. Edite a configuração JSON.\nexport const dados = ' +
    JSON.stringify(dados, null, 2) + ';\n');
  const variaveis = [...temaCores.map(campo => [campo, dados.tema[campo]]),
    ['heading-font', dados.tema.headingFont], ['body-font', dados.tema.bodyFont]];
  gerados.set('assets/tema.css', '/* Gerado por _scripts/gerar.mjs. Edite a configuração JSON. */\n:root {\n' +
    variaveis.map(([campo, valor]) => `  --${campo}: ${valor};`).join('\n') + '\n}\n');

  if (modo === '--check') {
    for (const [arquivo, conteudo] of gerados) assert.equal(await read(join(destino, arquivo)), conteudo, 'Regenere ' + arquivo);
    return;
  }
  if (modo === 'dist') {
    await mkdir(destino, { recursive: true });
    assert(!(await readdir(destino)).length, 'O diretório de saída precisa estar vazio');
    for (const arquivo of await readdir(doProjeto('assets'))) {
      if (!/\.(?:js|css)$/.test(arquivo) || gerados.has('assets/' + arquivo)) continue;
      fontesImagens.set('assets/' + arquivo, doProjeto('assets/' + arquivo));
    }
    for (const [arquivo, origem] of fontesImagens) {
      await mkdir(dirname(join(destino, arquivo)), { recursive: true });
      await copyFile(origem, join(destino, arquivo));
    }
  }
  for (const [arquivo, conteudo] of gerados) {
    await mkdir(dirname(join(destino, arquivo)), { recursive: true });
    await writeFile(join(destino, arquivo), conteudo);
  }
}

const [primeiro, segundo, ...extras] = process.argv.slice(2);
try {
  if (!segundo && ['--luna', '--check'].includes(primeiro)) {
    await gerar(doProjeto('_lojas/luna.json'), raiz, primeiro);
  } else {
    assert(primeiro && segundo && !extras.length, 'Uso: node _scripts/gerar.mjs <config.json> <diretório vazio> | --luna | --check');
    await gerar(resolve(primeiro), resolve(segundo), 'dist');
  }
  console.log('Configuração e saída estática verificadas.');
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
