import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, signal, untracked, viewChild } from '@angular/core';
import {
  eventSignal, intersectionSignal, mediaQuerySignal, mutationSignal, onlineSignal, pageVisibleSignal, resizeSignal,
} from '@ddtmm/angular-signal-generators';
import { LocalText, lang, text, tr } from '../core/i18n';

@Component({
  selector: 'demo-event',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <p class="demo-note">
          @if (lang() === 'de') { Bewege die Maus (oder den Finger) über die Fläche. <code>eventSignal(pad, 'pointermove', selector)</code> liefert die Position. }
          @else { Move the mouse (or your finger) over the pad. <code>eventSignal(pad, 'pointermove', selector)</code> provides the position. }
        </p>
        <p class="demo-note">{{ tr('Klicks auf der Fläche:', 'Clicks on the pad:') }} <strong>{{ clicks() ?? 0 }}</strong> ({{ tr('zweites eventSignal auf', 'second eventSignal on') }} 'click').</p>
      </div>
      <div class="demo-output">
        <div #pad class="pad" [attr.aria-label]="tr('Bewegungsfläche', 'Pointer pad')">
          <span class="pad-cross" [style.left.px]="pos().x" [style.top.px]="pos().y"></span>
          <code class="pad-readout">x: {{ pos().x }} · y: {{ pos().y }}</code>
        </div>
      </div>
    </div>
  `,
})
export class EventSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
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
        <p class="demo-note">{{ tr('Ändere die Fensterbreite oder das Farbschema des Systems – der Wert folgt live.', 'Change the window width or the system color scheme – the value follows live.') }}</p>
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
  readonly tr = tr;
  readonly presets = ['(min-width: 900px)', '(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)', '(orientation: portrait)', '(hover: hover)'];
  readonly query = mediaQuerySignal('(min-width: 900px)');
}

@Component({
  selector: 'demo-resize',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid is-stacked">
      <div class="demo-controls"><p class="demo-note">{{ tr('Ziehe die Ecke unten rechts, um die Box zu vergrößern oder zu verkleinern.', 'Drag the bottom-right corner to resize the box.') }}</p></div>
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
  readonly tr = tr;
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
        <p class="demo-note">
          @if (lang() === 'de') { Scrolle in der Box rechts. Mit <code>threshold: [0, 0.25, 0.5, 0.75, 1]</code> meldet der Observer an fünf Schwellen. }
          @else { Scroll inside the box. With <code>threshold: [0, 0.25, 0.5, 0.75, 1]</code> the observer reports at five thresholds. }
        </p>
        <span class="stat-label">intersectionRatio</span>
        <output class="stat is-accent">{{ (ratio() * 100).toFixed(0) }} %</output>
        <p class="demo-note">isIntersecting: <strong>{{ visible() }}</strong></p>
      </div>
      <div class="demo-output">
        <div class="scroller" tabindex="0" [attr.aria-label]="tr('Scrollbereich', 'Scroll area')">
          <div class="spacer">↓ {{ tr('scrollen', 'scroll') }}</div>
          <div #target class="target" [style.opacity]="0.35 + ratio() * 0.65">{{ tr('Ziel-Element', 'Target element') }}</div>
          <div class="spacer">↑ {{ tr('zurück', 'back') }}</div>
        </div>
      </div>
    </div>
  `,
})
export class IntersectionSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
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
          <button type="button" class="btn" (click)="addChild()">{{ tr('Kind hinzufügen', 'Add child') }}</button>
          <button type="button" class="btn" (click)="removeChild()">{{ tr('Kind entfernen', 'Remove child') }}</button>
          <button type="button" class="btn btn-ghost" (click)="toggleAttr()">{{ tr('Attribut umschalten', 'Toggle attribute') }}</button>
        </div>
        <p class="demo-note">
          @if (lang() === 'de') { Die Buttons ändern das DOM direkt (ohne Angular) – genau solche Änderungen meldet der <code>MutationObserver</code>. }
          @else { The buttons change the DOM directly (without Angular) – exactly the kind of change the <code>MutationObserver</code> reports. }
        </p>
      </div>
      <div class="demo-output">
        <div #host class="mutation-host"></div>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class MutationSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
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
        <p class="demo-note">{{ tr('Öffne die DevTools → Network und wähle „Offline“. Oder schalte WLAN kurz aus.', 'Open DevTools → Network and choose “Offline”. Or briefly turn off Wi-Fi.') }}</p>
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
  readonly tr = tr;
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
        <p class="demo-note">{{ tr('Wechsle kurz in einen anderen Browser-Tab und komm zurück.', 'Switch to another browser tab for a moment, then come back.') }}</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">visible()</span>
        <output class="stat is-accent">{{ visible() }}</output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ text(r) }}</li> }</ol>
      </div>
    </div>
  `,
})
export class PageVisibleSignalDemo {
  readonly tr = tr;
  readonly text = text;
  readonly visible = pageVisibleSignal();
  readonly log = signal<LocalText[]>([]);
  constructor() {
    effect(() => {
      const v = this.visible();
      const time = new Date().toLocaleTimeString();
      untracked(() => this.log.update(l => [() => `${time}: ${v ? tr('sichtbar', 'visible') : tr('verborgen', 'hidden')}`, ...l].slice(0, 6)));
    });
  }
}
