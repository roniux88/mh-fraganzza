import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { Gender } from '../core/perfume.models';
import { PerfumeCard } from '../shared/perfume-card';
import { Pagination } from '../shared/pagination';
import { Reveal } from '../shared/reveal';

// Catálogo: selector Hombre/Mujer/Unisex, buscador, filtros por familia olfativa, tarjetas y paginación.
// Toda la sección cambia de color según la colección (azul noche · rosa empolvado · negro y oro).
@Component({
  selector: 'app-catalog',
  imports: [PerfumeCard, Pagination, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="catalogo" class="theme relative isolate overflow-hidden" [attr.data-gender]="catalog.gender()">
      <!-- Palabra gigante de fondo -->
      <span class="giant" aria-hidden="true">{{ catalog.genderInfo().short }}</span>

      <div class="mx-auto max-w-[1240px] px-[max(5vw,16px)] py-[clamp(72px,9vw,128px)]">
        <!-- Encabezado y selector de colección -->
        <div appReveal class="flex flex-wrap items-end justify-between gap-8">
          <div class="max-w-xl">
            <p class="mb-3 text-[14px] text-(--c-accent)">Colección {{ catalog.genderInfo().label }}</p>
            <h2 class="text-[clamp(48px,6.5vw,84px)] text-(--c-ink)">
              @switch (catalog.gender()) {
                @case ('hombre') { <span class="swap">Para <em class="italic">él</em></span> }
                @case ('mujer') { <span class="swap">Para <em class="italic">ella</em></span> }
                @case ('unisex') { <span class="swap">Para <em class="italic">todos</em></span> }
              }
            </h2>
            <p class="mt-4 text-[17px] text-(--c-muted)">{{ catalog.genderInfo().tagline }}</p>
          </div>

          <div class="toggle" role="tablist" aria-label="Colección">
            <span class="pill" [style.translate]="genders.indexOf(catalog.gender()) * 100 + '%'"></span>
            @for (g of genders; track g) {
              <button type="button" role="tab" [attr.aria-selected]="catalog.gender() === g && !catalog.query()"
                [class.on]="catalog.gender() === g" [class.dim]="!!catalog.query()"
                (click)="select(g)">
                {{ catalog.genders[g].label }}
              </button>
            }
          </div>
        </div>

        <!-- Buscador (busca en todas las colecciones) -->
        <div appReveal="80" class="search mt-12">
          <svg viewBox="0 0 24 24" class="h-5 w-5 shrink-0 text-(--c-accent)" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input #box type="search" [value]="catalog.query()" (input)="catalog.search(box.value)"
            placeholder="Buscar por perfume o marca: Sauvage, Carolina Herrera…" aria-label="Buscar perfume o marca" />
          @if (catalog.query()) {
            <button type="button" class="clear" (click)="catalog.search(''); box.focus()" aria-label="Borrar búsqueda">
              <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          }
        </div>
        @if (catalog.query()) {
          <p class="mt-3 text-[14px] text-(--c-muted)">Buscando en todas las colecciones (Hombre, Mujer y Unisex).</p>
        }

        <!-- Filtros por familia olfativa -->
        <div appReveal="120" class="mt-8">
          <div class="flex flex-wrap gap-2.5">
            <button type="button" class="chip" [class.on]="!catalog.family()" (click)="filter(null)">
              Todas <span class="count">{{ total() }}</span>
            </button>
            @for (f of catalog.families(); track f.id) {
              <button type="button" class="chip" [class.on]="catalog.family() === f.id" (click)="filter(f.id)">
                {{ f.name }} <span class="count">{{ f.count }}</span>
              </button>
            }
          </div>
          <p class="mt-4 min-h-[1.6em] text-[15px] text-(--c-muted)">
            @if (catalog.activeFamily(); as f) {
              <span class="swap inline-block"><span class="text-(--c-ink)">{{ f.name }}.</span> {{ f.description }}</span>
            } @else {
              Filtra por familia olfativa para encontrar tu aroma más rápido.
            }
          </p>
        </div>

        <!-- Tarjetas -->
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (p of catalog.paged(); track p.id) {
            <app-perfume-card [perfume]="p" animate.enter="card-in" [style.--i]="$index % 3" />
          } @empty {
            <p class="col-span-full py-16 text-center text-[17px] text-(--c-muted)">
              @switch (catalog.status()) {
                @case ('loading') { Cargando el catálogo… }
                @case ('error') { No se pudo cargar el catálogo. Intenta recargar la página o escríbenos por WhatsApp. }
                @default { No encontramos perfumes con «{{ catalog.query() }}». Prueba con otra palabra o escríbenos por WhatsApp. }
              }
            </p>
          }
        </div>

        <!-- Pie: contador y paginación -->
        <div class="mt-12 flex flex-wrap items-center justify-between gap-6 border-t border-(--c-line) pt-8">
          <p class="text-[15px] text-(--c-muted)">Mostrando {{ catalog.range() }} fragancias</p>
          @if (catalog.totalPages() > 1) {
            <app-pagination [page]="catalog.page()" [total]="catalog.totalPages()" (pageChange)="goTo($event)" />
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    /* Paleta de cada colección: las tarjetas y la paginación usan estas variables */
    .theme {
      background: var(--c-bg);
      transition: background-color 0.9s var(--ease-lux);
    }
    .theme[data-gender='hombre'] {
      --c-bg: #0f1622;
      --c-surface: #152030;
      --c-media: #1a2639;
      --c-ink: #f1ede6;
      --c-muted: #9aa6b8;
      --c-line: rgba(212, 166, 70, 0.2);
      --c-accent: #e3b95c;
      --c-shadow: rgba(0, 0, 0, 0.85);
    }
    .theme[data-gender='unisex'] {
      --c-bg: #0c0a07;
      --c-surface: #14110c;
      --c-media: #1c170f;
      --c-ink: #f3ede2;
      --c-muted: #a89f8e;
      --c-line: rgba(212, 166, 70, 0.22);
      --c-accent: #e3b95c;
      --c-shadow: rgba(0, 0, 0, 0.9);
    }
    .theme[data-gender='mujer'] {
      --c-bg: #f4e6e3;
      --c-surface: #fffaf8;
      --c-media: #f8ebe8;
      --c-ink: #2b1b1f;
      --c-muted: #7a5f64;
      --c-line: rgba(163, 95, 108, 0.22);
      --c-accent: #9c5866;
      --c-shadow: rgba(120, 60, 70, 0.45);
    }
    .giant {
      position: absolute;
      z-index: -1;
      right: -2vw;
      top: 2vw;
      font-family: var(--font-display);
      font-style: italic;
      font-size: clamp(180px, 30vw, 440px);
      line-height: 1;
      color: transparent;
      -webkit-text-stroke: 1px color-mix(in srgb, var(--color-gold) 30%, transparent);
      pointer-events: none;
      user-select: none;
    }
    .swap {
      animation: fade-up 0.8s var(--ease-lux) both;
    }

    /* Selector Hombre / Mujer / Unisex con una píldora dorada que se desliza */
    .toggle {
      position: relative;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      padding: 5px;
      border-radius: 999px;
      border: 1px solid var(--c-line);
      background: color-mix(in srgb, var(--c-surface) 70%, transparent);
    }
    .pill {
      position: absolute;
      inset: 5px auto 5px 5px;
      width: calc((100% - 10px) / 3);
      border-radius: 999px;
      background: linear-gradient(135deg, #f3d98a, #d4a646 55%, #a87b2a);
      box-shadow: 0 8px 20px -10px rgba(212, 166, 70, 0.8);
      transition: translate 0.6s var(--ease-lux);
    }
    .toggle button {
      position: relative;
      min-width: 104px;
      padding: 12px 20px;
      font-size: 16px;
      color: var(--c-muted);
      transition: color 0.4s;
    }
    .toggle button.on {
      color: var(--color-night);
    }
    /* Mientras se busca, la colección no aplica: la píldora se atenúa */
    .toggle:has(.dim) .pill {
      opacity: 0.35;
    }

    /* Buscador */
    .search {
      display: flex;
      align-items: center;
      gap: 12px;
      max-width: 640px;
      padding: 6px 8px 6px 20px;
      border-radius: 999px;
      border: 1px solid var(--c-line);
      background: color-mix(in srgb, var(--c-surface) 80%, transparent);
      transition: border-color 0.3s, box-shadow 0.3s;
    }
    .search:focus-within {
      border-color: var(--color-gold);
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-gold) 15%, transparent);
    }
    .search input {
      flex: 1;
      min-width: 0;
      padding-block: 10px;
      font-size: 16px;
      color: var(--c-ink);
      background: transparent;
      outline: none;
    }
    .search input::placeholder {
      color: var(--c-muted);
      opacity: 0.8;
    }
    .search input::-webkit-search-cancel-button {
      display: none;
    }
    .clear {
      display: grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      color: var(--c-ink);
      border: 1px solid var(--c-line);
    }

    /* Filtros */
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 9px 18px;
      font-size: 15px;
      border-radius: 999px;
      color: var(--c-ink);
      border: 1px solid var(--c-line);
      transition: background-color 0.4s, border-color 0.4s, color 0.4s, transform 0.4s var(--ease-lux);
    }
    .chip:hover {
      border-color: var(--color-gold);
      transform: translateY(-2px);
    }
    .chip.on {
      color: var(--color-night);
      border-color: transparent;
      background: linear-gradient(135deg, #f3d98a, #d4a646 55%, #a87b2a);
    }
    .count {
      font-size: 13px;
      opacity: 0.6;
    }
  `,
})
export class Catalog {
  protected readonly catalog = inject(CatalogService);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly genders = Object.keys(this.catalog.genders) as Gender[];

  protected total(): number {
    return this.catalog.families().reduce((sum, f) => sum + f.count, 0);
  }

  protected select(gender: Gender): void {
    this.catalog.setGender(gender);
  }

  protected filter(family: Parameters<CatalogService['setFamily']>[0]): void {
    this.catalog.setFamily(family);
  }

  // Al cambiar de página vuelve al inicio de la cuadrícula si quedó fuera de la vista
  protected goTo(page: number): void {
    this.catalog.goToPage(page);
    const top = this.el.getBoundingClientRect().top;
    if (top < -200) this.el.scrollIntoView({ behavior: 'smooth' });
  }
}
