import { Injectable, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { lang } from './i18n';

/** English versions of the route titles (routes keep their German title). */
const TITLE_EN: Record<string, string> = {
  'Angular Signals – Live-Labor & Referenz': 'Angular Signals – Live Lab & Reference',
  'Katalog · Angular Signals': 'Catalog · Angular Signals',
  'API-Referenz · Angular Signals': 'API Reference · Angular Signals',
  'Nicht gefunden · Angular Signals': 'Not found · Angular Signals',
};

/**
 * Sets the document title in the current language and keeps `<html lang>` in sync.
 * Re-applies the title of the current route when the language changes.
 */
@Injectable()
export class LangTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private snapshot: RouterStateSnapshot | null = null;

  constructor() {
    super();
    effect(() => {
      const l = lang();
      document.documentElement.lang = l;
      if (this.snapshot) this.apply(this.snapshot, l);
    });
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.snapshot = snapshot;
    this.apply(snapshot, lang());
  }

  private apply(snapshot: RouterStateSnapshot, l: string) {
    const t = this.buildTitle(snapshot);
    if (t !== undefined) this.title.setTitle(l === 'en' ? (TITLE_EN[t] ?? t) : t);
  }
}
