import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page empty">
      <p class="eyebrow">404</p>
      <h1 class="page-title">Diese Seite gibt es nicht.</h1>
      <p class="page-lead">Vielleicht hilft die Suche (Taste <kbd>/</kbd>) oder der Katalog weiter.</p>
      <a class="btn" routerLink="/katalog">Zum Katalog</a>
    </div>
  `,
})
export class NotFoundPage {}
