import { DOCUMENT, Injectable, effect, inject } from '@angular/core';
import { localStorageSignal, mediaQuerySignal } from '@ddtmm/angular-signal-generators';

export type ThemeChoice = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly choice = localStorageSignal<ThemeChoice>('system', 'ngsig.theme');
  readonly prefersDark = mediaQuerySignal('(prefers-color-scheme: dark)');
  readonly reducedMotion = mediaQuerySignal('(prefers-reduced-motion: reduce)');

  constructor() {
    effect(() => {
      const c = this.choice();
      const root = this.doc.documentElement;
      if (c === 'system') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', c);
    });
  }

  isDark() {
    const c = this.choice();
    return c === 'dark' || (c === 'system' && this.prefersDark().matches);
  }

  toggle() {
    this.choice.set(this.isDark() ? 'light' : 'dark');
  }
}
