import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Intro } from './sections/intro';
import { Header } from './sections/header';
import { Hero } from './sections/hero';
import { Marquee } from './sections/marquee';
import { TopSeason } from './sections/top-season';
import { Catalog } from './sections/catalog';
import { Guide } from './sections/guide';
import { Footer } from './sections/footer';
import { QuickView } from './sections/quick-view';

// Componente raíz: no tiene lógica, solo arma la página en orden
@Component({
  selector: 'app-root',
  imports: [Intro, Header, Hero, TopSeason, Marquee, Catalog, Guide, Footer, QuickView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-intro />
    <app-header />
    <main>
      <app-hero />
      <app-top-season />
      <app-marquee />
      <app-catalog />
      <app-guide />
    </main>
    <app-footer />
    <app-quick-view />
  `,
})
export class App {}
