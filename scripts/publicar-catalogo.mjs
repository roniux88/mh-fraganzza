// =============================================================================
// PUBLICAR CATÁLOGO
// Lee el Excel maestro (datos/perfumes.xlsx, PRIVADO: no se sube a la página) y
// genera public/catalogo/perfumes.json solo con la hoja "Activos" y las columnas
// públicas. Así las demás hojas (Pendientes, Comparación, notas…) nunca se publican.
// Las fotos de la columna "imagen" solo se publican si el archivo ya existe en public/;
// mientras tanto el sitio muestra el frasco ilustrado.
//
// Se ejecuta solo con `npm start` y `npm run build`, o a mano con `npm run catalogo`.
// =============================================================================
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import readXlsxFile from 'read-excel-file/node';

const SOURCE = 'datos/perfumes.xlsx';
const SHEETS = ['Activos', 'Perfumes']; // se usa la primera que exista
const TARGET = 'public/catalogo/perfumes.json';

// Columnas que se publican (comparadas sin tildes ni mayúsculas). Cualquier otra se descarta.
const PUBLIC_COLUMNS = ['id', 'perfume', 'marca', 'categoria', 'descripcion', 'precio', 'familia', 'imagen', 'top'];

const normalize = (value) =>
  String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// En el hosting (Vercel, etc.) el Excel no existe porque datos/ no se sube a GitHub:
// en ese caso se usa el perfumes.json que ya está en el repositorio.
if (!existsSync(SOURCE)) {
  if (!existsSync(TARGET)) throw new Error(`No existe ${SOURCE} ni ${TARGET}`);
  console.log(`ℹ No se encontró ${SOURCE}: se usa el catálogo ya publicado (${TARGET}).`);
  process.exit(0);
}

const sheets = await readXlsxFile(SOURCE);
const sheet = SHEETS.map((name) => sheets.find((s) => s.sheet === name)).find(Boolean);
if (!sheet) throw new Error(`No existe la hoja "${SHEETS[0]}" en ${SOURCE}`);

const [header, ...rows] = sheet.data;
const keep = header.map((h, i) => (PUBLIC_COLUMNS.includes(normalize(h)) ? i : -1)).filter((i) => i >= 0);
const pick = (row) => keep.map((i) => row[i] ?? null);
const data = rows.filter((row) => row.some((v) => v !== null && v !== '')).map(pick);

// Rutas de foto que todavía no tienen archivo: se omiten para no pedir imágenes inexistentes
const img = keep.findIndex((i) => normalize(header[i]) === 'imagen');
let photos = 0;
if (img >= 0)
  for (const row of data) {
    const path = String(row[img] ?? '').trim().replace(/^\/+/, '');
    if (path && existsSync(`public/${path}`)) photos++;
    else row[img] = null;
  }

await mkdir('public/catalogo', { recursive: true });
await writeFile(TARGET, JSON.stringify({ rows: [pick(header), ...data] }));
console.log(`✔ Catálogo publicado: ${data.length} perfumes, ${photos} con foto → ${TARGET} (hoja "${sheet.sheet}"; columnas: ${keep.map((i) => header[i]).join(', ')})`);
