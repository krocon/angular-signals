import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, signal, untracked, viewChild } from '@angular/core';
import {
  eventSignal, intersectionSignal, mediaQuerySignal, mutationSignal, onlineSignal, pageVisibleSignal, resizeSignal,
} from '@ddtmm/angular-signal-generators';

@Component({
  selector: 'demo-event',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <p class="demo-note">Bewege die Maus (oder den Finger) über die Fläche. <code>eventSignal(pad, 'pointermove', selector)</code> liefert die Position.</p>
        <p class="demo-note">Klicks auf der Fläche: <strong>{{ clicks() ?? 0 }}</strong> (zweites eventSignal auf 'click').</p>
      </div>
      <div class="demo-output">
        <div #pad class="pad" aria-label="Bewegungsfläche">
          <span class="pad-cross" [style.left.px]="pos().x" [style.top.px]="pos().y"></span>
          <code class="pad-readout">x: {{ pos().x }} · y: {{ pos().y }}</code>
        </div>
      </div>
    </div>
  `,
})
export class EventSignalDemo {
  readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');
  readonly pos = eventSignal(this.pad, 'pointermove', (e: PointerEvent) => ({ x: Math.round(e.offsetX), y: Math.round(e.offsetY) }), {
    initialValue: { x: 0, y: 0 },
  });
  private n = 0;
  readonly clicks = eventSignal(this.pad, 'click', () => ++this.n);
}

@Component({
  selector: 'demo-media-query',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Media Query <code>query.set()</code></span>
          <input type="text" [value]="query().media" (change)="query.set($any($event.target).value)">
        </label>
        <div class="chip-row">
          @for (q of presets; track q) {
            <button type="button" class="chip" [class.is-active]="query().media === q" (click)="query.set(q)">{{ q }}</button>
          }
        </div>
        <p class="demo-note">Ändere die Fensterbreite oder das Farbschema des Systems – der Wert folgt live.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">query().matches</span>
        <output class="stat is-accent">{{ query().matches ? 'true' : 'false' }}</output>
        <p class="demo-note">media: <code>{{ query().media }}</code></p>
      </div>
    </div>
  `,
})
export class MediaQuerySignalDemo {
  readonly presets = ['(min-width: 900px)', '(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(orientation: portrait)', '(hover: hover)'];
  readonly query = mediaQuerySignal('(min-width: 900px)');
}

@Component({
  selector: 'demo-resize',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid is-stacked">
      <div class="demo-controls"><p class="demo-note">Ziehe die Ecke unten rechts, um die Box zu vergrößern oder zu verkleinern.</p></div>
      <div class="demo-output">
        <div #box class="resizable">
          <output class="stat stat-sm is-accent">{{ width() }} × {{ height() }} px</output>
          <span class="demo-note">resizeSignal(box)()[0].contentRect</span>
        </div>
      </div>
    </div>
  `,
})
export class ResizeSignalDemo {
  readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  readonly entries = resizeSignal(this.box);
  readonly width = computed(() => Math.round(this.entries()[0]?.contentRect.width ?? 0));
  readonly height = computed(() => Math.round(this.entries()[0]?.contentRect.height ?? 0));
}

@Component({
  selector: 'demo-intersection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <p class="demo-note">Scrolle in der Box rechts. Mit <code>threshold: [0, 0.25, 0.5, 0.75, 1]</code> meldet der Observer an fünf Schwellen.</p>
        <span class="stat-label">intersectionRatio</span>
        <output class="stat is-accent">{{ (ratio() * 100).toFixed(0) }} %</output>
        <p class="demo-note">isIntersecting: <strong>{{ visible() }}</strong></p>
      </div>
      <div class="demo-output">
        <div class="scroller" tabindex="0" aria-label="Scrollbereich">
          <div class="spacer">↓ scrollen</div>
          <div #target class="target" [style.opacity]="0.35 + ratio() * 0.65">Ziel-Element</div>
          <div class="spacer">↑ zurück</div>
        </div>
      </div>
    </div>
  `,
})
export class IntersectionSignalDemo {
  readonly target = viewChild.required<ElementRef<HTMLElement>>('target');
  readonly entries = intersectionSignal(this.target, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  readonly ratio = computed(() => this.entries()[0]?.intersectionRatio ?? 0);
  readonly visible = computed(() => this.entries()[0]?.isIntersecting ?? false);
}

@Component({
  selector: 'demo-mutation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="addChild()">Kind hinzufügen</button>
          <button type="button" class="btn" (click)="removeChild()">Kind entfernen</button>
          <button type="button" class="btn btn-ghost" (click)="toggleAttr()">Attribut umschalten</button>
        </div>
        <p class="demo-note">Die Buttons ändern das DOM direkt (ohne Angular) – genau solche Änderungen meldet der <code>MutationObserver</code>.</p>
      </div>
      <div class="demo-output">
        <div #host class="mutation-host"></div>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class MutationSignalDemo {
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  readonly records = mutationSignal(this.host, { childList: true, attributes: true });
  readonly log = signal<string[]>([]);

  constructor() {
    effect(() => {
      const recs = this.records();
      if (!recs.length) return;
      untracked(() =>
        this.log.update(l => [
          ...recs.map(r => r.type === 'attributes' ? `attributes: ${r.attributeName}` : `childList: +${r.addedNodes.length} / −${r.removedNodes.length}`),
          ...l,
        ].slice(0, 8)),
      );
    });
  }

  addChild() {
    const el = document.createElement('span');
    el.className = 'token';
    el.textContent = String(this.host().nativeElement.children.length + 1);
    this.host().nativeElement.append(el);
  }

  removeChild() {
    this.host().nativeElement.lastElementChild?.remove();
  }

  toggleAttr() {
    this.host().nativeElement.toggleAttribute('data-highlight');
  }
}

@Component({
  selector: 'demo-online',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <p class="demo-note">Öffne die DevTools → Network und wähle „Offline“. Oder schalte WLAN kurz aus.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">online()</span>
        <output class="stat is-accent"><span class="state-pill" [attr.data-state]="online() ? 'running' : 'error'">{{ online() === undefined ? 'undefined' : online() ? 'online' : 'offline' }}</span></output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class OnlineSignalDemo {
  readonly online = onlineSignal();
  readonly log = signal<string[]>([]);
  constructor() {
    effect(() => {
      const v = this.online();
      untracked(() => this.log.update(l => [`${new Date().toLocaleTimeString()}: ${v}`, ...l].slice(0, 6)));
    });
  }
}

@Component({
  selector: 'demo-page-visible',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <p class="demo-note">Wechsle kurz in einen anderen Browser-Tab und komm zurück.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">visible()</span>
        <output class="stat is-accent">{{ visible() }}</output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class PageVisibleSignalDemo {
  readonly visible = pageVisibleSignal();
  readonly log = signal<string[]>([]);
  constructor() {
    effect(() => {
      const v = this.visible();
      untracked(() => this.log.update(l => [`${new Date().toLocaleTimeString()}: ${v ? 'sichtbar' : 'verborgen'}`, ...l].slice(0, 6)));
    });
  }
}
