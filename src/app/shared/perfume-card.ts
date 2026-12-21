import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Perfume } from '../core/perfume.models';
import { CatalogService } from '../core/catalog.service';
import { BottleArt } from './bottle-art';
import { Tilt } from './tilt';

// Tarjeta de un perfume: foto (o frasco ilustrado), familia, nombre, descripción breve y precio.
// Al hacer clic abre la vista rápida con todos los detalles.
@Component({
  selector: 'app-perfume-card',
  imports: [BottleArt],
  hostDirectives: [Tilt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'card group' },
  template: `
    <button type="button" class="absolute inset-0 z-10 rounded-[inherit]" (click)="catalog.open(perfume())">
      <span class="sr-only">Ver detalles de {{ perfume().brand }} {{ perfume().name }}</span>
    </button>

    <!-- Foto -->
    <div class="media" [style.--tint]="perfume().art.liquid[0]">
      @if (catalog.photo(perfume()); as src) {
        <img [src]="src" [alt]="perfume().brand + ' ' + perfume().name" loading="lazy" class="photo" (error)="catalog.photoFailed(perfume())" />
      } @else {
        <app-bottle-art class="bottle" [art]="perfume().art" [key]="perfume().id" [tag]="catalog.tag(perfume())" />
        <span class="soon">Foto próximamente</span>
      }
      <span class="family">{{ catalog.familyName(perfume().family) }}</span>
    </div>

    <!-- Texto -->
    <div class="flex flex-1 flex-col gap-2 p-6">
      <p class="text-[13px] tracking-[0.18em] text-(--c-accent) uppercase">{{ perfume().brand }}</p>
      <h3 class="line-clamp-2 text-[21px] leading-tight text-(--c-ink)" [title]="perfume().name">{{ perfume().name }}</h3>
      <p class="line-clamp-3 text-[15px] leading-relaxed text-(--c-muted)">{{ perfume().description }}</p>

      <div class="mt-auto flex items-end justify-between gap-4 border-t border-(--c-line) pt-4">
        <div>
          <p class="font-display text-[30px] leading-none text-(--c-ink)">{{ catalog.price(perfume().price) }}</p>
          <p class="mt-1 text-[13px] text-(--c-muted)">{{ catalog.genders[perfume().gender].label }} · Cód. {{ perfume().id }}</p>
        </div>
        <span class="more">
          Ver detalles
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
    </div>

    <!-- Reflejo de luz que sigue al ratón -->
    <span class="gloss" aria-hidden="true"></span>
  `,
  styles: `
    :host {
      position: relative;
      display: flex;
      flex-direction: column;
      border-radius: 18px;
      background: var(--c-surface);
      border: 1px solid var(--c-line);
      overflow: hidden;
      transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transition: transform 0.6s var(--ease-lux), box-shadow 0.6s var(--ease-lux), border-color 0.6s;
      will-change: transform;
    }
    :host(:hover) {
      transition: transform 0.12s linear, box-shadow 0.6s var(--ease-lux), border-color 0.6s;
      border-color: color-mix(in srgb, var(--color-gold) 70%, transparent);
      box-shadow: 0 30px 60px -30px var(--c-shadow);
    }
    .media {
      position: relative;
      aspect-ratio: 4 / 4.2;
      overflow: hidden;
      background:
        radial-gradient(circle at 50% 42%, color-mix(in srgb, var(--tint) 45%, transparent), transparent 62%),
        var(--c-media);
    }
    .bottle {
      position: absolute;
      inset: 10% 14% 8%;
      transition: transform 0.9s var(--ease-lux);
    }
    :host(:hover) .bottle {
      transform: translateY(-10px) scale(1.04);
    }
    .photo {
      position: absolute;
      inset: 8% 10%;
      width: 80%;
      height: 84%;
      object-fit: contain;
      transition: transform 0.9s var(--ease-lux);
    }
    :host(:hover) .photo {
      transform: translateY(-8px) scale(1.03);
    }
    .soon {
      position: absolute;
      bottom: 12px;
      right: 14px;
      font-size: 13px;
      color: var(--c-muted);
      opacity: 0.8;
    }
    .family {
      position: absolute;
      top: 14px;
      left: 14px;
      padding: 4px 12px;
      font-size: 13px;
      border-radius: 999px;
      color: var(--c-ink);
      background: color-mix(in srgb, var(--c-surface) 75%, transparent);
      border: 1px solid var(--c-line);
      backdrop-filter: blur(6px);
    }
    .more {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      white-space: nowrap;
      color: var(--c-accent);
    }
    .more svg {
      transition: transform 0.4s var(--ease-lux);
    }
    :host(:hover) .more svg {
      transform: translateX(4px);
    }
    .gloss {
      pointer-events: none;
      position: absolute;
      inset: 0;
      opacity: 0;
      background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 30%), rgba(255, 243, 196, 0.16), transparent 45%);
      transition: opacity 0.5s;
    }
    :host(:hover) .gloss {
      opacity: 1;
    }
  `,
})
export class PerfumeCard {
  protected readonly catalog = inject(CatalogService);
  readonly perfume = input.required<Perfume>();

}
