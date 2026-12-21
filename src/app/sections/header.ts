import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { Logo } from '../shared/logo';
import { NoticeTicker } from '../shared/notice-ticker';

// Barra superior fija: cinta con el aviso importante + menú.
// El menú es transparente sobre el hero y toma efecto cristal al bajar.
@Component({
  selector: 'app-header',
  imports: [Logo, NoticeTicker],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <header class="bar" [class.scrolled]="scrolled()">
      <app-notice-ticker />
      <div class="row mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-[max(5vw,16px)]">
        <a href="#inicio" class="shrink-0 text-ivory" aria-label="MH Fraganzza, inicio">
          <app-logo variant="horizontal" class="h-9 sm:h-11" />
        </a>

        <nav class="flex items-center gap-1 text-[15px] text-stone-300 sm:gap-2">
          <button type="button" class="link" (click)="catalog.showCollection('hombre')">Hombre</button>
          <button type="button" class="link" (click)="catalog.showCollection('mujer')">Mujer</button>
          <button type="button" class="link" (click)="catalog.showCollection('unisex')">Unisex</button>
          <a href="#guia" class="link max-md:hidden">Guía olfativa</a>
          <a href="#contacto" class="link max-md:hidden">Contacto</a>
          <a [href]="catalog.whatsappLink()" target="_blank" rel="noopener" class="btn-gold ml-3 px-5 py-2 max-sm:hidden">Consultar</a>
        </nav>
      </div>
    </header>
  `,
  styles: `
    .bar {
      position: fixed;
      inset: 0 0 auto;
      z-index: 40;
      transition: background-color 0.5s, border-color 0.5s;
      border-bottom: 1px solid transparent;
    }
    .row {
      padding-block: 16px;
      transition: padding 0.5s var(--ease-lux);
    }
    .bar.scrolled .row {
      padding-block: 8px;
    }
    .bar.scrolled {
      background: rgba(7, 6, 5, 0.72);
      backdrop-filter: blur(14px) saturate(140%);
      border-color: rgba(212, 166, 70, 0.18);
    }
    .link {
      position: relative;
      padding: 8px 10px;
      transition: color 0.3s;
    }
    .link::after {
      content: '';
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 4px;
      height: 1px;
      background: var(--color-gold);
      transform: scaleX(0);
      transform-origin: right;
      transition: transform 0.5s var(--ease-lux);
    }
    .link:hover {
      color: var(--color-gold-light);
    }
    .link:hover::after {
      transform: scaleX(1);
      transform-origin: left;
    }
  `,
})
export class Header {
  protected readonly catalog = inject(CatalogService);
  protected readonly scrolled = signal(false);

  protected onScroll(): void {
    this.scrolled.set(window.scrollY > 40);
  }
}
