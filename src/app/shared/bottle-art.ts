import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BottleArt as Art } from '../core/perfume.models';

// Ilustración de un frasco de perfume: ocupa el lugar de la foto mientras no la tengas.
// La forma y los colores salen solos de la familia y el id del perfume (ver artFor en perfume-excel.ts).
@Component({
  selector: 'app-bottle-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <svg viewBox="0 0 300 340" class="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <!-- Líquido: degradado vertical del color claro al oscuro -->
        <linearGradient [attr.id]="ids.liquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" [attr.stop-color]="art().liquid[0]" />
          <stop offset="1" [attr.stop-color]="art().liquid[1]" />
        </linearGradient>
        <!-- Brillo del cristal: luz desde la izquierda -->
        <linearGradient [attr.id]="ids.glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity=".55" />
          <stop offset=".22" stop-color="#fff" stop-opacity=".12" />
          <stop offset=".6" stop-color="#fff" stop-opacity="0" />
          <stop offset="1" stop-color="#000" stop-opacity=".25" />
        </linearGradient>
        <!-- Sombra en el suelo -->
        <radialGradient [attr.id]="ids.floor">
          <stop offset="0" stop-color="#000" stop-opacity=".35" />
          <stop offset="1" stop-color="#000" stop-opacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="150" cy="320" rx="105" ry="14" [attr.fill]="url(ids.floor)" />

      @switch (art().shape) {
        @case ('tower') {
          <rect x="124" y="50" width="52" height="56" rx="4" [attr.fill]="art().cap" />
          <rect x="124" y="50" width="52" height="56" rx="4" [attr.fill]="url(ids.glass)" />
          <rect x="136" y="104" width="28" height="16" fill="#d9c9a8" />
          <rect x="108" y="118" width="84" height="196" rx="8" [attr.fill]="url(ids.liquid)" />
          <rect x="108" y="118" width="84" height="196" rx="8" [attr.fill]="url(ids.glass)" stroke="#fff" stroke-opacity=".45" stroke-width="2" />
          <rect x="116" y="130" width="8" height="160" rx="4" fill="#fff" opacity=".28" />
        }
        @case ('square') {
          <rect x="118" y="86" width="64" height="52" rx="6" [attr.fill]="art().cap" />
          <rect x="118" y="86" width="64" height="52" rx="6" [attr.fill]="url(ids.glass)" />
          <rect x="134" y="136" width="32" height="16" fill="#d9c9a8" />
          <rect x="84" y="150" width="132" height="164" rx="16" [attr.fill]="url(ids.liquid)" />
          <rect x="84" y="150" width="132" height="164" rx="16" [attr.fill]="url(ids.glass)" stroke="#fff" stroke-opacity=".45" stroke-width="2" />
          <rect x="96" y="164" width="10" height="134" rx="5" fill="#fff" opacity=".28" />
        }
        @case ('round') {
          <rect x="120" y="58" width="60" height="70" rx="12" [attr.fill]="art().cap" />
          <rect x="120" y="58" width="60" height="70" rx="12" [attr.fill]="url(ids.glass)" />
          <rect x="136" y="126" width="28" height="22" fill="#d9c9a8" />
          <circle cx="150" cy="230" r="86" [attr.fill]="url(ids.liquid)" />
          <circle cx="150" cy="230" r="86" [attr.fill]="url(ids.glass)" stroke="#fff" stroke-opacity=".45" stroke-width="2" />
          <path d="M92 196Q98 170 120 158" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".32" />
        }
        @case ('flask') {
          <rect x="128" y="40" width="44" height="76" rx="22" [attr.fill]="art().cap" />
          <rect x="128" y="40" width="44" height="76" rx="22" [attr.fill]="url(ids.glass)" />
          <rect x="138" y="112" width="24" height="20" fill="#d9c9a8" />
          <path [attr.d]="flask" [attr.fill]="url(ids.liquid)" />
          <path [attr.d]="flask" [attr.fill]="url(ids.glass)" stroke="#fff" stroke-opacity=".45" stroke-width="2" />
          <path d="M84 230Q86 186 116 160" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".3" />
        }
      }

      <!-- Etiqueta discreta con la concentración (EDP / EDT) -->
      <rect x="122" [attr.y]="labelY()" width="56" height="24" rx="2" fill="#fffaf2" opacity=".88" />
      <line x1="130" [attr.y1]="labelY() + 6" x2="170" [attr.y2]="labelY() + 6" stroke="#d4a646" stroke-width="1" />
      <text x="150" [attr.y]="labelY() + 18" text-anchor="middle" font-size="9" letter-spacing="2" fill="#3a2f22"
        font-family="'Cormorant Garamond', Georgia, serif" font-weight="600">{{ tag() }}</text>
    </svg>
  `,
})
export class BottleArt {
  readonly art = input.required<Art>();
  readonly tag = input('EDP'); // texto corto de la etiqueta
  readonly key = input('x'); // identificador único para los degradados

  protected readonly flask =
    'M126 130H174Q182 130 184 140Q238 168 238 238Q238 314 150 314Q62 314 62 238Q62 168 116 140Q118 130 126 130Z';

  // Altura de la etiqueta según la forma del frasco
  protected readonly labelY = computed(() => ({ tower: 222, square: 228, round: 226, flask: 232 })[this.art().shape]);

  protected get ids() {
    const k = this.key();
    return { liquid: `liq-${k}`, glass: `glass-${k}`, floor: `floor-${k}` };
  }

  protected url(id: string): string {
    return `url(#${id})`;
  }
}
