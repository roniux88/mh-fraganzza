import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FAMILIES } from '../core/data/families.data';

// Cinta que se desplaza sin fin con los nombres de las familias olfativas
@Component({
  selector: 'app-marquee',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="overflow-hidden border-y border-gold/20 bg-night-2 py-5" aria-hidden="true">
      <div class="track">
        <!-- La lista va dos veces para que el bucle no tenga cortes -->
        @for (name of names; track $index) {
          <span class="item">{{ name }}</span>
          <span class="dot"></span>
        }
      </div>
    </div>
  `,
  styles: `
    .track {
      display: flex;
      align-items: center;
      width: max-content;
      gap: 40px;
      animation: marquee 40s linear infinite;
    }
    .item {
      font-family: var(--font-display);
      font-size: clamp(26px, 3vw, 38px);
      font-style: italic;
      color: var(--color-ivory);
      white-space: nowrap;
    }
    .item:nth-child(4n + 1) {
      color: var(--color-gold);
    }
    .dot {
      width: 7px;
      height: 7px;
      rotate: 45deg;
      background: var(--color-gold);
      flex-shrink: 0;
    }
    @keyframes marquee {
      to { transform: translateX(-50%); }
    }
  `,
})
export class Marquee {
  protected readonly names = [...FAMILIES, ...FAMILIES].map((f) => f.name);
}
