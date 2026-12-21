import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CatalogService } from '../core/catalog.service';
import { Logo } from '../shared/logo';
import { Reveal } from '../shared/reveal';

// Pie de página: llamada a la acción, contacto (WhatsApp y correo) y envíos. Los datos están en store.data.ts
@Component({
  selector: 'app-footer',
  imports: [Logo, Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer id="contacto" class="relative overflow-hidden bg-night text-stone-400">
      <div class="glow" aria-hidden="true"></div>

      <div class="relative mx-auto max-w-[1240px] px-[max(5vw,16px)] pt-[clamp(72px,9vw,120px)] pb-10">
        <!-- Llamada a la acción -->
        <div appReveal class="flex flex-wrap items-end justify-between gap-8 border-b border-gold/20 pb-16">
          <h2 class="max-w-2xl text-[clamp(44px,6vw,80px)] text-ivory">
            ¿Encontraste tu <em class="gold-text font-normal">fragancia</em>?
          </h2>
          <div class="flex flex-wrap gap-3">
            <a [href]="catalog.whatsappLink()" target="_blank" rel="noopener" class="btn-gold">Escríbenos por WhatsApp</a>
            <a [href]="catalog.mailLink()" class="btn-line text-ivory">Enviar un correo</a>
          </div>
        </div>

        <!-- Datos -->
        <div class="grid gap-12 py-16 sm:grid-cols-2 lg:flex lg:justify-between">
          <div appReveal>
            <app-logo variant="full" class="w-60 text-[17px] text-ivory" />
          </div>

          <!-- Contacto: solo WhatsApp y correo -->
          <div appReveal="100">
            <h3 class="mb-5 text-[24px] text-ivory">Contacto</h3>
            <ul class="grid gap-4 text-[15px]">
              <li>
                <a class="contact" [href]="catalog.whatsappLink()" target="_blank" rel="noopener">
                  <svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8L4 20Z" stroke-linejoin="round" />
                    <path d="M9.2 8.6c.2-.5.6-.5.9-.5h.4c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.6l-.5.6c.6 1.1 1.5 2 2.7 2.6l.6-.6c.2-.2.4-.2.6-.1l1.5.6c.3.1.4.3.4.5v.4c0 .4-.2.8-.6 1-.9.4-2.2.3-4-.9a10 10 0 0 1-3-3.3c-.7-1.4-.6-2.3 0-2.8Z" fill="currentColor" stroke="none" />
                  </svg>
                  <span><span class="block text-[13px] text-stone-500">WhatsApp</span><span class="link">{{ s.phone }}</span></span>
                </a>
              </li>
              <li>
                <a class="contact" [href]="catalog.mailLink()">
                  <svg viewBox="0 0 24 24" class="icon" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" />
                  </svg>
                  <span><span class="block text-[13px] text-stone-500">Correo</span><span class="link">{{ s.email }}</span></span>
                </a>
              </li>
            </ul>
          </div>

          <!-- Envíos (tienda virtual: sin dirección física) -->
          <div appReveal="200">
            <h3 class="mb-5 text-[24px] text-ivory">Envíos</h3>
            <ul class="grid gap-3 text-[15px]">
              @for (line of s.shipping; track line) {
                <li class="flex items-baseline gap-3"><span class="gem"></span>{{ line }}</li>
              }
            </ul>
          </div>

          <!-- Redes: aparece cuando haya usuario de Instagram en store.data.ts -->
          @if (s.instagram) {
            <div appReveal="300">
              <h3 class="mb-5 text-[24px] text-ivory">Síguenos</h3>
              <a class="link inline-flex items-center gap-2 text-[15px]" [href]="'https://instagram.com/' + s.instagram" target="_blank" rel="noopener">
                <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
                &#64;{{ s.instagram }}
              </a>
            </div>
          }
        </div>

        <div class="flex flex-wrap justify-between gap-4 border-t border-gold/15 pt-8 text-[13px] text-stone-500">
          <p>© {{ year }} {{ s.name }}. Todos los derechos reservados.</p>
          <p>Tienda virtual · {{ s.location }} · Precios sujetos a cambio y a disponibilidad.</p>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .glow {
      position: absolute;
      left: 50%;
      top: -30%;
      width: 80vw;
      height: 60vw;
      translate: -50% 0;
      background: radial-gradient(closest-side, rgba(212, 166, 70, 0.14), transparent);
      pointer-events: none;
    }
    .link {
      color: #e7e5e4;
      background: linear-gradient(var(--color-gold), var(--color-gold)) left bottom / 0 1px no-repeat;
      transition: background-size 0.5s var(--ease-lux), color 0.3s;
    }
    .link:hover,
    .contact:hover .link {
      color: var(--color-gold-light);
      background-size: 100% 1px;
    }
    .contact {
      display: inline-flex;
      align-items: center;
      gap: 14px;
    }
    .icon {
      width: 40px;
      height: 40px;
      padding: 9px;
      flex-shrink: 0;
      border-radius: 50%;
      color: var(--color-gold);
      border: 1px solid rgba(212, 166, 70, 0.35);
      transition: background-color 0.3s, color 0.3s;
    }
    .contact:hover .icon {
      color: #070605;
      background: var(--color-gold);
    }
    .gem {
      width: 6px;
      height: 6px;
      rotate: 45deg;
      flex-shrink: 0;
      translate: 0 -2px;
      background: var(--color-gold);
    }
  `,
})
export class Footer {
  protected readonly catalog = inject(CatalogService);
  protected readonly s = this.catalog.store;
  protected readonly year = new Date().getFullYear();
}
