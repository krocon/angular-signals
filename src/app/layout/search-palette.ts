import {
  ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { categoryLabel, filterEntries, EMPTY_FILTER } from '../core/catalog';
import { PrefsService } from '../core/prefs.service';
import { tr } from '../core/i18n';
import { SignalEntry } from '../core/models';

/** Command palette: opens with "/" or Ctrl/⌘+K, fully keyboard operable. */
@Component({
  selector: 'app-search-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onGlobalKey($event)',
  },
  template: `
    <dialog #dlg class="palette" [attr.aria-label]="tr('Suche', 'Search')" (close)="open.set(false)" (click)="backdrop($event)">
      <div class="palette-box">
        <div class="palette-input-wrap">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          <input #inp class="palette-input" type="search" [placeholder]="tr('Signal oder Utility suchen …', 'Search signals and utilities …')" autocomplete="off"
                 role="combobox" aria-controls="palette-list" aria-expanded="true" aria-autocomplete="list"
                 [attr.aria-activedescendant]="results().length ? 'pal-opt-' + active() : null"
                 [value]="query()" (input)="setQuery($any($event.target).value)" (keydown)="onKey($event)">
          <kbd>Esc</kbd>
        </div>
        <p class="palette-section">{{ query() ? results().length + tr(' Treffer', ' results') : (prefs.recent().length ? tr('Zuletzt angesehen', 'Recently viewed') : tr('Alle Einträge', 'All entries')) }}</p>
        <ul id="palette-list" class="palette-list" role="listbox" [attr.aria-label]="tr('Suchergebnisse', 'Search results')">
          @for (e of results(); track e.id; let i = $index) {
            <li [id]="'pal-opt-' + i" role="option" [attr.aria-selected]="i === active()" class="palette-item"
                [class.is-active]="i === active()" (click)="go(e)" (mousemove)="active.set(i)">
              <code class="palette-name">{{ e.name }}</code>
              <span class="palette-summary">{{ e.summary }}</span>
              <span class="palette-cat">{{ catLabel(e.category) }}</span>
            </li>
          } @empty {
            <li class="palette-empty">{{ tr('Nichts gefunden. Versuche z. B. „zeit“, „array“ oder „rxjs“.', 'Nothing found. Try e.g. “time”, “array” or “rxjs”.') }}</li>
          }
        </ul>
        <footer class="palette-foot"><span><kbd>↑</kbd><kbd>↓</kbd> {{ tr('wählen', 'select') }}</span><span><kbd>Enter</kbd> {{ tr('öffnen', 'open') }}</span><span><kbd>/</kbd> {{ tr('oder', 'or') }} <kbd>Ctrl K</kbd> {{ tr('Suche', 'search') }}</span></footer>
      </div>
    </dialog>
  `,
})
export class SearchPalette {
  readonly prefs = inject(PrefsService);
  private readonly router = inject(Router);
  readonly dlg = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');
  readonly inp = viewChild.required<ElementRef<HTMLInputElement>>('inp');
  readonly open = signal(false);
  readonly query = signal('');
  readonly active = signal(0);
  readonly catLabel = categoryLabel;
  readonly tr = tr;

  readonly results = computed<SignalEntry[]>(() => {
    const q = this.query().trim();
    if (!q && this.prefs.recent().length) return this.prefs.recent();
    return filterEntries({ ...EMPTY_FILTER, query: q }).slice(0, 12);
  });

  show() {
    this.query.set('');
    this.active.set(0);
    this.dlg().nativeElement.showModal();
    this.open.set(true);
    queueMicrotask(() => this.inp().nativeElement.focus());
  }

  close() {
    this.dlg().nativeElement.close();
  }

  setQuery(q: string) {
    this.query.set(q);
    this.active.set(0);
  }

  onGlobalKey(e: KeyboardEvent) {
    const target = e.target as HTMLElement;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      this.open() ? this.close() : this.show();
    }
  }

  onKey(e: KeyboardEvent) {
    const n = this.results().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.active.set((this.active() + 1) % Math.max(n, 1));
      this.scrollActive();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.active.set((this.active() - 1 + n) % Math.max(n, 1));
      this.scrollActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = this.results()[this.active()];
      if (hit) this.go(hit);
      else if (this.query()) this.router.navigate(['/katalog'], { queryParams: { q: this.query() } }).then(() => this.close());
    }
  }

  go(e: SignalEntry) {
    this.close();
    this.router.navigate(['/signal', e.id]);
  }

  backdrop(e: MouseEvent) {
    if (e.target === this.dlg().nativeElement) this.close();
  }

  private scrollActive() {
    queueMicrotask(() => document.getElementById('pal-opt-' + this.active())?.scrollIntoView({ block: 'nearest' }));
  }
}
