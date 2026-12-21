import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Reveal } from '../shared/reveal';

// Guía informativa: la pirámide olfativa (interactiva) y las concentraciones de perfume.
@Component({
  selector: 'app-guide',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="guia" class="bg-ivory text-stone-700">
      <div class="mx-auto max-w-[1240px] px-[max(5vw,16px)] py-[clamp(72px,9vw,128px)]">
        <div appReveal class="max-w-2xl">
          <h2 class="text-[clamp(44px,6vw,76px)] text-night">Cómo leer <em class="italic text-gold-deep">un perfume</em></h2>
          <p class="mt-5 text-[18px]">
            Un perfume se revela por capas. Conocerlas te ayuda a elegir mejor y a entender por qué
            una fragancia cambia en tu piel a lo largo del día.
          </p>
        </div>

        <!-- Pirámide olfativa -->
        <div class="mt-14 grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div appReveal class="mx-auto w-full max-w-[460px]">
            <svg viewBox="0 0 400 340" class="w-full overflow-visible" role="img" aria-label="Pirámide olfativa">
              <defs>
                <linearGradient id="pyr-gold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#f3d98a" /><stop offset=".55" stop-color="#d4a646" /><stop offset="1" stop-color="#9a6b1f" />
                </linearGradient>
              </defs>
              @for (l of layers; track l.id; let i = $index) {
                <g class="layer" [class.on]="active() === i" (mouseenter)="active.set(i)" (click)="active.set(i)">
                  <polygon [attr.points]="l.points" />
                  <text x="200" [attr.y]="l.labelY" text-anchor="middle">{{ l.name }}</text>
                </g>
              }
            </svg>
          </div>

          <ol appReveal="150" class="grid gap-3">
            @for (l of layers; track l.id; let i = $index) {
              <li>
                <button type="button" class="step" [class.on]="active() === i" (mouseenter)="active.set(i)" (click)="active.set(i)">
                  <span class="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span class="font-display text-[30px] text-night">Notas de {{ l.name.toLowerCase() }}</span>
                    <span class="text-[14px] whitespace-nowrap text-gold-deep">{{ l.time }}</span>
                  </span>
                  <span class="mt-1 block text-[16px]">{{ l.text }}</span>
                  <span class="mt-2 block text-[14px] text-stone-500">Ej.: {{ l.examples }}</span>
                </button>
              </li>
            }
          </ol>
        </div>

        <!-- Concentraciones -->
        <div appReveal class="mt-24 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h3 class="text-[clamp(34px,4vw,48px)] text-night">¿EDT o EDP?</h3>
            <p class="mt-4 text-[17px]">
              La concentración indica cuánto aceite aromático lleva el perfume. A más concentración, más
              intensidad y más horas en la piel.
            </p>
          </div>
          <div class="grid gap-5">
            @for (c of concentrations; track c.name; let i = $index) {
              <div class="grid grid-cols-[minmax(0,150px)_1fr] items-center gap-4 sm:grid-cols-[180px_1fr]">
                <div>
                  <p class="font-display text-[22px] leading-tight text-night">{{ c.name }}</p>
                  <p class="text-[13px] text-stone-500">{{ c.pct }} · {{ c.hours }}</p>
                </div>
                <div [appReveal]="i * 120" class="track h-3 overflow-hidden rounded-full bg-cream">
                  <div class="bar h-full rounded-full" [style.width.%]="c.width"></div>
                </div>
              </div>
            }
            <p class="text-[13px] text-stone-500">Valores aproximados: la duración real depende de la piel, el clima y la fragancia.</p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .layer {
      cursor: pointer;
    }
    .layer polygon {
      fill: #e9dcc6;
      stroke: #f7f2ea;
      stroke-width: 2;
      transition: fill 0.5s, transform 0.6s var(--ease-lux);
      transform-origin: 200px 200px;
    }
    .layer text {
      font-family: var(--font-display);
      font-size: 24px;
      font-style: italic;
      fill: #3a2f22;
      pointer-events: none;
      transition: fill 0.5s;
    }
    .layer.on polygon {
      fill: url(#pyr-gold);
      transform: scale(1.03);
    }
    .layer.on text {
      fill: #070605;
    }
    .step {
      width: 100%;
      text-align: left;
      padding: 20px 24px;
      border-radius: 16px;
      border: 1px solid transparent;
      transition: background-color 0.5s, border-color 0.5s, transform 0.5s var(--ease-lux);
    }
    .step.on {
      background: #fffdf9;
      border-color: rgba(212, 166, 70, 0.5);
      transform: translateX(6px);
      box-shadow: 0 20px 40px -30px rgba(90, 68, 36, 0.6);
    }
    /* La barra se llena al aparecer en pantalla */
    .bar {
      background: linear-gradient(90deg, #f3d98a, #d4a646 60%, #9a6b1f);
      transform-origin: left;
      transform: scaleX(0);
      opacity: 1;
      transition: transform 1.4s var(--ease-lux);
      transition-delay: var(--reveal-delay, 0ms);
    }
    .track.is-visible .bar {
      transform: scaleX(1);
    }
  `,
})
export class Guide {
  protected readonly active = signal(0);

  // Capas de la pirámide: puntos del polígono (triángulo con vértice en 200,10 y base de 10 a 390)
  protected readonly layers = [
    {
      id: 'top',
      name: 'Salida',
      points: '200,10 259.4,110 140.6,110',
      labelY: 88,
      time: 'primeros 15 minutos',
      text: 'La primera impresión: notas ligeras y volátiles que se perciben al aplicar el perfume.',
      examples: 'bergamota, limón, menta, pimienta rosa',
    },
    {
      id: 'heart',
      name: 'Corazón',
      points: '137.1,116 262.9,116 324.7,220 75.3,220',
      labelY: 178,
      time: 'de 1 a 4 horas',
      text: 'El carácter de la fragancia. Aparece cuando se evaporan las notas de salida.',
      examples: 'jazmín, rosa, lavanda, especias',
    },
    {
      id: 'base',
      name: 'Fondo',
      points: '71.8,226 328.2,226 390,330 10,330',
      labelY: 288,
      time: 'hasta el final del día',
      text: 'La estela que permanece en la piel: notas densas que fijan todo el perfume.',
      examples: 'sándalo, vainilla, ámbar, pachulí',
    },
  ];

  // Porcentaje de aceite aromático y duración aproximada
  protected readonly concentrations = [
    { name: 'Eau de Cologne', pct: '2–5 %', hours: '~2 h', width: 17 },
    { name: 'Eau de Toilette', pct: '5–15 %', hours: '3–5 h', width: 45 },
    { name: 'Eau de Parfum', pct: '15–20 %', hours: '6–8 h', width: 68 },
    { name: 'Parfum', pct: '20–30 %', hours: '8 h o más', width: 100 },
  ];
}
