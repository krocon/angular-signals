import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, Type, computed, effect, inject, input, signal, untracked,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ENTRIES } from '../content';
import { categoryOf, conceptLabel, entryById, sourceLabel, useCaseLabel } from '../core/catalog';
import { PrefsService } from '../core/prefs.service';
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
      <div class="container page detail">
        <div class="detail-layout">
          <article class="detail-main">
            <nav class="breadcrumbs" aria-label="Brotkrumen">
              <a routerLink="/">Start</a><span aria-hidden="true">/</span>
              <a routerLink="/katalog">Katalog</a><span aria-hidden="true">/</span>
              <a routerLink="/katalog" [queryParams]="{ cat: e.category }">{{ cat()!.label }}</a><span aria-hidden="true">/</span>
              <span aria-current="page">{{ e.name }}</span>
            </nav>

            <header class="detail-head">
              <div class="detail-title-row">
                <h1 class="page-title mono">{{ e.name }}</h1>
                <span class="tag tag-source" [attr.data-source]="e.source">{{ source() }}</span>
                <p class="page-lead" [innerHTML]="e.summary | md"></p>
              </div>
              <div class="detail-actions">
                <code class="import-line">import {{ '{' }} {{ e.name }} {{ '}' }} from '{{ e.importPath }}';</code>
                <button type="button" class="btn btn-sm btn-ghost" (click)="prefs.toggleFavorite(e.id)" [attr.aria-pressed]="fav()">{{ fav() ? '★ Favorit' : '☆ Merken' }}</button>
                <button type="button" class="btn btn-sm btn-ghost" (click)="share()">{{ shared() ? '✓ Link kopiert' : '🔗 Link teilen' }}</button>
                <ul class="tag-list" aria-label="Einordnung">
                  @for (u of e.useCases; track u) { <li><a class="tag tag-link" routerLink="/katalog" [queryParams]="{ use: u }">{{ useCase(u) }}</a></li> }
                  @for (c of e.concepts; track c) { <li><a class="tag tag-link is-concept" routerLink="/katalog" [queryParams]="{ concept: c }">{{ concept(c) }}</a></li> }
                </ul>
              </div>
            </header>
            <section id="demo" class="demo-shell" aria-label="Interaktives Beispiel">
              <div class="demo-tabs" role="tablist" aria-label="Ansicht">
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
                  <p class="demo-loading">Demo wird geladen …</p>
                }
              </div>
              <div id="panel-code" role="tabpanel" aria-labelledby="tab-code" class="demo-panel code-panel" [hidden]="view() !== 'code'">
                <app-code-block [code]="e.code.ts" lang="ts" label="TypeScript" />
                <app-code-block [code]="e.code.html" lang="html" label="HTML-Template" />
                <p class="demo-note">Der Code zeigt den Kern der Demo. Die Live-Demo nutzt dieselben Aufrufe und ergänzt nur Anzeige-Elemente wie Verlauf, Signal-Fluss und Zeitstrahl.</p>
              </div>
            </section>

            <section id="zweck" class="doc-section">
              <h2>Zweck &amp; typische Verwendung</h2>
              @for (p of e.purpose; track $index) { <p [innerHTML]="p | md"></p> }
            </section>

            <section id="api" class="doc-section">
              <h2>API-Signatur</h2>
              @for (s of e.signatures; track $index) {
                <app-code-block [code]="s.code" lang="ts" [label]="s.label || 'Signatur'" />
              }
              <div class="table-wrap">
                <table class="param-table">
                  <caption class="sr-only">Parameter von {{ e.name }}</caption>
                  <thead><tr><th scope="col">Parameter</th><th scope="col">Typ</th><th scope="col">Beschreibung</th></tr></thead>
                  <tbody>
                    @for (p of e.params; track p.name) {
                      <tr><td><code>{{ p.name }}</code>@if (p.optional) {<span class="opt">optional</span>}</td><td><code class="type">{{ p.type }}</code></td><td [innerHTML]="p.description | md"></td></tr>
                    }
                    <tr class="returns"><td><strong>Rückgabe</strong></td><td><code class="type">{{ e.returns.type }}</code></td><td [innerHTML]="e.returns.description | md"></td></tr>
                  </tbody>
                </table>
              </div>
              <p class="doc-meta"><a routerLink="/api" [fragment]="'api-' + e.id">→ In der API-Referenz ansehen</a></p>
            </section>

            <section id="io" class="doc-section">
              <h2>Eingabe &amp; Ausgabe in der Demo</h2>
              <div class="io-grid">
                <div class="io-col">
                  <h3>Eingabe</h3>
                  <dl>@for (i of e.inputs; track i.name) { <dt><code>{{ i.name }}</code> <span class="type">{{ i.type }}</span></dt><dd [innerHTML]="i.description | md"></dd> }</dl>
                </div>
                <div class="io-arrow" aria-hidden="true">→</div>
                <div class="io-col">
                  <h3>Ausgabe</h3>
                  <dl>@for (o of e.outputs; track o.name) { <dt><code>{{ o.name }}</code> <span class="type">{{ o.type }}</span></dt><dd [innerHTML]="o.description | md"></dd> }</dl>
                </div>
              </div>
            </section>

            <section id="wann" class="doc-section">
              <h2>Wann ist das nützlich?</h2>
              <ul class="bullets">@for (w of e.whenUseful; track $index) { <li [innerHTML]="w | md"></li> }</ul>
            </section>

            <section id="aenderung" class="doc-section">
              <h2>Was passiert bei einer Änderung?</h2>
              <p class="callout" [innerHTML]="e.onChange | md"></p>
            </section>

            <section id="stolperstellen" class="doc-section">
              <h2>Häufige Stolperstellen</h2>
              <ul class="bullets warn">@for (w of e.pitfalls; track $index) { <li [innerHTML]="w | md"></li> }</ul>
            </section>

            @if (e.comparison?.length) {
              <section id="vergleich" class="doc-section">
                <h2>Vergleich</h2>
                <div class="compare-grid">
                  @for (c of e.comparison; track $index) {
                    <div class="compare-card">
                      <span class="compare-kind">{{ c.kind === 'rxjs' ? 'RxJS-Muster' : 'Angular-Bordmittel' }}</span>
                      <h3>{{ c.title }}</h3>
                      <p [innerHTML]="c.text | md"></p>
                      @if (c.code) { <app-code-block [code]="c.code" lang="ts" label="Zum Vergleich" /> }
                    </div>
                  }
                </div>
              </section>
            }

            <section id="kompatibilitaet" class="doc-section">
              <h2>Kompatibilität</h2>
              <dl class="compat">
                <dt>Paket</dt><dd><code>{{ e.compatibility.package }}</code></dd>
                <dt>Geprüft mit</dt><dd><code>{{ e.compatibility.verifiedWith }}</code></dd>
                <dt>Angabe</dt><dd [innerHTML]="e.compatibility.statement | md"></dd>
                <dt>Quelle</dt><dd>{{ e.compatibility.source }}</dd>
              </dl>
            </section>

            <section id="links" class="doc-section">
              <h2>Weiterführend</h2>
              <ul class="link-list">
                @for (l of e.links; track l.url) { <li><a [href]="l.url" target="_blank" rel="noopener">{{ l.label }} ↗</a></li> }
              </ul>
            </section>

            <section id="verwandt" class="doc-section">
              <h2>Verwandte Funktionen</h2>
              <div class="card-grid compact">@for (r of related(); track r.id) { <app-entry-card [entry]="r" /> }</div>
            </section>

            <nav class="pager" aria-label="Vorheriger und nächster Eintrag">
              @if (prev(); as p) { <a class="pager-link" [routerLink]="['/signal', p.id]"><span>← Vorheriger</span><code>{{ p.name }}</code></a> } @else { <span></span> }
              @if (next(); as n) { <a class="pager-link is-next" [routerLink]="['/signal', n.id]"><span>Nächster →</span><code>{{ n.name }}</code></a> }
            </nav>
          </article>

          <aside class="detail-aside" aria-label="Auf dieser Seite">
            <div class="toc">
              <p class="toc-title">Auf dieser Seite</p>
              <ul>
                @for (s of toc(); track s.id) { <li><a [routerLink]="[]" [fragment]="s.id" queryParamsHandling="preserve">{{ s.label }}</a></li> }
              </ul>
              <p class="toc-title">{{ cat()!.label }}</p>
              <ul>
                @for (s of siblings(); track s.id) {
                  <li><a [routerLink]="['/signal', s.id]" [class.is-active]="s.id === e.id" [attr.aria-current]="s.id === e.id ? 'page' : null"><code>{{ s.name }}</code></a></li>
                }
              </ul>
            </div>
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
  readonly source = computed(() => (this.entry() ? sourceLabel(this.entry()!) : ''));
  readonly fav = computed(() => this.prefs.isFavorite(this.id()));
  readonly related = computed(() => (this.entry()?.related ?? []).map(entryById).filter(e => !!e));
  readonly siblings = computed(() => ENTRIES.filter(e => e.category === this.entry()?.category));
  readonly index = computed(() => ENTRIES.findIndex(e => e.id === this.id()));
  readonly prev = computed(() => ENTRIES[this.index() - 1]);
  readonly next = computed(() => ENTRIES[this.index() + 1]);
  readonly useCase = useCaseLabel;
  readonly concept = conceptLabel;
  readonly view = signal<'demo' | 'code'>('demo');
  readonly demo = signal<Type<unknown> | null>(null);
  readonly shared = signal(false);

  readonly toc = computed(() => [
    { id: 'demo', label: 'Live-Demo' },
    { id: 'zweck', label: 'Zweck' },
    { id: 'api', label: 'API-Signatur' },
    { id: 'io', label: 'Eingabe & Ausgabe' },
    { id: 'wann', label: 'Wann nützlich?' },
    { id: 'aenderung', label: 'Bei Änderung' },
    { id: 'stolperstellen', label: 'Stolperstellen' },
    ...(this.entry()?.comparison?.length ? [{ id: 'vergleich', label: 'Vergleich' }] : []),
    { id: 'kompatibilitaet', label: 'Kompatibilität' },
    { id: 'verwandt', label: 'Verwandt' },
  ]);

  readonly category = categoryOf;

  constructor() {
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
      loader?.().then(cmp => {
        if (this.entry()?.id === e.id) this.demo.set(cmp);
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

  async share() {
    await navigator.clipboard?.writeText(location.href).catch(() => undefined);
    this.shared.set(true);
    setTimeout(() => this.shared.set(false), 1800);
  }
}
