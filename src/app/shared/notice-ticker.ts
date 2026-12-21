import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { CatalogService } from '../core/catalog.service';

// Velocidad de lectura de la cinta, en píxeles por segundo (más alto = más rápido)
const SPEED = 60;

// Cinta dorada con el aviso importante (texto en store.data.ts → notice).
// El texto avanza de derecha a izquierda a velocidad constante, sin importar su largo,
// y se detiene al pasar el ratón o el dedo para leerlo con calma.
@Component({
  selector: 'app-notice-ticker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <div class="ticker" role="note" aria-label="Aviso importante">
      <span class="badge">
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <path d="M12 3 2.5 20h19L12 3Z" stroke-linejoin="round" /><path d="M12 10v4.5M12 17.2v.3" stroke-linecap="round" />
        </svg>
        <span class="max-sm:sr-only">Importante</span>
      </span>

      <!-- Texto completo para lectores de pantalla (la cinta animada se oculta para no leerlo dos veces) -->
      <p class="sr-only">{{ catalog.store.notice.join('. ') }}.</p>

      <div class="window" aria-hidden="true">
        <!-- El texto va dos veces seguidas para que el bucle no tenga cortes -->
        <div #track class="track" [style.animation-duration.s]="duration()">
          @for (copy of [1, 2]; track copy) {
            <span class="copy">
              @for (line of catalog.store.notice; track line) {
                <span>{{ line }}</span>
                <span class="gem"></span>
              }
            </span>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .ticker {
      display: flex;
      align-items: stretch;
      height: 38px;
      color: #1a1204;
      background: linear-gradient(90deg, #a87b2a, #f0c060 18%, #fff0a8 50%, #f0c060 82%, #a87b2a);
      box-shadow: inset 0 -1px 0 rgba(90, 60, 10, 0.45);
      font-size: 14.5px;
      font-weight: 500;
      letter-spacing: 0.02em;
    }
    .badge {
      position: relative;
      z-index: 1;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding-inline: 16px 18px;
      font-family: var(--font-brand);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #f0c060;
      background: #070605;
      /* punta de flecha que "entra" en la cinta */
      clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%);
    }
    .badge svg {
      animation: pulse 1.8s ease-in-out infinite;
    }
    .window {
      flex: 1;
      overflow: hidden;
      display: flex;
      align-items: center;
      /* el texto se desvanece en los bordes */
      mask-image: linear-gradient(90deg, transparent, #000 40px, #000 calc(100% - 40px), transparent);
    }
    .track {
      display: flex;
      width: max-content;
      animation: ticker linear infinite;
    }
    .ticker:hover .track,
    .ticker:active .track {
      animation-play-state: paused;
    }
    .copy {
      display: flex;
      align-items: center;
      gap: 28px;
      padding-right: 28px;
      white-space: nowrap;
    }
    .gem {
      width: 7px;
      height: 7px;
      rotate: 45deg;
      background: #070605;
      flex-shrink: 0;
    }
    @keyframes ticker {
      to { transform: translateX(-50%); }
    }
    @keyframes pulse {
      50% { opacity: 0.45; }
    }

    /* Si el sistema pide menos movimiento: el texto queda quieto y en varias líneas */
    @media (prefers-reduced-motion: reduce) {
      .ticker { height: auto; }
      .track { animation: none; width: auto; padding-block: 8px; }
      .copy { white-space: normal; flex-wrap: wrap; row-gap: 4px; padding-left: 16px; }
      .copy + .copy { display: none; }
    }
  `,
})
export class NoticeTicker {
  protected readonly catalog = inject(CatalogService);
  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');

  // Duración de una vuelta: se calcula con el ancho real del texto para que la velocidad sea siempre SPEED
  protected readonly duration = signal(40);

  constructor() {
    afterNextRender(() => {
      const el = this.track().nativeElement;
      const update = () => this.duration.set(Math.max(10, el.scrollWidth / 2 / SPEED));
      update();
      // Se recalcula cuando carga la fuente o cambia el tamaño de la ventana
      new ResizeObserver(update).observe(el);
    });
  }
}
