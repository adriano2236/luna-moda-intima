import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const ler = arquivo => readFile(arquivo, 'utf8');
const executar = (...args) => spawnSync(process.execPath, ['_scripts/gerar.mjs', ...args], { encoding: 'utf8' });
const gerar = (...args) => {
  const resultado = executar(...args);
  assert.equal(resultado.status, 0, resultado.stderr);
};

test('gera Luna e Vereda com a mesma lógica e somente os recursos de cada identidade', async () => {
  const tmp = await mkdtemp(join(tmpdir(), 'lojas-teste-'));
  try {
    gerar('--check');
    const luna = join(tmp, 'luna-moda-intima');
    const vereda = join(tmp, 'vereda');
    gerar('_lojas/luna.json', luna);
    gerar('_lojas/exemplo/vereda.json', vereda);
    for (const arquivo of ['index.html','produto.html','assets/tema.css','assets/dados-loja.js']) {
      assert.equal(await ler(join(luna, arquivo)), await ler(arquivo));
    }
    const inicioLuna = await ler(join(luna, 'index.html'));
    assert.match(inicioLuna, /rel="canonical" href="https:\/\/adriano2236.github.io\/luna-moda-intima\/"/);
    assert.match(inicioLuna, /property="og:image:width" content="1200"/);
    assert.match(inicioLuna, /name="twitter:image:alt"/);
    assert.match(inicioLuna, /rel="preload" as="image" href="assets\/capa-480.webp"/);
    assert.doesNotMatch(await ler(join(luna, 'produto.html')), /rel="canonical"/);
    assert.match(await ler(join(luna, 'assets/dados-loja.js')), /"perfil": "demo"/);
    assert.match(await ler(join(vereda, 'assets/dados-loja.js')), /"perfil": "comercial"/);
    assert.match(await ler(join(vereda, 'index.html')), /Vereda Botânica/);
    assert.match(await ler(join(vereda, 'assets/tema.css')), /#315e4b/);
    for (const arquivo of ['interface.js','estrutura.js','catalogo.js','detalhe.js','comercio.js','sacola.js']) {
      assert.equal(await ler(join(luna, 'assets', arquivo)), await ler(join(vereda, 'assets', arquivo)));
    }
    assert.ok(!(await readdir(join(luna, 'assets'))).some(nome => nome.startsWith('vereda')));
    assert.ok(!(await readdir(join(vereda, 'assets'))).includes('catalogo'));
    assert.deepEqual((await readdir(vereda)).sort(), ['assets', 'index.html', 'produto.html']);
    assert.match(executar('_lojas/luna.json', luna).stderr, /precisa estar vazio/);

    const dados = JSON.parse(await ler('_lojas/luna.json'));
    const arquivo = join(tmp, 'invalidos.json');
    const destino = join(tmp, 'invalidos');
    dados.produtos[0].codigo = dados.produtos[1].codigo;
    await writeFile(arquivo, JSON.stringify(dados));
    const invalido = executar(arquivo, destino);
    assert.equal(invalido.status, 1);
    assert.match(invalido.stderr, /Código inválido ou duplicado/);

    dados.produtos[0].codigo = 'TESTE';
    dados.seo.titulo = '<Loja> & "Cia"';
    dados.contatos.whatsapp = '5500000000000';
    await writeFile(arquivo, JSON.stringify(dados));
    await mkdir(destino);
    gerar(arquivo, destino);
    assert.match(await ler(join(destino, 'index.html')), /&lt;Loja&gt; &amp; &quot;Cia&quot;/);
    const { urlWhatsApp } = await import(join(destino, 'assets/config.js'));
    assert.equal(urlWhatsApp('mensagem de teste'), '');
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
