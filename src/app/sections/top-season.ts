import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { BottleArt } from '../shared/bottle-art';
import { Reveal } from '../shared/reveal';

// Tiempo que se queda cada diapositiva antes de pasar a la siguiente
const AUTOPLAY_MS = 6000;

// Carrusel "Top de la temporada": los perfumes con número en la columna "top" del Excel (1 a 5).
// Avanza solo, se detiene con el ratón encima, y se puede usar con flechas, puntos,
// teclado (← →) o deslizando el dedo en el celular.
@Component({
  selector: 'app-top-season',
  imports: [BottleArt, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @if (catalog.store.showTopSeason && slides().length) {
      <section id="top" class="relative isolate overflow-hidden bg-night py-[clamp(64px,8vw,110px)]" aria-roledescription="carrusel"
        aria-label="Top de la temporada">
        <div class="mx-auto max-w-[1240px] px-[max(5vw,16px)]">
          <!-- Encabezado -->
          <div appReveal class="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p class="mb-3 font-brand text-[13px] tracking-[0.35em] text-gold uppercase">Los más buscados</p>
              <h2 class="text-[clamp(36px,5vw,64px)] text-ivory">Top {{ slides().length }} de la <em class="gold-text">temporada</em></h2>
            </div>
            <div class="flex gap-3">
              <button type="button" class="arrow" (click)="prev()" aria-label="Anterior">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
              </button>
              <button type="button" class="arrow" (click)="next()" aria-label="Siguiente">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
          </div>

          <!-- Escenario -->
          <div appReveal="100" class="stage" tabindex="0" (mouseenter)="paused.set(true)" (mouseleave)="resume()"
            (focusin)="paused.set(true)" (focusout)="resume()" (keydown.arrowleft)="prev()" (keydown.arrowright)="next()"
            (pointerdown)="dragStart($event)" (pointerup)="dragEnd($event)">
            @for (p of slides(); track p.id; let i = $index) {
              <article class="slide" [class.on]="i === index()" [attr.aria-hidden]="i !== index()" [style.--tint]="p.art.liquid[0]"
                aria-roledescription="diapositiva" [attr.aria-label]="i + 1 + ' de ' + slides().length">
                <!-- Texto -->
                <div class="info">
                  <span class="rank gold-text">{{ (i + 1).toString().padStart(2, '0') }}</span>
                  <p class="mt-2 text-[13px] tracking-[0.25em] text-gold uppercase">{{ p.brand }}</p>
                  <h3 class="mt-2 text-[clamp(26px,3vw,40px)] text-ivory">{{ p.name }}</h3>
                  <p class="mt-1 text-[14px] text-stone-500">
                    {{ catalog.genders[p.gender].title }} · {{ catalog.familyName(p.family) }}
                  </p>
                  <p class="mt-5 max-w-md text-[16px] text-stone-400">{{ p.description }}</p>
                  <p class="mt-6 font-display text-[40px] leading-none text-ivory">{{ catalog.price(p.price) }}</p>
                  <div class="mt-7 flex flex-wrap gap-3">
                    <button type="button" class="btn-gold" [attr.tabindex]="i === index() ? 0 : -1" (click)="catalog.open(p)">Ver detalles</button>
                    <a [href]="catalog.whatsappLink(p)" target="_blank" rel="noopener" class="btn-line text-ivory"
                      [attr.tabindex]="i === index() ? 0 : -1">Consultar</a>
                  </div>
                </div>

                <!-- Imagen -->
                <div class="media">
                  <span class="halo"></span>
                  @if (catalog.photo(p); as src) {
                    <img [src]="src" (error)="catalog.photoFailed(p)" [alt]="p.brand + ' ' + p.name" class="photo" loading="lazy" draggable="false" />
                  } @else {
                    <app-bottle-art class="bottle" [art]="p.art" [key]="'top-' + p.id" [tag]="catalog.tag(p)" />
                  }
                </div>
              </article>
            }
          </div>

          <!-- Índice: número + nombre, con barra de progreso en el activo -->
          <div class="mt-6 grid gap-2" [style.grid-template-columns]="'repeat(' + slides().length + ', minmax(0, 1fr))'" role="tablist">
            @for (p of slides(); track p.id; let i = $index) {
              <button type="button" role="tab" class="dot" [class.on]="i === index()" [attr.aria-selected]="i === index()" (click)="go(i)">
                <span class="bar"><span class="fill" [class.run]="i === index() && !paused()" [style.animation-duration.ms]="autoplay"></span></span>
                <span class="mt-3 block truncate text-left text-[13px]">
                  <span class="font-brand text-gold">{{ (i + 1).toString().padStart(2, '0') }}</span>
                  <span class="max-sm:hidden"> · {{ p.name }}</span>
                </span>
              </button>
            }
          </div>
        </div>
      </section>
    }
  `,
  styles: `
    .stage {
      position: relative;
      display: grid;
      min-height: clamp(520px, 52vw, 560px);
      border-radius: 28px;
      overflow: hidden;
      border: 1px solid rgba(212, 166, 70, 0.25);
      background: radial-gradient(120% 90% at 80% 50%, #1a140a, #070605 70%);
      touch-action: pan-y;
      user-select: none;
    }
    .stage:focus-visible {
      outline-offset: 6px;
    }
    .slide {
      grid-area: 1 / 1;
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      align-items: center;
      gap: 24px;
      padding: clamp(28px, 5vw, 64px);
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.9s var(--ease-lux), visibility 0s 0.9s;
    }
    .slide.on {
      opacity: 1;
      visibility: visible;
      transition: opacity 0.9s var(--ease-lux), visibility 0s;
    }
    .info > * {
      opacity: 0;
      transform: translateY(18px);
      transition: opacity 0.8s var(--ease-lux), transform 0.8s var(--ease-lux);
    }
    .slide.on .info > * {
      opacity: 1;
      transform: none;
    }
    .slide.on .info > :nth-child(2) { transition-delay: 80ms; }
    .slide.on .info > :nth-child(3) { transition-delay: 140ms; }
    .slide.on .info > :nth-child(n + 4) { transition-delay: 220ms; }
    .rank {
      display: block;
      font-family: var(--font-brand);
      font-weight: 700;
      font-size: clamp(64px, 8vw, 112px);
      line-height: 0.9;
    }
    .media {
      position: relative;
      height: 100%;
      min-height: 280px;
    }
    .halo {
      position: absolute;
      inset: 5%;
      border-radius: 50%;
      background: radial-gradient(closest-side, color-mix(in srgb, var(--tint) 55%, transparent), transparent);
      filter: blur(10px);
    }
    .halo::after {
      content: '';
      position: absolute;
      inset: 12%;
      border-radius: 50%;
      border: 1px solid rgba(212, 166, 70, 0.35);
    }
    .bottle,
    .photo {
      position: absolute;
      inset: 6% 12%;
      transform: scale(0.9) translateX(30px);
      opacity: 0;
      transition: transform 1.2s var(--ease-lux), opacity 1s var(--ease-lux);
    }
    .photo {
      width: 76%;
      height: 88%;
      object-fit: contain;
    }
    .slide.on .bottle,
    .slide.on .photo {
      transform: none;
      opacity: 1;
    }
    .slide.on .bottle {
      animation: float 6s 1.2s ease-in-out infinite;
    }
    .arrow {
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      color: var(--color-gold-light);
      border: 1px solid rgba(212, 166, 70, 0.4);
      transition: background-color 0.3s, color 0.3s;
    }
    .arrow:hover {
      color: #070605;
      background: var(--color-gold);
    }
    .dot {
      color: #a8a29e;
      transition: color 0.3s;
    }
    .dot.on,
    .dot:hover {
      color: var(--color-ivory);
    }
    .bar {
      display: block;
      height: 2px;
      overflow: hidden;
      background: rgba(212, 166, 70, 0.22);
    }
    .fill {
      display: block;
      height: 100%;
      background: var(--color-gold);
      transform: scaleX(0);
      transform-origin: left;
    }
    .dot.on .fill {
      transform: scaleX(1);
    }
    .fill.run {
      animation: progress linear both;
    }
    @keyframes progress {
      from { transform: scaleX(0); }
      to   { transform: scaleX(1); }
    }

    @media (max-width: 767px) {
      .slide {
        grid-template-columns: 1fr;
        align-content: start;
      }
      .media {
        order: -1;
        min-height: 230px;
      }
      .rank {
        font-size: 56px;
      }
    }
  `,
})
export class TopSeason {
  protected readonly catalog = inject(CatalogService);
  protected readonly autoplay = AUTOPLAY_MS;

  protected readonly slides = this.catalog.topSeason;
  private readonly current = signal(0);
  protected readonly paused = signal(false);
  // Índice seguro aunque cambie la cantidad de diapositivas (al cargar el Excel)
  protected readonly index = computed(() => this.current() % Math.max(1, this.slides().length));

  private timer = 0;
  private dragX: number | null = null;

  constructor() {
    if (!this.catalog.store.showTopSeason) return; // apagado: ni siquiera arranca el temporizador
    this.restart();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected go(i: number): void {
    const n = this.slides().length;
    this.current.set(((i % n) + n) % n);
    this.restart();
  }
  protected next(): void {
    this.go(this.index() + 1);
  }
  protected prev(): void {
    this.go(this.index() - 1);
  }

  // Al quitar el ratón, la cuenta de la diapositiva vuelve a empezar (igual que su barra de progreso)
  protected resume(): void {
    this.paused.set(false);
    this.restart();
  }

  // Avance automático: un temporizador por diapositiva (en pausa no avanza)
  private restart(): void {
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      if (!this.paused() && this.slides().length > 1) this.next();
      else this.restart();
    }, AUTOPLAY_MS);
  }

  // Deslizar con el dedo (o arrastrar con el ratón)
  protected dragStart(event: PointerEvent): void {
    this.dragX = event.clientX;
  }
  protected dragEnd(event: PointerEvent): void {
    if (this.dragX === null) return;
    const dx = event.clientX - this.dragX;
    this.dragX = null;
    if (Math.abs(dx) > 50) (dx < 0 ? this.next() : this.prev());
  }
}
