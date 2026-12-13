import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES, ENTRIES } from '../content';
import { EMPTY_FILTER, filterEntries, sourceLabel } from '../core/catalog';
import { CodeBlock } from '../shared/code-block';
import { MdPipe } from '../shared/md.pipe';

@Component({
  selector: 'app-api-page',
  imports: [RouterLink, CodeBlock, MdPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page">
      <nav class="breadcrumbs" aria-label="Brotkrumen"><a routerLink="/">Start</a><span aria-hidden="true">/</span><span aria-current="page">API-Referenz</span></nav>
      <header class="page-head">
        <h1 class="page-title">API-Referenz</h1>
        <p class="page-lead">Alle Signaturen wörtlich aus den Typings, gruppiert nach Kategorie. Jeder Eintrag führt zur Funktionsseite mit Live-Demo.</p>
      </header>

      <div class="api-layout">
        <aside class="api-index" aria-label="Index">
          <label class="filter-search sm">
            <span class="sr-only">Referenz filtern</span>
            <input type="search" placeholder="Filtern …" [value]="q()" (input)="q.set($any($event.target).value)">
          </label>
          @for (g of groups(); track g.cat.id) {
            <p class="toc-title">{{ g.cat.label }}</p>
            <ul>@for (e of g.entries; track e.id) { <li><a [routerLink]="[]" [fragment]="'api-' + e.id"><code>{{ e.name }}</code></a></li> }</ul>
          }
        </aside>
        <div class="api-main">
          @for (g of groups(); track g.cat.id) {
            <section class="api-group" [attr.aria-labelledby]="'api-cat-' + g.cat.id">
              <h2 class="section-title" [id]="'api-cat-' + g.cat.id"><span class="cat-glyph sm" aria-hidden="true">{{ g.cat.glyph }}</span>{{ g.cat.label }}</h2>
              @for (e of g.entries; track e.id) {
                <article class="api-entry" [id]="'api-' + e.id">
                  <header class="api-entry-head">
                    <h3><a [routerLink]="['/signal', e.id]" class="mono">{{ e.name }}</a></h3>
                    <span class="tag tag-source" [attr.data-source]="e.source">{{ src(e) }}</span>
                    <code class="api-import">{{ e.importPath }}</code>
                  </header>
                  <p [innerHTML]="e.summary | md"></p>
                  @for (s of e.signatures; track $index) { <app-code-block [code]="s.code" lang="ts" [label]="s.label || 'Signatur'" /> }
                  <p class="doc-meta">Rückgabe: <code>{{ e.returns.type }}</code> · <a [routerLink]="['/signal', e.id]" fragment="demo">Live-Demo</a> · <a [routerLink]="['/signal', e.id]" fragment="api">Parameter</a></p>
                </article>
              }
            </section>
          } @empty {
            <p class="empty">Kein Eintrag passt zu „{{ q() }}“.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class ApiPage {
  readonly q = signal('');
  readonly src = sourceLabel;
  readonly groups = computed(() => {
    const hits = new Set(filterEntries({ ...EMPTY_FILTER, query: this.q() }).map(e => e.id));
    return CATEGORIES.map(cat => ({ cat, entries: ENTRIES.filter(e => e.category === cat.id && hits.has(e.id)) })).filter(g => g.entries.length);
  });
}
