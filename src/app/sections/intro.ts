import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Logo } from '../shared/logo';

// Clave para mostrar la intro solo la primera vez en cada visita (sesión del navegador)
const SEEN_KEY = 'mh-intro-seen';

// Pantalla de bienvenida: el logo aparece con un destello dorado y luego el telón sube.
@Component({
  selector: 'app-intro',
  imports: [Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="curtain" [class.leaving]="leaving()" aria-hidden="true">
        <app-logo variant="full" class="logo w-[min(78vw,400px)] text-[clamp(18px,4vw,26px)] text-ivory" />
        <span class="line"></span>
      </div>
    }
  `,
  styles: `
    .curtain {
      position: fixed;
      inset: 0;
      z-index: 100;
      display: grid;
      place-items: center;
      align-content: center;
      gap: 28px;
      background: radial-gradient(circle at 50% 45%, #1a140a, #070605 70%);
      transition: transform 1.1s var(--ease-lux), opacity 1.1s var(--ease-lux);
    }
    .curtain.leaving {
      transform: translateY(-100%);
      opacity: 0.6;
    }
    .logo {
      animation: logo-in 1.6s var(--ease-lux) both;
    }
    .line {
      height: 1px;
      width: 180px;
      background: linear-gradient(90deg, transparent, #d4a646, transparent);
      animation: line-in 1.4s 0.4s var(--ease-lux) both;
    }
    @keyframes logo-in {
      from { opacity: 0; transform: scale(0.92); filter: blur(12px); }
      to   { opacity: 1; transform: none; filter: none; }
    }
    @keyframes line-in {
      from { transform: scaleX(0); }
      to   { transform: scaleX(1); }
    }
  `,
})
export class Intro {
  protected readonly visible = signal(this.shouldShow());
  protected readonly leaving = signal(false);

  constructor() {
    if (!this.visible()) return;
    document.documentElement.style.overflow = 'hidden'; // sin scroll mientras está el telón
    setTimeout(() => this.leaving.set(true), 1900);
    setTimeout(() => {
      this.visible.set(false);
      document.documentElement.style.overflow = '';
    }, 3000);
  }

  private shouldShow(): boolean {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return false;
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Si el navegador bloquea el almacenamiento, simplemente se muestra
    }
    return true;
  }
}
