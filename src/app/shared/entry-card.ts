import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { categoryOf, sourceLabel } from '../core/catalog';
import { SignalEntry } from '../core/models';
import { PrefsService } from '../core/prefs.service';
import { tr } from '../core/i18n';
import { DEMOS } from '../demos/registry';

@Component({
  selector: 'app-entry-card',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="card" [attr.data-source]="entry().source">
      <header class="card-head">
        <span class="card-cat" [title]="cat().label"><span aria-hidden="true">{{ cat().glyph }}</span> {{ cat().label }}</span>
        <button type="button" class="fav-btn" [class.is-on]="fav()" (click)="prefs.toggleFavorite(entry().id)"
                [attr.aria-pressed]="fav()" [attr.aria-label]="(fav() ? tr('Aus Favoriten entfernen: ', 'Remove from favourites: ') : tr('Zu Favoriten: ', 'Add to favourites: ')) + entry().name">
          {{ fav() ? '★' : '☆' }}
        </button>
      </header>
      <h3 class="card-title"><a [routerLink]="['/signal', entry().id]" class="card-link">{{ entry().name }}</a></h3>
      <p class="card-summary">{{ entry().summary }}</p>
      <ul class="tag-list" aria-label="Tags">
        <li class="tag tag-source" [attr.data-source]="entry().source">{{ source() }}</li>
        @for (t of entry().tags.slice(0, 3); track t) { <li class="tag">{{ t }}</li> }
      </ul>
      <footer class="card-foot">
        @if (hasDemo()) {
          <a class="card-action" [routerLink]="['/signal', entry().id]" fragment="demo">▶ {{ tr('Live-Demo', 'Live demo') }}</a>
        }
        <a class="card-action is-muted" [routerLink]="['/signal', entry().id]" fragment="api">{{ tr('Doku & API', 'Docs & API') }}</a>
        @if (entry().demo.marble) { <span class="card-flag" [attr.title]="tr('Mit interaktivem Zeitstrahl', 'With interactive timeline')">{{ tr('Zeitstrahl', 'Timeline') }}</span> }
      </footer>
    </article>
  `,
})
export class EntryCard {
  readonly prefs = inject(PrefsService);
  readonly entry = input.required<SignalEntry>();
  readonly tr = tr;
  readonly cat = computed(() => categoryOf(this.entry().category));
  readonly source = computed(() => sourceLabel(this.entry()));
  readonly fav = computed(() => this.prefs.isFavorite(this.entry().id));
  readonly hasDemo = computed(() => this.entry().id in DEMOS);
}
