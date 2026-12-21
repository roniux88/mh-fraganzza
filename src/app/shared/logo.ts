import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Logo de MH Fraganzza, basado en el diseño nuevo (public/logos/logo-mh-franganzza-original.jpg):
// el monograma "MH" dorado es una imagen recortada del logo con fondo transparente
// (public/logos/logo-mh-monograma.webp), y FRAGANZZA / PERFUMERÍA se escriben con la
// fuente Cinzel en dorado metálico, igual que en el logo (así el texto se ve nítido a
// cualquier tamaño y se escribe bien: el logo original dice "FRANGANZZA").
// Todos los logos, también los anteriores, están en public/logos/.
// Variantes:
//   horizontal → monograma + FRAGANZZA al lado (header). Tamaño con la altura: class="h-12"
//   full       → monograma + FRAGANZZA + PERFUMERÍA debajo (intro, pie). Tamaño con el ancho: class="w-56"
//   icon       → solo el monograma
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block', role: 'img', 'aria-label': 'MH Fraganzza Perfumería' },
  template: `
    @switch (variant()) {
      @case ('horizontal') {
        <span class="flex h-full items-center gap-3">
          <img [src]="monogram" alt="" class="h-full w-auto" />
          <!-- En celulares solo se ve el monograma, para dejar espacio al menú -->
          <span class="h-[60%] w-px bg-gold/50 max-sm:hidden"></span>
          <span class="flex flex-col leading-none max-sm:hidden">
            <span class="word gold-text text-[clamp(15px,1.5vw,19px)] tracking-[0.12em]">FRAGANZZA</span>
            <span class="mt-1 font-brand text-[clamp(8px,0.7vw,9px)] tracking-[0.55em] text-gold/80">PERFUMERÍA</span>
          </span>
        </span>
      }
      @case ('full') {
        <span class="flex flex-col items-center text-center">
          <img [src]="monogram" alt="" class="w-[78%]" />
          <span class="word gold-text mt-[5%] text-[2.1em] leading-none tracking-[0.06em]">FRAGANZZA</span>
          <span class="mt-[5%] flex w-full items-center gap-[4%] text-gold">
            <span class="h-px flex-1 bg-current opacity-80"></span>
            <span class="font-brand text-[0.62em] font-semibold tracking-[0.55em]" style="margin-right: -0.55em">PERFUMERÍA</span>
            <span class="h-px flex-1 bg-current opacity-80"></span>
          </span>
        </span>
      }
      @default {
        <img [src]="monogram" alt="" class="h-full w-auto" />
      }
    }
  `,
  styles: `
    .word {
      font-family: var(--font-brand);
      font-weight: 600;
      /* contorno oscuro sutil, como el relieve de las letras del logo */
      filter: drop-shadow(0 1px 0 rgba(60, 38, 5, 0.9)) drop-shadow(0 0 12px rgba(212, 166, 70, 0.18));
    }
  `,
})
export class Logo {
  readonly variant = input<'full' | 'horizontal' | 'icon'>('horizontal');
  protected readonly monogram = 'logos/logo-mh-monograma.webp';
}
