import { Directive, ElementRef, inject } from '@angular/core';

// Directiva: inclina el elemento en 3D siguiendo el ratón y mueve un reflejo de luz.
// Escribe las variables CSS --rx, --ry (giro) y --mx, --my (posición del reflejo);
// el componente decide cómo usarlas en su CSS. En pantallas táctiles no hace nada.
@Directive({
  selector: '[appTilt]',
  host: {
    '(pointermove)': 'onMove($event)',
    '(pointerleave)': 'reset()',
  },
})
export class Tilt {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  // Solo con ratón y si el usuario no pidió menos movimiento
  private readonly enabled =
    matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;

  protected onMove(event: PointerEvent): void {
    if (!this.enabled) return;
    const rect = this.el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width; // 0 (izquierda) → 1 (derecha)
    const y = (event.clientY - rect.top) / rect.height;
    const style = this.el.style;
    style.setProperty('--ry', `${(x - 0.5) * 10}deg`);
    style.setProperty('--rx', `${(0.5 - y) * 8}deg`);
    style.setProperty('--mx', `${x * 100}%`);
    style.setProperty('--my', `${y * 100}%`);
  }

  protected reset(): void {
    const style = this.el.style;
    style.setProperty('--rx', '0deg');
    style.setProperty('--ry', '0deg');
  }
}
