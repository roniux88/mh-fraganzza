import { BottleArt, BottleShape, FamilyId, Gender, Perfume } from '../perfume.models';
import { FAMILIES } from '../data/families.data';

// ============================================================================
// LECTOR DEL EXCEL DE PERFUMES
// Convierte las filas de la hoja "Perfumes" (datos/perfumes.xlsx) en objetos Perfume.
// Hoy la página recibe esas filas ya filtradas en public/catalogo/perfumes.json
// (lo genera scripts/publicar-catalogo.mjs) y llama a parsePerfumeRows().
// El día que exista el rol Administrador, el botón "Subir Excel" solo tendrá
// que llamar a readPerfumeExcel(archivo) con el File que elija el usuario.
// ============================================================================

// Columnas que reconoce (sin importar mayúsculas, tildes ni espacios).
// Las 6 primeras son obligatorias; las demás son opcionales.
const COLUMNS = {
  id: ['id', 'codigo'],
  name: ['perfume', 'nombre'],
  brand: ['marca'],
  gender: ['categoria', 'genero', 'coleccion'],
  description: ['descripcion'],
  price: ['precio'],
  // Opcionales
  family: ['familia', 'familia olfativa'],
  image: ['imagen', 'foto'],
  top: ['top', 'top temporada', 'destacado'],
} as const;

type Column = keyof typeof COLUMNS;
const REQUIRED: Column[] = ['id', 'name', 'brand', 'gender', 'description', 'price'];

export interface ExcelResult {
  perfumes: Perfume[];
  errors: string[]; // filas que no se pudieron leer, con el motivo
}

/** Lee un .xlsx (File, Blob o ArrayBuffer) y devuelve los perfumes válidos. */
export async function readPerfumeExcel(input: Blob | ArrayBuffer): Promise<ExcelResult> {
  // La librería se carga solo cuando se usa (no pesa en la carga normal de la página)
  const { readSheet } = await import('read-excel-file/browser');
  // La hoja se llama "Activos" (antes "Perfumes")
  const rows = await readSheet(input, 'Activos').catch(() => readSheet(input, 'Perfumes'));
  return parsePerfumeRows(rows as unknown[][]);
}

export function parsePerfumeRows(rows: unknown[][]): ExcelResult {
  const errors: string[] = [];
  if (rows.length === 0) return { perfumes: [], errors: ['El Excel está vacío.'] };

  // 1. Ubicar cada columna por su título (fila 1)
  const headers = rows[0].map((h) => normalize(String(h ?? '')));
  const index = {} as Record<Column, number>;
  for (const key of Object.keys(COLUMNS) as Column[]) {
    index[key] = headers.findIndex((h) => (COLUMNS[key] as readonly string[]).includes(h));
  }
  const missing = REQUIRED.filter((c) => index[c] < 0);
  if (missing.length) {
    return { perfumes: [], errors: [`Faltan columnas obligatorias: ${missing.map((c) => COLUMNS[c][0]).join(', ')}.`] };
  }

  // 2. Convertir cada fila
  const perfumes: Perfume[] = [];
  const seen = new Set<string>();
  rows.slice(1).forEach((row, i) => {
    const line = i + 2; // número de fila tal como se ve en Excel
    const cell = (c: Column) => (index[c] >= 0 ? text(row[index[c]]) : '');
    if (row.every((v) => text(v) === '')) return; // fila en blanco

    const id = slug(cell('id'));
    const name = cell('name');
    const brand = cell('brand');
    const gender = parseGender(cell('gender'));
    const price = parseNumber(cell('price'));

    const problems = [
      !id && 'sin id',
      !name && 'sin nombre de perfume',
      !brand && 'sin marca',
      !gender && `categoría "${cell('gender')}" no válida (usa Hombre, Mujer o Unisex)`,
      price === null && `precio "${cell('price')}" no válido`,
      id && seen.has(id) && `id "${id}" repetido`,
    ].filter(Boolean);
    if (problems.length) {
      errors.push(`Fila ${line}: ${problems.join(', ')}.`);
      return;
    }
    seen.add(id);

    const family = parseFamily(cell('family'));
    const top = parseNumber(cell('top'));
    perfumes.push({
      id,
      gender: gender!,
      brand,
      name,
      description: cell('description'),
      price: price!,
      family,
      top: top && top > 0 ? top : undefined,
      image: cell('image') || undefined,
      art: artFor(id, family),
    });
  });

  return { perfumes, errors };
}

// ===== Ayudantes =====

// "Categoría" → minúsculas y sin tildes, para comparar sin errores de escritura
function normalize(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[_\s]+/g, ' ').trim();
}

function text(value: unknown): string {
  return value === null || value === undefined ? '' : String(value).trim();
}

function slug(value: string): string {
  return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parseGender(value: string): Gender | null {
  const v = normalize(value);
  if (['hombre', 'el', 'masculino', 'caballero'].includes(v)) return 'hombre';
  if (['mujer', 'ella', 'femenino', 'dama'].includes(v)) return 'mujer';
  if (['unisex', 'ambos', 'todos', 'mixto'].includes(v)) return 'unisex';
  return null;
}

// Si la familia no se reconoce se usa "aromatico", y el perfume igual aparece
function parseFamily(value: string): FamilyId {
  const v = normalize(value);
  return FAMILIES.find((f) => f.id === v || normalize(f.name) === v)?.id ?? 'aromatico';
}

// Acepta 125, "125", "₡45 000", "45.000", "45,000"
function parseNumber(value: string): number | null {
  if (!value) return null;
  const digits = value.replace(/[^\d.,]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
  const n = Number(digits);
  return digits && Number.isFinite(n) ? n : null;
}

// Frasco ilustrado mientras no haya foto: color según la familia, forma según el id
const FAMILY_COLORS: Record<FamilyId, [string, string, string]> = {
  amaderado: ['#8a5f36', '#2b1a0d', '#17110b'],
  floral: ['#f8dde0', '#d4919c', '#efe4d6'],
  oriental: ['#f3d58c', '#a87a2a', '#d4a646'],
  citrico: ['#fbeeb0', '#e0b440', '#f2f0ea'],
  acuatico: ['#e3f1fa', '#7fb0d3', '#e7e5e1'],
  aromatico: ['#5b7fb5', '#0f1d33', '#1c1c1f'],
  gourmand: ['#f6cdbf', '#9c5a3c', '#d9c193'],
  chipre: ['#c9d3b0', '#5e6b3a', '#2a2a22'],
};
const SHAPES: BottleShape[] = ['tower', 'square', 'round', 'flask'];

function artFor(id: string, family: FamilyId): BottleArt {
  const [light, dark, cap] = FAMILY_COLORS[family];
  const hash = [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return { shape: SHAPES[hash % SHAPES.length], liquid: [light, dark], cap };
}
