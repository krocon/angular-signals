import { Injectable, computed } from '@angular/core';
import { localStorageSignal } from '@ddtmm/angular-signal-generators';
import { ENTRY_MAP } from '../content';

/**
 * Favorites and recently viewed entries, persisted in the browser.
 * Uses localStorageSignal from the library this site documents.
 */
@Injectable({ providedIn: 'root' })
export class PrefsService {
  readonly favoriteIds = localStorageSignal<string[]>([], 'ngsig.favorites');
  readonly recentIds = localStorageSignal<string[]>([], 'ngsig.recent');

  readonly favorites = computed(() => this.favoriteIds().map(id => ENTRY_MAP.get(id)).filter(e => !!e));
  readonly recent = computed(() => this.recentIds().map(id => ENTRY_MAP.get(id)).filter(e => !!e));

  isFavorite(id: string) {
    return this.favoriteIds().includes(id);
  }

  toggleFavorite(id: string) {
    this.favoriteIds.update(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));
  }

  markVisited(id: string) {
    this.recentIds.update(ids => [id, ...ids.filter(x => x !== id)].slice(0, 8));
  }

  clearRecent() {
    this.recentIds.set([]);
  }
}
