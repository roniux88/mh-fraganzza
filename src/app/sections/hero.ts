import { ChangeDetectionStrategy, Component, ElementRef, computed, inject } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { BottleArt as BottleArtModel, Gender } from '../core/perfume.models';
import { BottleArt } from '../shared/bottle-art';

// Generador pseudoaleatorio con semilla: las partículas salen siempre iguales (no "saltan" al recargar)
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Frasco ilustrado de cada colección
const COLLECTION_ART: Record<Gender, BottleArtModel> = {
  hombre: { shape: 'tower', liquid: ['#5b7fb5', '#0f1d33'], cap: '#1c1c1f' },
  mujer: { shape: 'flask', liquid: ['#f8dde0', '#d4919c'], cap: '#efe4d6' },
  unisex: { shape: 'round', liquid: ['#fff0a8', '#b07d22'], cap: '#1a140a' },
};

// Portada: niebla dorada, partículas que flotan, una luz que sigue al ratón
// y los dos accesos grandes a las colecciones (Hombre / Mujer).
@Component({
  selector: 'app-hero',
  imports: [BottleArt],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(pointermove)': 'onMove($event)' },
  template: `
    <section id="inicio" class="relative isolate overflow-hidden bg-night">
      <!-- Fondo animado -->
      <div class="mist mist-a"></div>
      <div class="mist mist-b"></div>
      <div class="mist mist-c"></div>
      <div class="spot"></div>
      @for (p of particles; track $index) {
        <span class="particle" [style.left.%]="p.x" [style.width.px]="p.size" [style.height.px]="p.size"
          [style.animation-duration.s]="p.dur" [style.animation-delay.s]="p.delay"></span>
      }

      <div class="relative mx-auto grid min-h-[min(100svh,940px)] max-w-[1240px] items-center gap-12 px-[max(5vw,16px)] pt-44 pb-20 lg:grid-cols-[1fr_1.1fr]">
        <!-- Texto -->
        <div class="fade-up max-w-xl">
          <div class="ornament mb-8 w-40 text-[13px]"><span class="h-1.5 w-1.5 rotate-45 bg-gold"></span></div>
          <h1 class="text-[clamp(42px,5.6vw,80px)] text-ivory">
            El arte de <em class="gold-text font-normal">elegir</em> tu esencia
          </h1>
          <p class="mt-7 max-w-md text-[18px] text-stone-400">
            Fragancias icónicas para él, para ella y unisex, seleccionadas una a una.
            Elige tu colección y encuentra el aroma que te define.
          </p>
          <div class="mt-10 flex flex-wrap gap-4">
            <a href="#catalogo" class="btn-gold">Ver catálogo</a>
            <a href="#guia" class="btn-line text-ivory">Cómo elegir</a>
          </div>
        </div>

        <!-- Accesos a las tres colecciones -->
        <div class="choices fade-up flex h-[clamp(360px,62vh,600px)] gap-3" style="animation-delay: 200ms">
          @for (c of choices(); track c.gender) {
            <button type="button" class="choice" [class]="c.gender" (click)="catalog.showCollection(c.gender)">
              <span class="glow"></span>
              <app-bottle-art class="art" [art]="c.art" [key]="'hero-' + c.gender" [tag]="c.tag" />
              <span class="relative z-10 flex h-full flex-col justify-between p-5 text-left sm:p-6">
                <span class="text-[12px] tracking-[0.2em] uppercase opacity-70">{{ c.label }}</span>
                <span>
                  <span class="block font-display text-[clamp(28px,2.5vw,38px)] leading-none italic">{{ c.title }}</span>
                  <span class="mt-3 block text-[15px] opacity-75">{{ c.count ? c.count + ' fragancias' : 'Ver colección' }}</span>
                  <span class="cta mt-5 inline-flex items-center gap-2 text-[15px]">
                    Explorar
                    <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </span>
              </span>
            </button>
          }
        </div>
      </div>

      <!-- Indicador para bajar -->
      <a href="#catalogo" class="scroll-hint" aria-label="Bajar al catálogo"><span></span></a>
    </section>
  `,
  styles: `
    :host {
      display: block;
      --sx: 70%;
      --sy: 40%;
    }
    .mist {
      position: absolute;
      z-index: -1;
      border-radius: 50%;
      filter: blur(90px);
      opacity: 0.55;
      animation: drift 22s ease-in-out infinite alternate;
    }
    .mist-a { width: 46vw; height: 46vw; left: -10vw; top: -12vw; background: #5c3f0e; }
    .mist-b { width: 38vw; height: 38vw; right: -8vw; top: 10vh; background: #3a2731; animation-duration: 28s; }
    .mist-c { width: 40vw; height: 30vw; left: 30vw; bottom: -14vw; background: #1c2a40; animation-duration: 34s; }
    @keyframes drift {
      to { transform: translate(6vw, 4vh) scale(1.15); }
    }
    .spot {
      position: absolute;
      inset: 0;
      z-index: -1;
      background: radial-gradient(500px circle at var(--sx) var(--sy), rgba(243, 217, 138, 0.09), transparent 60%);
    }
    .particle {
      position: absolute;
      bottom: -20px;
      z-index: -1;
      border-radius: 50%;
      background: radial-gradient(circle, #fff3c4, #d4a646 60%, transparent 70%);
      opacity: 0;
      animation: rise linear infinite;
    }
    @keyframes rise {
      10%  { opacity: 0.8; }
      90%  { opacity: 0.5; }
      100% { transform: translate(30px, -105vh); opacity: 0; }
    }
    .fade-up {
      animation: fade-up 1.4s var(--ease-lux) both;
    }

    /* Tarjetas de colección: la que tiene el ratón encima se ensancha */
    .choice {
      position: relative;
      flex: 1;
      overflow: hidden;
      border-radius: 22px;
      border: 1px solid rgba(212, 166, 70, 0.25);
      transition: flex 0.9s var(--ease-lux), border-color 0.5s, transform 0.9s var(--ease-lux);
    }
    .choice:hover {
      flex: 1.45;
      border-color: rgba(243, 217, 138, 0.8);
    }
    .choice.hombre {
      color: #f1ede6;
      background: linear-gradient(165deg, #22314b 0%, #0f1622 55%, #080c13 100%);
    }
    .choice.mujer {
      color: #2b1b1f;
      background: linear-gradient(165deg, #fbefec 0%, #ecc9c9 55%, #c98f98 100%);
    }
    .choice.unisex {
      color: #f3ede2;
      background: linear-gradient(165deg, #3a2a10 0%, #17120a 55%, #070605 100%);
    }
    .glow {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 38%, rgba(255, 238, 190, 0.28), transparent 55%);
      opacity: 0.6;
      transition: opacity 0.6s;
    }
    .choice:hover .glow {
      opacity: 1;
    }
    .art {
      position: absolute;
      left: 50%;
      top: 8%;
      width: min(78%, 250px);
      aspect-ratio: 300 / 340;
      translate: -50% 0;
      animation: float 6s ease-in-out infinite;
      transition: scale 0.9s var(--ease-lux);
    }
    .choice.mujer .art {
      animation-delay: -2s;
    }
    .choice.unisex .art {
      animation-delay: -4s;
    }

    /* Celulares: las tres colecciones una debajo de otra, con el frasco a la derecha */
    @media (max-width: 639px) {
      .choices {
        flex-direction: column;
        height: auto;
      }
      .choice,
      .choice:hover {
        flex: none;
        height: 150px;
      }
      .art {
        left: auto;
        right: 4%;
        top: 8%;
        width: 120px;
        translate: none;
      }
    }
    .choice:hover .art {
      scale: 1.08;
    }
    .cta {
      border-bottom: 1px solid currentColor;
      padding-bottom: 2px;
    }
    .cta svg {
      transition: transform 0.4s var(--ease-lux);
    }
    .choice:hover .cta svg {
      transform: translateX(5px);
    }

    .scroll-hint {
      position: absolute;
      left: 50%;
      bottom: 22px;
      translate: -50% 0;
      width: 24px;
      height: 38px;
      border: 1px solid rgba(212, 166, 70, 0.5);
      border-radius: 999px;
    }
    .scroll-hint span {
      position: absolute;
      left: 50%;
      top: 7px;
      width: 3px;
      height: 7px;
      translate: -50% 0;
      border-radius: 2px;
      background: var(--color-gold);
      animation: wheel 2s ease-in-out infinite;
    }
    @keyframes wheel {
      60%  { transform: translateY(12px); opacity: 0; }
      100% { transform: none; opacity: 0; }
    }
    @media (max-width: 1023px) {
      .scroll-hint { display: none; }
    }
  `,
})
export class Hero {
  protected readonly catalog = inject(CatalogService);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // Partículas doradas: posición, tamaño, duración y retraso
  protected readonly particles = (() => {
    const rnd = seeded(7);
    return Array.from({ length: 26 }, () => ({
      x: rnd() * 100,
      size: 2 + rnd() * 4,
      dur: 12 + rnd() * 14,
      delay: -rnd() * 26,
    }));
  })();

  // Cada acceso usa el frasco de un perfume de su colección
  // (computed: se actualiza solo cuando termina de leerse el Excel)
  protected readonly choices = computed(() =>
    (Object.keys(this.catalog.genders) as Gender[]).map((gender) => ({
      gender,
      label: this.catalog.genders[gender].label,
      title: this.catalog.genders[gender].title,
      count: this.catalog.allPerfumes().filter((p) => p.gender === gender).length,
      art: COLLECTION_ART[gender],
      tag: 'MH',
    })),
  );

  // La luz dorada del fondo sigue al puntero
  protected onMove(event: PointerEvent): void {
    const rect = this.el.getBoundingClientRect();
    this.el.style.setProperty('--sx', `${event.clientX - rect.left}px`);
    this.el.style.setProperty('--sy', `${event.clientY - rect.top}px`);
  }
}
