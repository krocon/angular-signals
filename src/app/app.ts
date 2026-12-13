import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ENTRIES } from './content';
import { ThemeService } from './core/theme.service';
import { SearchPalette } from './layout/search-palette';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SearchPalette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Zum Inhalt springen</a>
    <div class="ambient" aria-hidden="true"><span class="orb orb-1"></span><span class="orb orb-2"></span><span class="grid-wash"></span></div>

    <header class="site-header">
      <div class="header-inner">
        <a routerLink="/" class="brand" aria-label="Angular Signals – Startseite">
          <img class="brand-logo is-light" src="brand/logo-dark.svg" alt="" aria-hidden="true" width="32" height="36" />
          <img class="brand-logo is-dark" src="brand/logo.svg" alt="" aria-hidden="true" width="32" height="36" />
          <span class="brand-text"><strong>Angular Signals</strong><small>Live-Labor &amp; Referenz</small></span>
        </a>
        <nav class="main-nav" aria-label="Hauptnavigation">
          <a routerLink="/katalog" routerLinkActive="is-active">Katalog</a>
          <a routerLink="/getting-started" routerLinkActive="is-active">Getting Started</a>
          <a routerLink="/api" routerLinkActive="is-active">API-Referenz</a>
        </nav>
        <button type="button" class="search-trigger" (click)="palette().show()" aria-label="Suche öffnen (Taste /)">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <span class="search-trigger-text">{{ count }} Signals durchsuchen …</span>
          <kbd>/</kbd>
        </button>
        <button type="button" class="icon-btn" (click)="theme.toggle()" [attr.aria-label]="theme.isDark() ? 'Helles Farbschema' : 'Dunkles Farbschema'"
                [title]="theme.isDark() ? 'Hell' : 'Dunkel'">
          @if (theme.isDark()) {
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M6.7 17.3l-1.4 1.4M18.7 5.3l-1.4 1.4"/></svg>
          } @else {
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7Z"/></svg>
          }
        </button>
      </div>
    </header>

    <main id="main" tabindex="-1">
      <router-outlet />
    </main>

    <footer class="site-footer">
      <div class="footer-inner">
        <p>Lernseite zu Angular Signals und <a href="https://github.com/DDtMM/angular-signal-generators" target="_blank" rel="noopener">angular-signal-generators</a>.
           Inhalte geprüft gegen <code>&#64;angular/core 22.3.3</code> und <code>&#64;ddtmm/angular-signal-generators 4.2.0</code>.</p>
        <nav aria-label="Fußzeile">
          <a routerLink="/getting-started">Getting Started</a>
          <a routerLink="/api">API-Referenz</a>
          <a href="https://angular.dev/guide/signals" target="_blank" rel="noopener">angular.dev ↗</a>
          <a href="https://krocon.de" target="_blank" rel="noopener">Impressum ↗</a>
        </nav>
      </div>
    </footer>

    <app-search-palette />
  `,
})
export class App {
  readonly theme = inject(ThemeService);
  readonly palette = viewChild.required(SearchPalette);
  readonly count = ENTRIES.length;
}
