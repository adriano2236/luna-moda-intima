import { iniciarCatalogo } from './catalogo.js';
import { iniciarEstrutura } from './estrutura.js';

iniciarEstrutura();
if (document.getElementById('produtos')) iniciarCatalogo();
