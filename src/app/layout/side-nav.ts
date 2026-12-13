import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { CATEGORIES, ENTRIES } from '../content';
import { categoryOf, entryById } from '../core/catalog';
import { tr } from '../core/i18n';

/**
 * Second navigation column (like the section navigation on angular.dev).
 * - on a detail page: back arrow + category, then all signals of that category
 * - on the API reference: the reference index grouped by category
 * - everywhere else: the categories
 */
@Component({
  selector: 'app-side-nav',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="secnav-inner" [attr.aria-label]="label()">
      @switch (mode().kind) {
        @case ('detail') {
          @if (detailCat(); as c) {
            <a class="secnav-back" routerLink="/katalog" [queryParams]="{ cat: c.id }" [attr.aria-label]="tr('Zurück zur Kategorie ', 'Back to category ') + c.label">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>
              <span>{{ c.label }}</span>
            </a>
            <ul class="secnav-list">
              @for (s of siblings(); track s.id) {
                <li><a class="secnav-item" [class.is-active]="s.id === mode().id" [attr.aria-current]="s.id === mode().id ? 'page' : null"
                       [routerLink]="['/signal', s.id]">{{ s.name }}</a></li>
              }
            </ul>
          }
        }
        @case ('api') {
          <p class="secnav-header">{{ tr('API-Referenz', 'API reference') }}</p>
          @for (g of apiGroups; track g.cat.id) {
            <p class="secnav-group">{{ g.cat.label }}</p>
            <ul class="secnav-list">
              @for (e of g.entries; track e.id) {
                <li><a class="secnav-item is-code" routerLink="/api" [fragment]="'api-' + e.id">{{ e.name }}</a></li>
              }
            </ul>
          }
        }
        @default {
          <p class="secnav-header">Signals</p>
          <ul class="secnav-list">
            <li><a class="secnav-item" routerLink="/katalog" [class.is-active]="mode().kind === 'catalog' && !mode().cat"
                   [attr.aria-current]="mode().kind === 'catalog' && !mode().cat ? 'page' : null">{{ tr('Alle Einträge', 'All entries') }} <span class="secnav-count">{{ total }}</span></a></li>
            @for (c of categories; track c.id) {
              <li><a class="secnav-item" routerLink="/katalog" [queryParams]="{ cat: c.id }" [class.is-active]="mode().cat === c.id"
                     [attr.aria-current]="mode().cat === c.id ? 'page' : null">{{ c.label }} <span class="secnav-count">{{ count(c.id) }}</span></a></li>
            }
          </ul>
          <p class="secnav-header">{{ tr('Einstieg', 'Start here') }}</p>
          <ul class="secnav-list">
            <li><a class="secnav-item" routerLink="/getting-started" [class.is-active]="mode().kind === 'start'">{{ tr('Installation & erste Schritte', 'Installation & first steps') }}</a></li>
            <li><a class="secnav-item" routerLink="/signal/computed" fragment="demo">{{ tr('Zeitstrahl ausprobieren', 'Try the timeline') }}</a></li>
          </ul>
        }
      }
    </nav>
  `,
})
export class SideNav {
  private readonly router = inject(Router);
  readonly categories = CATEGORIES;
  readonly total = ENTRIES.length;
  readonly tr = tr;

  private readonly url = toSignal(
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), map(() => this.router.url)),
    { initialValue: this.router.url },
  );

  readonly mode = computed(() => {
    const tree = this.router.parseUrl(this.url());
    const segs = tree.root.children['primary']?.segments.map(s => s.path) ?? [];
    if (segs[0] === 'signal' && segs[1]) return { kind: 'detail', id: segs[1], cat: entryById(segs[1])?.category ?? null };
    if (segs[0] === 'api') return { kind: 'api', id: null, cat: null };
    if (segs[0] === 'katalog') return { kind: 'catalog', id: null, cat: (tree.queryParams['cat'] as string) ?? null };
    if (segs[0] === 'getting-started') return { kind: 'start', id: null, cat: null };
    return { kind: 'home', id: null, cat: null };
  });

  readonly detailCat = computed(() => {
    const e = this.mode().id ? entryById(this.mode().id!) : undefined;
    return e ? categoryOf(e.category) : undefined;
  });
  readonly siblings = computed(() => ENTRIES.filter(e => e.category === this.detailCat()?.id));
  readonly label = computed(() =>
    this.mode().kind === 'detail' ? tr('Kategorie ', 'Category ') + (this.detailCat()?.label ?? '') : this.mode().kind === 'api' ? tr('API-Index', 'API index') : tr('Kategorien', 'Categories'),
  );

  readonly apiGroups = CATEGORIES.map(cat => ({ cat, entries: ENTRIES.filter(e => e.category === cat.id) })).filter(g => g.entries.length);

  count(id: string) {
    return ENTRIES.filter(e => e.category === id).length;
  }
}
