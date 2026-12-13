import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CATEGORIES, CONCEPTS, ENTRIES, USE_CASES } from '../content';
import { filterEntries } from '../core/catalog';
import { CategoryId, ConceptId, UseCaseId } from '../core/models';
import { EntryCard } from '../shared/entry-card';
import { tr } from '../core/i18n';

/** Catalog with search and facets. All filter state lives in the URL, so every view is shareable. */
@Component({
  selector: 'app-catalog-page',
  imports: [EntryCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      <header class="docs-hero">
        <p class="docs-breadcrumb">Signals</p>
        <h1 class="docs-title">{{ tr('Katalog', 'Catalog') }}</h1>
        <p class="docs-lead">{{ tr('Filtere nach Kategorie, Anwendungsfall und Konzept. Die Suche berücksichtigt Namen, Tags und Beschreibungen. Jede Ansicht lässt sich als Link teilen.', 'Filter by category, use case and concept. The search covers names, tags and descriptions. Every view can be shared as a link.') }}</p>
      </header>

      <div class="catalog-layout">
      <section class="filter-panel" [attr.aria-label]="tr('Filter', 'Filters')">
        <div class="filter-search">
          <label for="cat-q" class="sr-only">{{ tr('Suche', 'Search') }}</label>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input #search id="cat-q" type="search" [placeholder]="tr('Name oder Beschreibung …', 'Name or description …')" [value]="q() ?? ''" (input)="set('q', $any($event.target).value)" autocomplete="off">
        </div>
        <div class="filter-row" role="group" [attr.aria-label]="tr('Kategorie', 'Category')">
          <button type="button" class="chip" [class.is-active]="!cat()" [attr.aria-pressed]="!cat()" (click)="set('cat', null)">{{ tr('Alle', 'All') }} <span class="chip-count">{{ total }}</span></button>
          @for (c of categories; track c.id) {
            <button type="button" class="chip" [class.is-active]="cat() === c.id" [attr.aria-pressed]="cat() === c.id" (click)="set('cat', cat() === c.id ? null : c.id)">
              <span aria-hidden="true">{{ c.glyph }}</span> {{ c.label }}
            </button>
          }
        </div>
        <div class="filter-selects">
          <label class="select-field">
            <span>{{ tr('Anwendungsfall', 'Use case') }}</span>
            <select (change)="set('use', $any($event.target).value || null)">
              <option value="" [selected]="!use()">{{ tr('Alle', 'All') }}</option>
              @for (u of useCases; track u.id) { <option [value]="u.id" [selected]="u.id === use()">{{ u.label }}</option> }
            </select>
          </label>
          <label class="select-field">
            <span>{{ tr('Konzept', 'Concept') }}</span>
            <select (change)="set('concept', $any($event.target).value || null)">
              <option value="" [selected]="!concept()">{{ tr('Alle', 'All') }}</option>
              @for (c of concepts; track c.id) { <option [value]="c.id" [selected]="c.id === concept()">{{ c.label }}</option> }
            </select>
          </label>
          <p class="result-count" aria-live="polite"><strong>{{ results().length }}</strong> {{ tr('von', 'of') }} {{ total }}</p>
          @if (active()) { <button type="button" class="link-btn" (click)="reset()">{{ tr('Filter zurücksetzen', 'Reset filters') }}</button> }
        </div>
      </section>

      @if (results().length) {
        <div class="card-grid">@for (e of results(); track e.id) { <app-entry-card [entry]="e" /> }</div>
      } @else {
        <div class="empty">
          <h2>{{ tr('Kein Eintrag passt zu diesen Filtern.', 'No entry matches these filters.') }}</h2>
          <p>{{ tr('Versuche einen anderen Begriff oder setze die Filter zurück.', 'Try another term or reset the filters.') }}</p>
          <button type="button" class="btn" (click)="reset()">{{ tr('Filter zurücksetzen', 'Reset filters') }}</button>
        </div>
      }
      </div>
    </div>
  `,
})
export class CatalogPage {
  private readonly router = inject(Router);
  readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  // bound from query params via withComponentInputBinding
  readonly q = input<string>();
  readonly cat = input<CategoryId>();
  readonly use = input<UseCaseId>();
  readonly concept = input<ConceptId>();

  readonly categories = CATEGORIES;
  readonly useCases = USE_CASES;
  readonly concepts = CONCEPTS;
  readonly total = ENTRIES.length;
  readonly tr = tr;

  readonly results = computed(() =>
    filterEntries({ query: this.q() ?? '', category: this.cat() ?? null, useCase: this.use() ?? null, concept: this.concept() ?? null }),
  );
  readonly active = computed(() => !!(this.q() || this.cat() || this.use() || this.concept()));

  set(key: 'q' | 'cat' | 'use' | 'concept', value: string | null) {
    this.router.navigate([], { queryParams: { [key]: value || null }, queryParamsHandling: 'merge', replaceUrl: key === 'q' });
  }

  reset() {
    this.router.navigate([], { queryParams: {} });
  }
}
