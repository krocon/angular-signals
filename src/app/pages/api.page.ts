import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES, ENTRIES } from '../content';
import { EMPTY_FILTER, filterEntries, sourceLabel } from '../core/catalog';
import { CodeBlock } from '../shared/code-block';
import { tr } from '../core/i18n';
import { MdPipe } from '../shared/md.pipe';

@Component({
  selector: 'app-api-page',
  imports: [RouterLink, CodeBlock, MdPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="docs-hero">
        <p class="docs-breadcrumb">{{ tr('Referenz', 'Reference') }}</p>
        <h1 class="docs-title">{{ tr('API-Referenz', 'API reference') }}</h1>
        <p class="docs-lead">{{ tr('Alle Signaturen wörtlich aus den Typings, gruppiert nach Kategorie. Jeder Eintrag führt zur Funktionsseite mit Live-Demo.', 'Every signature verbatim from the typings, grouped by category. Each entry links to its page with a live demo.') }}</p>
      </header>

      <div class="api-layout">
        <div class="api-main">
          <label class="filter-search api-filter">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
            <span class="sr-only">{{ tr('Referenz filtern', 'Filter the reference') }}</span>
            <input type="search" [placeholder]="tr('Referenz filtern …', 'Filter the reference …')" [value]="q()" (input)="q.set($any($event.target).value)">
          </label>
          @for (g of groups(); track g.cat.id) {
            <section class="api-group" [attr.aria-labelledby]="'api-cat-' + g.cat.id">
              <h2 class="section-title" [id]="'api-cat-' + g.cat.id">{{ g.cat.label }}</h2>
              @for (e of g.entries; track e.id) {
                <article class="api-entry" [id]="'api-' + e.id">
                  <header class="api-entry-head">
                    <h3><a [routerLink]="['/signal', e.id]" class="mono">{{ e.name }}</a></h3>
                    <code class="api-import">{{ e.importPath }}</code>
                  </header>
                  <p [innerHTML]="e.summary | md"></p>
                  @for (s of e.signatures; track $index) { <app-code-block [code]="s.code" lang="ts" [label]="s.label || tr('Signatur', 'Signature')" /> }
                  <p class="doc-meta">{{ tr('Rückgabe', 'Returns') }}: <code>{{ e.returns.type }}</code> · <a [routerLink]="['/signal', e.id]" fragment="demo">{{ tr('Live-Demo', 'Live demo') }}</a> · <a [routerLink]="['/signal', e.id]" fragment="api">{{ tr('Parameter', 'Parameters') }}</a></p>
                </article>
              }
            </section>
          } @empty {
            <p class="empty">{{ tr('Kein Eintrag passt zu „', 'No entry matches “') }}{{ q() }}{{ tr('“.', '”.') }}</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class ApiPage {
  readonly q = signal('');
  readonly tr = tr;
  readonly src = sourceLabel;
  readonly groups = computed(() => {
    const hits = new Set(filterEntries({ ...EMPTY_FILTER, query: this.q() }).map(e => e.id));
    return CATEGORIES.map(cat => ({ cat, entries: ENTRIES.filter(e => e.category === cat.id && hits.has(e.id)) })).filter(g => g.entries.length);
  });
}
