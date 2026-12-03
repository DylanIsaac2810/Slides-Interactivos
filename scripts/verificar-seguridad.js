/* Revisiones estáticas de seguridad. Uso: node scripts/verificar-seguridad.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
let fallos = 0;
const falla = m => { console.error('✗ ' + m); fallos++; };
const ok = m => console.log('✓ ' + m);

const jsFiles = fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)
    .concat(['preview/preview-loader.js']);
jsFiles.forEach(f => {
    const src = read(f);
    try { new vm.Script(src, { filename: f }); } catch (e) { falla(f + ': error de sintaxis · ' + e.message); }
    if (/\beval\s*\(|new\s+Function\s*\(/.test(src)) falla(f + ': usa eval() o new Function()');
    if (/javascript:/i.test(src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''))) falla(f + ': contiene "javascript:"');
    if (/window\.open\s*\(|action\s*===\s*'link'|<a\s+href/.test(src.split('\n').filter(l => !l.includes('legacyLinks')).join('\n'))) falla(f + ': contiene redirección a URL (window.open, acción de enlace o <a href>)');
    if (f !== 'preview/preview-loader.js' && /document\.write\s*\(/.test(src)) falla(f + ': usa document.write()');
});
if (!fallos) ok('Scripts: sintaxis correcta y sin eval/new Function/javascript:/document.write');

const html = read('editor.html');
if (/\son[a-z]+\s*=/i.test(html)) falla('editor.html: tiene manejadores de eventos en línea (onclick=…)');
else ok('editor.html sin manejadores en línea');
if (!/id="pvFrame"[^>]*sandbox="/.test(html)) falla('editor.html: el iframe de vista previa no tiene sandbox');
else ok('Vista previa con sandbox');
if (/sandbox="[^"]*allow-(same-origin|popups)/.test(html)) falla('editor.html: el sandbox de la vista previa incluye allow-same-origin o allow-popups');

['.htaccess', 'preview/.htaccess', 'preview/preview.html', 'preview/preview-loader.js', 'servidor/interactivos.htaccess',
 'servidor/nginx-editor.conf', '.well-known/security.txt', 'robots.txt', '.gitignore', 'SECURITY.md']
    .forEach(f => { if (!fs.existsSync(path.join(root, f))) falla('Falta el archivo ' + f); });

const sec = read('js/01-utilidades-geometria.js');
['cleanId', 'sniffType', 'okImageData'].forEach(n => { if (!new RegExp('function ' + n).test(sec)) falla('Falta ' + n + '() en 01'); });
if (!/isEvalSupported:\s*false/.test(read('js/06-editor-base.js'))) falla('pdf.js: falta isEvalSupported:false');
if (/PLACEHOLDER|TU-DOMINIO|TU-MOODLE/.test(read('.htaccess'))) falla('.htaccess: quedan marcadores por completar');
if (/TU-DOMINIO|TU-MOODLE/.test(read('.well-known/security.txt')) || /TU-MOODLE/.test(read('servidor/interactivos.htaccess')))
    console.warn('! Recuerda completar TU-DOMINIO / TU-MOODLE en security.txt y servidor/* antes de publicar.');

['pdf.min.mjs', 'pdf.worker.min.mjs'].forEach(n => { if (!fs.existsSync(path.join(root, 'vendor/pdfjs', n))) console.warn('! Falta vendor/pdfjs/' + n + ' (necesario para importar PDF; ver vendor/pdfjs/LEEME.txt)'); });

console.log(fallos ? '\n' + fallos + ' problema(s).' : '\nSin problemas.');
process.exit(fallos ? 1 : 0);
