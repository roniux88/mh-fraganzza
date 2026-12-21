import { Injectable, computed, signal } from '@angular/core';
import { FamilyId, Gender, Perfume } from './perfume.models';
import { parsePerfumeRows } from './excel/perfume-excel';
import { FAMILIES } from './data/families.data';
import { GENDERS, STORE } from './data/store.data';

// Catálogo publicado. Lo genera `npm run catalogo` a partir de datos/perfumes.xlsx
// (el Excel maestro es privado; aquí solo llegan las columnas públicas).
const CATALOG_URL = 'catalogo/perfumes.json';

// Texto sin tildes y en minúsculas, para que la búsqueda encuentre "acqua di gio" = "ACQUA DI GIÒ"
const plain = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Punto único de acceso a los datos y al estado del catálogo (filtros, página, perfume abierto)
// providedIn: 'root' = una sola instancia para toda la app (como AddSingleton en .NET)
@Injectable({ providedIn: 'root' })
export class CatalogService {
  // Perfumes por página
  readonly pageSize = 12;

  readonly store = STORE;
  readonly genders = GENDERS;
  // Todos los perfumes (vacío hasta que termina de cargar el catálogo)
  private readonly _perfumes = signal<Perfume[]>([]);
  readonly allPerfumes = this._perfumes.asReadonly();
  private readonly _status = signal<'loading' | 'ready' | 'error'>('loading');
  readonly status = this._status.asReadonly();

  // Top de la temporada: perfumes con número en la columna "top", ordenados (máximo 5)
  readonly topSeason = computed(() =>
    this._perfumes()
      .filter((p) => p.top)
      .sort((a, b) => a.top! - b.top!)
      .slice(0, 5),
  );

  // ===== ESTADO (signals privados, solo este servicio los cambia) =====
  private readonly _gender = signal<Gender>('hombre');
  private readonly _family = signal<FamilyId | null>(null); // null = todas las familias
  private readonly _query = signal(''); // texto del buscador
  private readonly _page = signal(1);
  private readonly _selected = signal<Perfume | null>(null); // perfume abierto en la vista rápida
  private readonly _brokenPhotos = signal<ReadonlySet<string>>(new Set()); // fotos que no se pudieron cargar

  readonly gender = this._gender.asReadonly();
  readonly family = this._family.asReadonly();
  readonly query = this._query.asReadonly();
  readonly page = this._page.asReadonly();
  readonly selected = this._selected.asReadonly();

  // ===== DATOS CALCULADOS (se recalculan solos cuando cambia el estado) =====
  readonly genderInfo = computed(() => GENDERS[this._gender()]);

  // Perfumes de la colección elegida; si hay búsqueda, se busca en TODAS las colecciones
  private readonly base = computed(() => {
    const words = plain(this._query()).split(/\s+/).filter(Boolean);
    if (!words.length) return this._perfumes().filter((p) => p.gender === this._gender());
    return this._perfumes().filter((p) => {
      const text = plain(`${p.brand} ${p.name}`);
      return words.every((w) => text.includes(w));
    });
  });

  // Familias que tienen algún perfume en la lista actual, con su cantidad
  readonly families = computed(() =>
    FAMILIES.map((f) => ({ ...f, count: this.base().filter((p) => p.family === f.id).length })).filter(
      (f) => f.count > 0,
    ),
  );

  readonly activeFamily = computed(() => FAMILIES.find((f) => f.id === this._family()) ?? null);

  readonly filtered = computed(() => {
    const family = this._family();
    return family ? this.base().filter((p) => p.family === family) : this.base();
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  // Perfumes de la página actual
  readonly paged = computed(() => {
    const start = (this._page() - 1) * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  // Texto "1–3 de 5"
  readonly range = computed(() => {
    const total = this.filtered().length;
    if (!total) return '0';
    const from = (this._page() - 1) * this.pageSize + 1;
    const to = Math.min(from + this.pageSize - 1, total);
    return `${from}–${to} de ${total}`;
  });

  private readonly priceFormat = new Intl.NumberFormat(STORE.locale, {
    style: 'currency',
    currency: STORE.currency,
    maximumFractionDigits: 0,
  });

  constructor() {
    this.load();
  }

  // ===== CARGA DEL CATÁLOGO =====
  private async load(): Promise<void> {
    try {
      // no-cache: el navegador pregunta siempre si hay un catálogo más nuevo
      const response = await fetch(CATALOG_URL, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`No se encontró ${CATALOG_URL} (${response.status}). ¿Ejecutaste npm run catalogo?`);
      const { rows } = (await response.json()) as { rows: unknown[][] };
      const { perfumes, errors } = parsePerfumeRows(rows);
      if (errors.length) console.warn('[Catálogo] Filas del Excel que se saltaron:\n' + errors.join('\n'));
      this._perfumes.set(perfumes);
      this._status.set('ready');
    } catch (error) {
      console.error('[Catálogo] No se pudo cargar el catálogo.', error);
      this._status.set('error');
    }
  }

  // ===== ACCIONES =====
  // Cambiar de colección borra la búsqueda (la búsqueda abarca todas las colecciones)
  setGender(gender: Gender): void {
    this._gender.set(gender);
    this._query.set('');
    this._family.set(null);
    this._page.set(1);
  }

  setFamily(family: FamilyId | null): void {
    this._family.set(family);
    this._page.set(1);
  }

  // Buscar por nombre o marca (vuelve a la página 1 y quita el filtro de familia)
  search(text: string): void {
    this._query.set(text);
    this._family.set(null);
    this._page.set(1);
  }

  goToPage(page: number): void {
    this._page.set(Math.min(Math.max(1, page), this.totalPages()));
  }

  open(perfume: Perfume): void {
    this._selected.set(perfume);
  }

  close(): void {
    this._selected.set(null);
  }

  // ===== FOTOS =====
  // Ruta de la foto, o null si no tiene o si no se encontró el archivo (entonces se dibuja el frasco)
  photo(perfume: Perfume): string | null {
    return perfume.image && !this._brokenPhotos().has(perfume.id) ? perfume.image : null;
  }

  photoFailed(perfume: Perfume): void {
    console.warn(`[Catálogo] No se encontró la foto "${perfume.image}" del perfume ${perfume.id}`);
    this._brokenPhotos.update((set) => new Set(set).add(perfume.id));
  }

  // ===== AYUDANTES =====
  price(value: number): string {
    return this.priceFormat.format(value);
  }

  // Texto corto de la etiqueta del frasco dibujado: se toma del nombre (EDT, EDP…) o "MH"
  tag(perfume: Perfume): string {
    const name = plain(perfume.name);
    if (/\bedt\b|toilette/.test(name)) return 'EDT';
    if (/\bedp\b|eau de parfum/.test(name)) return 'EDP';
    if (/\bedc\b|cologne/.test(name)) return 'EDC';
    if (/extrait|\bparfum\b/.test(name)) return 'PARFUM';
    return 'MH';
  }

  familyName(id: FamilyId): string {
    return FAMILIES.find((f) => f.id === id)?.name ?? id;
  }

  whatsappLink(perfume?: Perfume): string {
    const text = perfume
      ? `Hola, me interesa el perfume ${perfume.name} de ${perfume.brand} (código ${perfume.id}). ¿Está disponible?`
      : 'Hola, quisiera información sobre sus perfumes.';
    return `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
  }

  mailLink(perfume?: Perfume): string {
    const subject = perfume ? `Consulta: ${perfume.brand} ${perfume.name}` : 'Consulta de perfumes';
    return `mailto:${STORE.email}?subject=${encodeURIComponent(subject)}`;
  }

  // Lleva al catálogo con la colección elegida (botones del hero y del menú)
  showCollection(gender: Gender): void {
    this.setGender(gender);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }
}
