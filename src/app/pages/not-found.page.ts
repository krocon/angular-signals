import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { tr } from '../core/i18n';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page empty">
      <p class="eyebrow">404</p>
      <h1 class="page-title">{{ tr('Diese Seite gibt es nicht.', 'This page doesn’t exist.') }}</h1>
      <p class="page-lead">{{ tr('Vielleicht hilft die Suche (Taste', 'Try the search (press') }} <kbd>/</kbd>{{ tr(') oder der Katalog weiter.', ') or the catalog.') }}</p>
      <a class="btn" routerLink="/katalog">{{ tr('Zum Katalog', 'Go to the catalog') }}</a>
    </div>
  `,
})
export class NotFoundPage {
  readonly tr = tr;
}
