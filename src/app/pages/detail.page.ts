import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, Type, afterNextRender, computed, effect, inject, input, signal, untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { ENTRIES } from '../content';
import { categoryOf, conceptLabel, entryById, useCaseLabel } from '../core/catalog';
import { PrefsService } from '../core/prefs.service';
import { lang, tr } from '../core/i18n';
import { DEMOS } from '../demos/registry';
import { CodeBlock } from '../shared/code-block';
import { EntryCard } from '../shared/entry-card';
import { MdPipe } from '../shared/md.pipe';
import { NotFoundPage } from './not-found.page';

@Component({
  selector: 'app-detail-page',
  imports: [RouterLink, NgComponentOutlet, CodeBlock, EntryCard, MdPipe, NotFoundPage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (entry(); as e) {
      <div class="page detail">
        <div class="detail-layout">
          <article class="detail-main">
            <header class="docs-hero">
              <nav class="docs-breadcrumb" [attr.aria-label]="tr('Brotkrumen', 'Breadcrumb')">
                <a routerLink="/katalog" [queryParams]="{ cat: e.category }">{{ cat()!.label }}</a>
              </nav>
              <h1 class="docs-title">{{ e.name }}</h1>
              <p class="docs-lead" [innerHTML]="e.summary | md"></p>
              <div class="hero-actions">
                <button type="button" class="hero-icon" [class.is-on]="fav()" (click)="prefs.toggleFavorite(e.id)" [attr.aria-pressed]="fav()"
                        [attr.aria-label]="fav() ? tr('Aus Favoriten entfernen', 'Remove from favourites') : tr('Merken', 'Save')" [title]="fav() ? tr('Gemerkt', 'Saved') : tr('Merken', 'Save')">
                  <svg viewBox="0 0 24 24" width="18" height="18" [attr.fill]="fav() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>
                </button>
                <button type="button" class="hero-icon" [class.is-on]="shared()" (click)="share()" [attr.aria-label]="tr('Link zu dieser Seite kopieren', 'Copy link to this page')" [title]="shared() ? tr('Link kopiert', 'Link copied') : tr('Link teilen', 'Share link')">
                  @if (shared()) {
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
                  } @else {
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/></svg>
                  }
                </button>
                <span class="sr-only" aria-live="polite">{{ shared() ? tr('Link kopiert', 'Link copied') : '' }}</span>
              </div>
            </header>
            <app-code-block class="import-block" [code]="importLine()" lang="ts" label="Import" />

            <section id="demo" class="demo-shell" [attr.aria-label]="tr('Interaktives Beispiel', 'Interactive example')">
              <div class="demo-tabs" role="tablist" [attr.aria-label]="tr('Ansicht', 'View')">
                <button type="button" role="tab" id="tab-demo" aria-controls="panel-demo" [attr.aria-selected]="view() === 'demo'"
                        [attr.tabindex]="view() === 'demo' ? 0 : -1" (click)="view.set('demo')" (keydown)="tabKey($event)">
                  <span class="live-dot" aria-hidden="true"></span> Demo
                </button>
                <button type="button" role="tab" id="tab-code" aria-controls="panel-code" [attr.aria-selected]="view() === 'code'"
                        [attr.tabindex]="view() === 'code' ? 0 : -1" (click)="view.set('code')" (keydown)="tabKey($event)">
                  &lt;/&gt; Code
                </button>
                <span class="demo-tabs-spacer"></span>
                <a class="demo-ext" href="https://angular.dev/playground" target="_blank" rel="noopener">Angular Playground ↗</a>
              </div>
              <div id="panel-demo" role="tabpanel" aria-labelledby="tab-demo" class="demo-panel" [hidden]="view() !== 'demo'">
                @if (demo(); as cmp) {
                  <ng-container *ngComponentOutlet="cmp" />
                } @else {
                  <p class="demo-loading">{{ tr('Demo wird geladen …', 'Loading demo …') }}</p>
                }
              </div>
              <div id="panel-code" role="tabpanel" aria-labelledby="tab-code" class="demo-panel code-panel" [hidden]="view() !== 'code'">
                <app-code-block [code]="e.code.ts" lang="ts" label="TypeScript" />
                <app-code-block [code]="e.code.html" lang="html" [label]="tr('HTML-Template', 'HTML template')" />
                <p class="demo-note">{{ tr('Der Code zeigt den Kern der Demo. Die Live-Demo nutzt dieselben Aufrufe und ergänzt nur Anzeige-Elemente wie Verlauf, Signal-Fluss und Zeitstrahl.', 'The code shows the core of the demo. The live demo uses the same calls and only adds display elements such as history, signal flow and timeline.') }}</p>
              </div>
            </section>

            <section id="zweck" class="doc-section">
              <h2>{{ tr('Zweck & typische Verwendung', 'Purpose & typical usage') }}</h2>
              @for (p of e.purpose; track $index) { <p [innerHTML]="p | md"></p> }
            </section>

            <section id="api" class="doc-section">
              <h2>{{ tr('API-Signatur', 'API signature') }}</h2>
              @for (s of e.signatures; track $index) {
                <app-code-block [code]="s.code" lang="ts" [label]="s.label || tr('Signatur', 'Signature')" />
              }
              <div class="table-wrap">
                <table class="param-table">
                  <caption class="sr-only">{{ tr('Parameter von', 'Parameters of') }} {{ e.name }}</caption>
                  <thead><tr><th scope="col">{{ tr('Parameter', 'Parameter') }}</th><th scope="col">{{ tr('Typ', 'Type') }}</th><th scope="col">{{ tr('Beschreibung', 'Description') }}</th></tr></thead>
                  <tbody>
                    @for (p of e.params; track p.name) {
                      <tr><td><code>{{ p.name }}</code>@if (p.optional) {<span class="opt">optional</span>}</td><td><code class="type">{{ p.type }}</code></td><td [innerHTML]="p.description | md"></td></tr>
                    }
                    <tr class="returns"><td><strong>{{ tr('Rückgabe', 'Returns') }}</strong></td><td><code class="type">{{ e.returns.type }}</code></td><td [innerHTML]="e.returns.description | md"></td></tr>
                  </tbody>
                </table>
              </div>
              <p class="doc-meta"><a routerLink="/api" [fragment]="'api-' + e.id">→ {{ tr('In der API-Referenz ansehen', 'View in the API reference') }}</a></p>
            </section>

            <section id="io" class="doc-section">
              <h2>{{ tr('Eingabe & Ausgabe in der Demo', 'Input & output in the demo') }}</h2>
              <div class="io-grid">
                <div class="io-col">
                  <h3>{{ tr('Eingabe', 'Input') }}</h3>
                  <dl>@for (i of e.inputs; track i.name) { <dt><code>{{ i.name }}</code> <span class="type">{{ i.type }}</span></dt><dd [innerHTML]="i.description | md"></dd> }</dl>
                </div>
                <div class="io-arrow" aria-hidden="true">→</div>
                <div class="io-col">
                  <h3>{{ tr('Ausgabe', 'Output') }}</h3>
                  <dl>@for (o of e.outputs; track o.name) { <dt><code>{{ o.name }}</code> <span class="type">{{ o.type }}</span></dt><dd [innerHTML]="o.description | md"></dd> }</dl>
                </div>
              </div>
            </section>

            <section id="wann" class="doc-section">
              <h2>{{ tr('Wann ist das nützlich?', 'When is it useful?') }}</h2>
              <ul class="bullets">@for (w of e.whenUseful; track $index) { <li [innerHTML]="w | md"></li> }</ul>
            </section>

            <section id="aenderung" class="doc-section">
              <h2>{{ tr('Was passiert bei einer Änderung?', 'What happens on a change?') }}</h2>
              <p class="callout" [innerHTML]="e.onChange | md"></p>
            </section>

            <section id="stolperstellen" class="doc-section">
              <h2>{{ tr('Häufige Stolperstellen', 'Common pitfalls') }}</h2>
              <ul class="bullets warn">@for (w of e.pitfalls; track $index) { <li [innerHTML]="w | md"></li> }</ul>
            </section>

            @if (e.comparison?.length) {
              <section id="vergleich" class="doc-section">
                <h2>{{ tr('Vergleich', 'Comparison') }}</h2>
                <div class="compare-grid">
                  @for (c of e.comparison; track $index) {
                    <div class="compare-card" [id]="'vergleich-' + $index">
                      <span class="compare-kind">{{ compareLabel(c.kind) }}</span>
                      <h3>{{ c.title }}</h3>
                      <p [innerHTML]="c.text | md"></p>
                      @if (c.code) { <app-code-block [code]="c.code" lang="ts" [label]="tr('Zum Vergleich', 'For comparison')" /> }
                    </div>
                  }
                </div>
              </section>
            }

            <section id="kompatibilitaet" class="doc-section">
              <h2>{{ tr('Kompatibilität', 'Compatibility') }}</h2>
              <dl class="compat">
                <dt>{{ tr('Paket', 'Package') }}</dt><dd><code>{{ e.compatibility.package }}</code></dd>
                <dt>{{ tr('Geprüft mit', 'Verified with') }}</dt><dd><code>{{ e.compatibility.verifiedWith }}</code></dd>
                <dt>{{ tr('Angabe', 'Statement') }}</dt><dd [innerHTML]="e.compatibility.statement | md"></dd>
                <dt>{{ tr('Quelle', 'Source') }}</dt><dd>{{ e.compatibility.source }}</dd>
                <dt>{{ tr('Einordnung', 'Classification') }}</dt>
                <dd>
                  <ul class="tag-list" [attr.aria-label]="tr('Einordnung', 'Classification')">
                    @for (u of e.useCases; track u) { <li><a class="tag tag-link" routerLink="/katalog" [queryParams]="{ use: u }">{{ useCase(u) }}</a></li> }
                    @for (c of e.concepts; track c) { <li><a class="tag tag-link is-concept" routerLink="/katalog" [queryParams]="{ concept: c }">{{ concept(c) }}</a></li> }
                  </ul>
                </dd>
                <dt>Tags</dt>
                <dd><ul class="tag-list" aria-label="Tags">@for (t of e.tags; track t) { <li><a class="tag tag-link" routerLink="/katalog" [queryParams]="{ q: t }">{{ t }}</a></li> }</ul></dd>
              </dl>
            </section>

            <section id="links" class="doc-section">
              <h2>{{ tr('Weiterführend', 'Further reading') }}</h2>
              <ul class="link-list">
                @for (l of e.links; track l.url) { <li><a [href]="l.url" target="_blank" rel="noopener">{{ l.label }} ↗</a></li> }
              </ul>
            </section>

            <section id="verwandt" class="doc-section">
              <h2>{{ tr('Verwandte Funktionen', 'Related functions') }}</h2>
              <div class="card-grid compact">@for (r of related(); track r.id) { <app-entry-card [entry]="r" /> }</div>
            </section>

            <nav class="pager" [attr.aria-label]="tr('Vorheriger und nächster Eintrag', 'Previous and next entry')">
              @if (prev(); as p) { <a class="pager-link" [routerLink]="['/signal', p.id]"><span>← {{ tr('Vorheriger', 'Previous') }}</span><code>{{ p.name }}</code></a> } @else { <span></span> }
              @if (next(); as n) { <a class="pager-link is-next" [routerLink]="['/signal', n.id]"><span>{{ tr('Nächster', 'Next') }} →</span><code>{{ n.name }}</code></a> }
            </nav>
          </article>

          <aside class="toc-aside" aria-labelledby="toc-title">
            <p id="toc-title" class="toc-title">{{ tr('Auf dieser Seite', 'On this page') }}</p>
            <ul class="toc">
              @for (s of toc(); track s.id) {
                <li [class.is-nested]="s.level === 2">
                  <a [routerLink]="[]" [fragment]="s.id" queryParamsHandling="preserve" [class.is-active]="activeSection() === s.id"
                     [attr.aria-current]="activeSection() === s.id ? 'location' : null">{{ s.label }}</a>
                </li>
              }
            </ul>
            <a class="toc-top" href="#" (click)="toTop($event)">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>
              {{ tr('Zurück nach oben', 'Back to top') }}
            </a>
          </aside>
        </div>
      </div>
    } @else {
      <app-not-found-page />
    }
  `,
})
export class DetailPage {
  readonly prefs = inject(PrefsService);
  private readonly title = inject(Title);
  readonly id = input.required<string>();
  readonly entry = computed(() => entryById(this.id()));
  readonly cat = computed(() => (this.entry() ? categoryOf(this.entry()!.category) : undefined));
  readonly importLine = computed(() => {
    const e = this.entry();
    if (!e) return '';
    const symbols = e.importSymbols?.length ? e.importSymbols.join(', ') : e.name;
    return `import { ${symbols} } from '${e.importPath}';`;
  });
  readonly activeSection = signal('demo');
  readonly fav = computed(() => this.prefs.isFavorite(this.id()));
  readonly related = computed(() => (this.entry()?.related ?? []).map(entryById).filter(e => !!e));
  readonly index = computed(() => ENTRIES.findIndex(e => e.id === this.id()));
  readonly prev = computed(() => ENTRIES[this.index() - 1]);
  readonly next = computed(() => ENTRIES[this.index() + 1]);
  readonly useCase = useCaseLabel;
  readonly concept = conceptLabel;
  compareLabel(kind: 'angular' | 'rxjs' | 'reactive-forms') {
    if (kind === 'rxjs') return tr('RxJS-Muster', 'RxJS pattern');
    if (kind === 'reactive-forms') return 'Reactive Forms';
    return tr('Angular-Bordmittel', 'Built into Angular');
  }
  readonly view = signal<'demo' | 'code'>('demo');
  readonly demo = signal<Type<unknown> | null>(null);
  readonly shared = signal(false);
  readonly tr = tr;

  readonly toc = computed(() => {
    const e = this.entry();
    const items: { id: string; label: string; level: 1 | 2 }[] = [{ id: 'demo', label: tr('Live-Demo', 'Live demo'), level: 1 }];
    if (e?.demo.marble) items.push({ id: 'marble-title', label: tr('Zeitstrahl', 'Timeline'), level: 2 });
    items.push(
      { id: 'zweck', label: tr('Zweck & Verwendung', 'Purpose & usage'), level: 1 },
      { id: 'api', label: tr('API-Signatur', 'API signature'), level: 1 },
      { id: 'io', label: tr('Eingabe & Ausgabe', 'Input & output'), level: 1 },
      { id: 'wann', label: tr('Wann ist das nützlich?', 'When is it useful?'), level: 1 },
      { id: 'aenderung', label: tr('Was passiert bei einer Änderung?', 'What happens on a change?'), level: 1 },
      { id: 'stolperstellen', label: tr('Häufige Stolperstellen', 'Common pitfalls'), level: 1 },
    );
    if (e?.comparison?.length) {
      items.push({ id: 'vergleich', label: tr('Vergleich', 'Comparison'), level: 1 });
      e.comparison.forEach((c, i) => items.push({ id: 'vergleich-' + i, label: c.title, level: 2 }));
    }
    items.push(
      { id: 'kompatibilitaet', label: tr('Kompatibilität', 'Compatibility'), level: 1 },
      { id: 'links', label: tr('Weiterführend', 'Further reading'), level: 1 },
      { id: 'verwandt', label: tr('Verwandte Funktionen', 'Related functions'), level: 1 },
    );
    return items;
  });

  readonly category = categoryOf;

  constructor() {
    // scrollspy: the active entry is the last section whose top has passed the upper fifth of the viewport
    let raf = 0;
    const spy = () => {
      raf = 0;
      const line = Math.min(160, innerHeight * 0.2);
      let current = this.toc()[0]?.id ?? '';
      for (const item of this.toc()) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top - line <= 0) current = item.id;
      }
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = this.toc().at(-1)?.id ?? current;
      this.activeSection.set(current);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(spy); };
    afterNextRender(() => {
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll, { passive: true });
      spy();
    });
    inject(DestroyRef).onDestroy(() => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    });

    effect(() => {
      const e = this.entry();
      if (!e) return;
      untracked(() => {
        this.title.setTitle(`${e.name} · Angular Signals`);
        this.prefs.markVisited(e.id);
        this.view.set('demo');
        this.demo.set(null);
      });
      const loader = DEMOS[e.id];
      if (!loader) this.scrollToFragment();
      loader?.().then(cmp => {
        if (this.entry()?.id !== e.id) return;
        this.demo.set(cmp);
        // the lazy demo changes the page height, so the router's anchor jump on a direct load lands too early
        this.scrollToFragment();
      });
    });
  }

  tabKey(ev: KeyboardEvent) {
    if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
    ev.preventDefault();
    const nextView = this.view() === 'demo' ? 'code' : 'demo';
    this.view.set(nextView);
    document.getElementById('tab-' + nextView)?.focus();
  }

  private readonly router = inject(Router);

  private scrollToFragment() {
    const fragment = this.router.parseUrl(this.router.url).fragment;
    if (!fragment) return;
    // instant jump (smooth scrolling needs animation frames, which a direct load does not always get),
    // repeated once in case the demo's timeline grows after its first render
    const jump = () => {
      const el = document.getElementById(fragment);
      if (!el) return;
      const offset = innerWidth < 900 ? 72 : 24; // same offset as the router's anchor scrolling (App)
      scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: 'instant' });
    };
    setTimeout(jump, 0);
    setTimeout(jump, 350);
  }

  toTop(ev: Event) {
    ev.preventDefault();
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }

  async share() {
    await navigator.clipboard?.writeText(location.href).catch(() => undefined);
    this.shared.set(true);
    setTimeout(() => this.shared.set(false), 1800);
  }
}
