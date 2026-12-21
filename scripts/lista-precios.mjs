// BORRADOR (tarea pendiente, ver TAREAS-PENDIENTES.md): genera documentos/lista-de-precios-mh-fraganzza.pdf
// desde public/catalogo/perfumes.json. Requiere instalar puppeteer-core (aún no es dependencia del proyecto)
// y Google Chrome. Uso: node scripts/lista-precios.mjs <raíz del proyecto> <salida.pdf> <salida.html>

// Genera la lista de precios en PDF a partir del catálogo público (sin costos).
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const [ROOT, OUT_PDF, OUT_HTML] = process.argv.slice(2);
const { rows } = JSON.parse(fs.readFileSync(`${ROOT}/public/catalogo/perfumes.json`, 'utf8'));
const [head, ...data] = rows;
const col = Object.fromEntries(head.map((h, i) => [h, i]));
const items = data.map((r) => ({ id: r[col.id], name: r[col.perfume], brand: r[col.marca], cat: r[col['categoría']], price: Number(r[col.precio]) }));

const logo = 'data:image/png;base64,' + fs.readFileSync(`${ROOT}/public/logos/logo-mh-monograma.png`).toString('base64');
const money = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nb = (s) => esc(s).replace(/(\d) (ml|piezas)\b/g, '$1&nbsp;$2');
const coll = new Intl.Collator('es', { sensitivity: 'base', numeric: true });

const SECTIONS = [
  ['Hombre', 'Para él'],
  ['Mujer', 'Para ella'],
  ['Unisex', 'Unisex · para todos'],
];
const today = new Date();
const month = today.toLocaleDateString('es-CR', { month: 'long', year: 'numeric' });

let body = '';
for (const [cat, title] of SECTIONS) {
  const list = items.filter((p) => p.cat === cat);
  const brands = new Map();
  for (const p of list) (brands.get(p.brand) ?? brands.set(p.brand, []).get(p.brand)).push(p);
  const groups = [...brands.entries()].sort((a, b) => coll.compare(a[0], b[0]));
  body += `<section class="cat"><h2><span>${title}</span><small>${list.length} fragancias</small></h2><div class="cols">`;
  for (const [brand, ps] of groups) {
    ps.sort((a, b) => coll.compare(a.name, b.name));
    body += `<div class="brand"><h3>${esc(brand)}</h3>`;
    for (const p of ps)
      body += `<div class="row"><span class="name">${nb(p.name)}</span><span class="dots"></span><span class="code">${p.id}</span><span class="price">${money.format(p.price).replace(/\s/g, '&nbsp;')}</span></div>`;
    body += `</div>`;
  }
  body += `</div></section>`;
}

const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Lista de precios · MH Fraganzza</title>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<style>
  @page { size: Letter; margin: 14mm 12mm 16mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Jost, sans-serif; font-weight: 400; color: #2a241b; font-size: 8.6pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .hero { background: #070605; color: #e9dfc9; border-radius: 10px; padding: 16px 22px; display: flex; align-items: center; justify-content: space-between; gap: 18px; position: relative; overflow: hidden; }
  .hero::after { content: ''; position: absolute; inset: auto 0 0 0; height: 3px; background: linear-gradient(90deg, #9a6b1f, #f3d98a, #d4a646, #9a6b1f); }
  .brandmark { display: flex; align-items: center; gap: 14px; }
  .brandmark img { height: 62px; }
  .wm { border-left: 1px solid rgba(212,166,70,.45); padding-left: 14px; }
  .wm b { display: block; font-family: Cinzel, serif; font-weight: 500; font-size: 22pt; letter-spacing: .12em; line-height: 1;
          background: linear-gradient(180deg, #f3d98a, #d4a646 55%, #9a6b1f); -webkit-background-clip: text; color: transparent; }
  .wm span { display: block; font-family: Cinzel, serif; font-size: 7pt; letter-spacing: .5em; color: #d4a646; margin-top: 5px; }
  .contact { text-align: right; font-size: 8.4pt; line-height: 1.65; color: #e9dfc9; font-weight: 300; }
  .contact strong { color: #f3d98a; font-weight: 500; }
  .contact .lbl { color: #d4a646; font-size: 6.8pt; letter-spacing: .18em; text-transform: uppercase; margin-right: 6px; }
  .intro { display: flex; justify-content: space-between; align-items: baseline; margin: 14px 2px 4px; }
  .intro h1 { font-family: 'Cormorant Garamond', serif; font-style: italic; font-weight: 500; font-size: 20pt; margin: 0; color: #2a241b; }
  .intro p { margin: 0; color: #7a6a4f; font-size: 8pt; text-align: right; }
  .note { margin: 2px 2px 10px; padding: 6px 10px; background: #f8f1df; border-left: 3px solid #d4a646; font-size: 7.8pt; color: #5c4d33; }
  .cat { break-before: page; }
  .cat:first-of-type { break-before: auto; }
  h2 { font-family: Cinzel, serif; font-weight: 500; font-size: 13pt; letter-spacing: .14em; color: #2a241b; margin: 6px 0 8px; padding-bottom: 5px;
       border-bottom: 1px solid #d4a646; display: flex; justify-content: space-between; align-items: baseline; text-transform: uppercase; }
  h2 small { font-family: Jost, sans-serif; font-size: 7.5pt; letter-spacing: .08em; color: #9a7a3f; font-weight: 400; text-transform: none; }
  .cols { column-count: 2; column-gap: 9mm; column-rule: 1px solid #efe5cf; }
  .brand { break-inside: avoid-column; margin-bottom: 7px; }
  .brand h3 { font-family: Cinzel, serif; font-weight: 600; font-size: 7.6pt; letter-spacing: .16em; color: #9a6b1f; text-transform: uppercase; margin: 0 0 2px; break-after: avoid; }
  .row { display: flex; align-items: baseline; gap: 5px; padding: 1.4px 0; break-inside: avoid; }
  .name { flex: 0 1 auto; }
  .dots { flex: 1 1 8px; border-bottom: 1px dotted #cbb88f; transform: translateY(-2.5px); min-width: 8px; }
  .code { color: #a89878; font-size: 6.8pt; font-variant-numeric: tabular-nums; }
  .price { font-weight: 500; font-variant-numeric: tabular-nums; min-width: 50px; text-align: right; }
</style></head><body>
<header class="hero">
  <div class="brandmark"><img src="${logo}" alt="MH"><div class="wm"><b>FRAGANZZA</b><span>PERFUMERÍA</span></div></div>
  <div class="contact">
    <div><span class="lbl">WhatsApp</span><strong>+506 8860 3939</strong></div>
    <div><span class="lbl">Correo</span>dihema06@gmail.com</div>
    <div><span class="lbl">Ubicación</span>Tienda virtual · Heredia, Costa Rica</div>
    <div><span class="lbl">Envíos</span>A todo el país por Correos de Costa Rica</div>
  </div>
</header>
<div class="intro"><h1>Lista de precios</h1><p>Precios en colones · vigentes a ${month}<br>${items.length} fragancias</p></div>
<div class="note">Todos nuestros perfumes están sujetos a disponibilidad. Entrega de 1 a 2 días hábiles dentro de la GAM; fuera de la GAM el plazo puede ser mayor. Nuestros precios se actualizan periódicamente y pueden variar según la temporada. Para consultar o pedir, escríbanos por WhatsApp indicando el código del perfume.</div>
${body}
</body></html>`;

fs.writeFileSync(OUT_HTML, html);
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.goto('file:///' + OUT_HTML.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: OUT_PDF, format: 'Letter', printBackground: true, displayHeaderFooter: true,
  headerTemplate: '<span></span>',
  footerTemplate: `<div style="width:100%;font-family:Arial,sans-serif;font-size:7px;color:#9a7a3f;padding:0 12mm;display:flex;justify-content:space-between">
    <span>MH FRAGANZZA · WhatsApp +506 8860 3939 · dihema06@gmail.com</span>
    <span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
  margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' },
});
await browser.close();
console.log('PDF:', OUT_PDF);
