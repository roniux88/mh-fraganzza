import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { BottleArt } from '../shared/bottle-art';

// Vista rápida: ventana con todos los detalles del perfume, su pirámide olfativa y botones de consulta.
@Component({
  selector: 'app-quick-view',
  imports: [BottleArt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'catalog.close()' },
  template: `
    @if (catalog.selected(); as p) {
      <div class="backdrop" animate.enter="fade-in" (click)="catalog.close()"></div>

      <div class="panel" role="dialog" aria-modal="true" [attr.aria-label]="p.brand + ' ' + p.name"
        [attr.data-gender]="p.gender" animate.enter="panel-in">
        <button type="button" class="close" (click)="catalog.close()" aria-label="Cerrar">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>

        <!-- Imagen -->
        <div class="media" [style.--tint]="p.art.liquid[0]">
          @if (catalog.photo(p); as src) {
            <img [src]="src" [alt]="p.brand + ' ' + p.name" class="h-full w-full object-contain p-6" (error)="catalog.photoFailed(p)" />
          } @else {
            <app-bottle-art class="bottle" [art]="p.art" [key]="'qv-' + p.id" [tag]="tag()" />
          }
        </div>

        <!-- Detalles -->
        <div class="flex flex-col gap-5 overflow-y-auto p-7 sm:p-10">
          <div>
            <p class="text-[13px] tracking-[0.18em] text-(--c-accent) uppercase">{{ p.brand }}</p>
            <h2 class="mt-2 text-[clamp(26px,3vw,38px)] text-(--c-ink)">{{ p.name }}</h2>
            <p class="mt-2 text-[15px] text-(--c-muted)">
              {{ catalog.genders[p.gender].label }} · Familia {{ catalog.familyName(p.family).toLowerCase() }} · Código {{ p.id }}
            </p>
          </div>

          <p class="font-display text-[44px] leading-none text-(--c-ink)">{{ catalog.price(p.price) }}</p>
          <p class="text-[16px] text-(--c-muted)">{{ p.description }}</p>


          <div class="flex flex-wrap gap-3">
            <a [href]="catalog.whatsappLink(p)" target="_blank" rel="noopener" class="btn-gold">Consultar por WhatsApp</a>
            <a [href]="catalog.mailLink(p)" class="btn-line text-(--c-ink)">Escribir un correo</a>
          </div>
          <p class="text-[13px] text-(--c-muted)">Precio de referencia. Consulta disponibilidad antes de tu compra.</p>
        </div>
      </div>
    }
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 60;
      background: rgba(7, 6, 5, 0.7);
      backdrop-filter: blur(8px);
    }
    .panel {
      position: fixed;
      z-index: 61;
      inset: 50% auto auto 50%;
      translate: -50% -50%;
      width: min(1000px, calc(100vw - 32px));
      max-height: calc(100svh - 48px);
      display: grid;
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
      overflow: hidden;
      border-radius: 24px;
      background: var(--c-surface);
      border: 1px solid rgba(212, 166, 70, 0.4);
      box-shadow: 0 40px 120px -30px rgba(0, 0, 0, 0.8);
    }
    .panel[data-gender='hombre'] {
      --c-surface: #152030;
      --c-media: #1a2639;
      --c-ink: #f1ede6;
      --c-muted: #9aa6b8;
      --c-line: rgba(212, 166, 70, 0.2);
      --c-accent: #e3b95c;
    }
    .panel[data-gender='mujer'] {
      --c-surface: #fffaf8;
      --c-media: #f8ebe8;
      --c-ink: #2b1b1f;
      --c-muted: #7a5f64;
      --c-line: rgba(163, 95, 108, 0.22);
      --c-accent: #9c5866;
    }
    .panel[data-gender='unisex'] {
      --c-surface: #14110c;
      --c-media: #1c170f;
      --c-ink: #f3ede2;
      --c-muted: #a89f8e;
      --c-line: rgba(212, 166, 70, 0.22);
      --c-accent: #e3b95c;
    }
    .media {
      position: relative;
      min-height: 320px;
      background:
        radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--tint) 50%, transparent), transparent 65%),
        var(--c-media);
    }
    .bottle {
      position: absolute;
      inset: 10% 12%;
      animation: float 6s ease-in-out infinite;
    }
    .close {
      position: absolute;
      top: 14px;
      right: 14px;
      z-index: 2;
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: 999px;
      color: var(--c-ink);
      background: color-mix(in srgb, var(--c-surface) 80%, transparent);
      border: 1px solid var(--c-line);
      transition: transform 0.4s var(--ease-lux), border-color 0.3s;
    }
    .close:hover {
      transform: rotate(90deg);
      border-color: var(--color-gold);
    }
    .fade-in {
      animation: fade 0.4s ease both;
    }
    .panel-in {
      animation: panel-in 0.7s var(--ease-lux) both;
    }
    @keyframes fade {
      from { opacity: 0; }
    }
    @keyframes panel-in {
      from { opacity: 0; transform: translateY(30px) scale(0.96); }
    }
    @media (max-width: 760px) {
      .panel {
        grid-template-columns: minmax(0, 1fr);
        overflow-y: auto;
      }
      .media {
        min-height: 260px;
      }
    }
  `,
})
export class QuickView {
  protected readonly catalog = inject(CatalogService);

  protected readonly tag = computed(() => {
    const p = this.catalog.selected();
    return p ? this.catalog.tag(p) : 'EDP';
  });

  constructor() {
    // Bloquea el scroll de la página mientras la ventana está abierta
    effect(() => {
      document.documentElement.style.overflow = this.catalog.selected() ? 'hidden' : '';
    });
  }
}
