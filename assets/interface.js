import { iniciarCatalogo } from './catalogo.js';
import { iniciarDetalhe } from './detalhe.js';
import { iniciarEstrutura } from './estrutura.js';
import { iniciarSacola } from './sacola.js';

iniciarEstrutura();
iniciarSacola();
if (document.getElementById('produtos')) iniciarCatalogo();
if (document.getElementById('detalhe')) iniciarDetalhe();
