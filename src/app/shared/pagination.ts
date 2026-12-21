import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

// Paginación: anterior, números de página (1 … 4 5 6 … 80) y siguiente. No guarda estado: recibe la página y avisa del cambio.
// Uso: <app-pagination [page]="page()" [total]="totalPages()" (pageChange)="goTo($event)" />
@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="flex flex-wrap items-center gap-1 sm:gap-2" aria-label="Paginación">
      <button type="button" class="arrow" [disabled]="page() === 1" (click)="pageChange.emit(page() - 1)" aria-label="Página anterior">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 6l-6 6 6 6" /></svg>
      </button>

      @for (n of pages(); track $index) {
        @if (n === 0) {
          <span class="gap" aria-hidden="true">…</span>
        } @else {
          <button type="button" class="num" [class.active]="n === page()" [attr.aria-current]="n === page() ? 'page' : null"
            [attr.aria-label]="'Página ' + n" (click)="pageChange.emit(n)">
            {{ n }}
          </button>
        }
      }

      <button type="button" class="arrow" [disabled]="page() === total()" (click)="pageChange.emit(page() + 1)" aria-label="Página siguiente">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 6l6 6-6 6" /></svg>
      </button>
    </nav>
  `,
  styles: `
    button {
      display: grid;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 999px;
      color: var(--c-ink);
      transition: background-color 0.3s, color 0.3s, border-color 0.3s, transform 0.3s var(--ease-lux);
    }
    .num {
      font-family: var(--font-display);
      font-size: 22px;
      position: relative;
    }
    .num::after {
      content: '';
      position: absolute;
      bottom: 8px;
      left: 50%;
      width: 14px;
      height: 1px;
      background: var(--color-gold);
      transform: translateX(-50%) scaleX(0);
      transition: transform 0.4s var(--ease-lux);
    }
    .num:hover::after {
      transform: translateX(-50%) scaleX(1);
    }
    .num.active {
      color: var(--color-night);
      background: linear-gradient(135deg, #f3d98a, #d4a646 55%, #a87b2a);
    }
    .num.active::after {
      display: none;
    }
    .arrow {
      border: 1px solid var(--c-line);
    }
    @media (max-width: 639px) {
      button { width: 38px; height: 38px; }
      .num { font-size: 19px; }
    }
    .gap {
      width: 20px;
      text-align: center;
      color: var(--c-muted);
    }
    .arrow:hover:not(:disabled) {
      border-color: var(--color-gold);
      transform: scale(1.06);
    }
    .arrow:disabled {
      opacity: 0.3;
      cursor: default;
    }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly total = input.required<number>();
  readonly pageChange = output<number>();

  // Primera, última y las vecinas de la actual; 0 = "…" (huecos)
  protected readonly pages = computed(() => {
    const total = this.total();
    const page = this.page();
    const near = innerWidth < 640 ? 1 : 2; // en celulares, menos números
    const list: number[] = [];
    for (let n = 1; n <= total; n++) {
      if (n === 1 || n === total || Math.abs(n - page) <= near) list.push(n);
      else if (list.at(-1) !== 0) list.push(0);
    }
    return list;
  });
}
