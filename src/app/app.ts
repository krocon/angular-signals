import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from './core/theme.service';
import { SearchPalette } from './layout/search-palette';
import { SideNav } from './layout/side-nav';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SearchPalette, SideNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.menu-open]': 'menuOpen()', '(document:keydown.escape)': 'menuOpen.set(false)' },
  template: `
    <a class="skip-link" href="#main">Zum Inhalt springen</a>

    <!-- mobile: compact top bar -->
    <header class="mobile-bar">
      <a routerLink="/" class="mobile-brand" aria-label="Angular Signals – Startseite">
        <img class="brand-logo is-light" src="brand/logo-dark.svg" alt="" aria-hidden="true" width="28" height="32" />
        <img class="brand-logo is-dark" src="brand/logo.svg" alt="" aria-hidden="true" width="28" height="32" />
        <span>Angular Signals</span>
      </a>
      <button type="button" class="bar-btn" (click)="palette().show()" aria-label="Suche öffnen">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      </button>
      <button type="button" class="bar-btn" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="site-nav"
              [attr.aria-label]="menuOpen() ? 'Menü schließen' : 'Menü öffnen'">
        @if (menuOpen()) {
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        } @else {
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        }
      </button>
    </header>

    <div class="shell">
      <!-- primary navigation: icon rail -->
      <nav id="site-nav" class="rail" aria-label="Hauptnavigation">
        <a routerLink="/" class="rail-logo" aria-label="Angular Signals – Startseite" title="Angular Signals">
          <img class="brand-logo is-light" src="brand/logo-dark.svg" alt="" aria-hidden="true" width="30" height="34" />
          <img class="brand-logo is-dark" src="brand/logo.svg" alt="" aria-hidden="true" width="30" height="34" />
        </a>
        <button type="button" class="rail-search" (click)="palette().show()" aria-label="Suche öffnen" [attr.aria-keyshortcuts]="isMac ? 'Meta+K' : 'Control+K'">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <kbd>{{ isMac ? '⌘' : 'Ctrl' }} K</kbd>
        </button>
        <ul class="rail-list">
          <li><a class="rail-item" routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/></svg>
            <span>Start</span></a></li>
          <li><a class="rail-item" routerLink="/katalog" routerLinkActive="is-active" ariaCurrentWhenActive="page" [class.is-active]="onDetail()">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/></svg>
            <span>Katalog</span></a></li>
          <li><a class="rail-item" routerLink="/getting-started" routerLinkActive="is-active" ariaCurrentWhenActive="page">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V5M5 5h11l-2 3.5 2 3.5H5"/></svg>
            <span>Einstieg</span></a></li>
          <li><a class="rail-item" routerLink="/api" routerLinkActive="is-active" ariaCurrentWhenActive="page">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>
            <span>API</span></a></li>
        </ul>
        <button type="button" class="rail-item rail-theme" (click)="theme.toggle()" [attr.aria-label]="theme.isDark() ? 'Helles Farbschema' : 'Dunkles Farbschema'">
          @if (theme.isDark()) {
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M6.7 17.3l-1.4 1.4M18.7 5.3l-1.4 1.4"/></svg>
            <span>Hell</span>
          } @else {
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7Z"/></svg>
            <span>Dunkel</span>
          }
        </button>
      </nav>

      <!-- section navigation -->
      <app-side-nav class="secnav" />

      <div class="content">
        <main id="main" tabindex="-1">
          <router-outlet />
        </main>
        <footer class="site-footer">
          <p>Lernseite zu Angular Signals und <a href="https://github.com/DDtMM/angular-signal-generators" target="_blank" rel="noopener">angular-signal-generators</a>.
             Inhalte geprüft gegen <code>&#64;angular/core 22.3.3</code> und <code>&#64;ddtmm/angular-signal-generators 4.2.0</code>.</p>
          <nav aria-label="Fußzeile">
            <a href="https://angular.dev/guide/signals" target="_blank" rel="noopener">angular.dev ↗</a>
            <a href="https://krocon.de" target="_blank" rel="noopener">Impressum ↗</a>
          </nav>
        </footer>
      </div>
    </div>

    <app-search-palette />
  `,
})
export class App {
  readonly theme = inject(ThemeService);
  readonly palette = viewChild.required(SearchPalette);
  readonly menuOpen = signal(false);
  readonly onDetail = signal(false);
  readonly isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  constructor() {
    // anchor jumps leave a little air above the heading (and clear the mobile bar)
    inject(ViewportScroller).setOffset(() => [0, innerWidth < 900 ? 72 : 24]);
    inject(Router).events.subscribe(e => {
      if (e instanceof NavigationEnd) {
        this.menuOpen.set(false);
        this.onDetail.set(e.urlAfterRedirects.startsWith('/signal/'));
      }
    });
  }
}
