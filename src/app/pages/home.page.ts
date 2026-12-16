import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CATEGORIES, ENTRIES } from '../content';
import { EMPTY_FILTER, filterEntries } from '../core/catalog';
import { PrefsService } from '../core/prefs.service';
import { EntryCard } from '../shared/entry-card';
import { lang, tr } from '../core/i18n';
import { DEMOS } from '../demos/registry';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, EntryCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="hero">
      <div class="container">
        <p class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span>{{ total }} Signals &amp; Utilities · {{ demoCount }} {{ tr('Live-Demos', 'live demos') }} · {{ marbleCount }} {{ tr('Zeitstrahlen', 'timelines') }}</p>
        <h1 class="hero-title">Angular <span class="accent">Signals</span><br>{{ tr('verstehen, ausprobieren & nachschlagen.', 'understand, try out & look up.') }}</h1>
        @if (lang() === 'en') {
          <p class="hero-lead">Every function with a <strong>real live demo</strong>, copy-ready code, signal flow and – where time matters – an <strong>interactive timeline</strong>. From <code>signal()</code> to <code>debounceSignal()</code>.</p>
        } @else {
          <p class="hero-lead">Jede Funktion mit <strong>echter Live-Demo</strong>, Code zum Kopieren, Signal-Fluss und – wo Zeit eine Rolle spielt – einem <strong>interaktiven Zeitstrahl</strong>. Von <code>signal()</code> bis <code>debounceSignal()</code>.</p>
        }
        <form class="hero-search" role="search" (submit)="submit($event)">
          <label for="hero-q" class="sr-only">{{ tr('Signals durchsuchen', 'Search signals') }}</label>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input id="hero-q" type="search" [placeholder]="tr('z. B. form, debounce, undo, validateAsync, rxjs …', 'e.g. form, debounce, undo, validateAsync, rxjs …')" [value]="q()" (input)="q.set($any($event.target).value)" autocomplete="off">
          <button type="submit" class="btn">{{ tr('Suchen', 'Search') }}</button>
        </form>
        @if (q()) {
          <p class="hero-hint">{{ hits().length }} {{ tr('Treffer', 'results') }} – <a [routerLink]="['/katalog']" [queryParams]="{ q: q() }">{{ tr('alle im Katalog ansehen', 'see all in the catalog') }}</a></p>
        }
        <div class="quick-row" [attr.aria-label]="tr('Schnelleinstieg', 'Quick start')">
          <a class="quick-chip" routerLink="/signal/computed">computed</a>
          <a class="quick-chip" routerLink="/signal/form">form</a>
          <a class="quick-chip" routerLink="/signal/validateAsync">validateAsync</a>
          <a class="quick-chip" routerLink="/signal/debounceSignal">debounceSignal</a>
          <a class="quick-chip" routerLink="/signal/linkedSignal">linkedSignal</a>
          <a class="quick-chip" routerLink="/getting-started">Getting Started →</a>
        </div>
      </div>
    </section>

    @if (q()) {
      <section class="container section">
        <h2 class="section-title">{{ tr('Treffer für „', 'Results for “') }}{{ q() }}{{ tr('“', '”') }}</h2>
        <div class="card-grid">@for (e of hits(); track e.id) { <app-entry-card [entry]="e" /> }</div>
      </section>
    }

    @if (prefs.favorites().length || prefs.recent().length) {
      <section class="container section personal">
        @if (prefs.favorites().length) {
          <div>
            <h2 class="section-title">★ {{ tr('Favoriten', 'Favourites') }}</h2>
            <div class="mini-list">@for (e of prefs.favorites(); track e.id) { <a class="mini-link" [routerLink]="['/signal', e.id]"><code>{{ e.name }}</code></a> }</div>
          </div>
        }
        @if (prefs.recent().length) {
          <div>
            <h2 class="section-title">{{ tr('Zuletzt angesehen', 'Recently viewed') }} <button type="button" class="link-btn" (click)="prefs.clearRecent()">{{ tr('leeren', 'clear') }}</button></h2>
            <div class="mini-list">@for (e of prefs.recent(); track e.id) { <a class="mini-link" [routerLink]="['/signal', e.id]"><code>{{ e.name }}</code></a> }</div>
          </div>
        }
      </section>
    }

    <section class="container section">
      <h2 class="section-title">{{ tr('Kategorien', 'Categories') }}</h2>
      <div class="cat-grid">
        @for (c of categories; track c.id) {
          <a class="cat-card" [routerLink]="['/katalog']" [queryParams]="{ cat: c.id }">
            <span class="cat-glyph" aria-hidden="true">{{ c.glyph }}</span>
            <span class="cat-name">{{ c.label }} <span class="cat-count">{{ countFor(c.id) }}</span></span>
            <span class="cat-desc">{{ c.description }}</span>
          </a>
        }
      </div>
    </section>

    @for (c of categories; track c.id) {
      <section class="container section" [attr.aria-labelledby]="'h-' + c.id">
        <div class="section-head">
          <h2 class="section-title" [id]="'h-' + c.id"><span class="cat-glyph sm" aria-hidden="true">{{ c.glyph }}</span>{{ c.label }}</h2>
          <a class="section-more" [routerLink]="['/katalog']" [queryParams]="{ cat: c.id }">{{ tr('Im Katalog filtern', 'Filter in the catalog') }} →</a>
        </div>
        <div class="card-grid">
          @for (e of byCat(c.id); track e.id) { <app-entry-card [entry]="e" /> }
        </div>
      </section>
    }
  `,
})
export class HomePage {
  readonly prefs = inject(PrefsService);
  private readonly router = inject(Router);
  readonly categories = CATEGORIES;
  readonly total = ENTRIES.length;
  readonly demoCount = ENTRIES.filter(e => e.id in DEMOS).length;
  readonly marbleCount = ENTRIES.filter(e => e.demo.marble).length;
  readonly q = signal('');
  readonly lang = lang;
  readonly tr = tr;
  readonly hits = computed(() => filterEntries({ ...EMPTY_FILTER, query: this.q() }));

  countFor(id: string) {
    return ENTRIES.filter(e => e.category === id).length;
  }
  byCat(id: string) {
    return ENTRIES.filter(e => e.category === id);
  }
  submit(e: Event) {
    e.preventDefault();
    this.router.navigate(['/katalog'], { queryParams: { q: this.q() || null } });
  }
}
