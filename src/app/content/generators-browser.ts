import { SignalEntry } from '../core/models';
import { gen } from './gen-helper';

export const BROWSER_ENTRIES: SignalEntry[] = [
  gen({
    id: 'eventSignal',
    name: 'eventSignal',
    category: 'browser',
    useCases: ['user-input', 'dom-observation'],
    concepts: ['dom', 'readonly', 'injection-context'],
    tags: ['event', 'listener', 'maus', 'renderer2'],
    summary: 'Hört auf ein DOM-Event und stellt den (per Selector abgebildeten) Event-Wert als Signal bereit.',
    purpose: [
      '`eventSignal(target, eventName, selector?)` registriert einen Listener auf `window`, `document`, `body`, einem `ElementRef` oder allem, was `Renderer2` unterstützt. Das Ziel darf selbst ein Signal sein, z. B. aus `viewChild`.',
      'Ohne `initialValue` ist der Wert bis zum ersten Event `undefined`.',
    ],
    signatures: [
      { label: 'mit Selector', code: `declare function eventSignal<T>(source: ValueSource<EventSignalTarget>, eventName: string, selector: (event: any) => T, options: EventSignalOptions<T> & {
    initialValue: T;
}): Signal<T>;` },
      { label: 'ohne Selector', code: `declare function eventSignal(source: ValueSource<EventSignalTarget>, eventName: string, options?: EventSignalOptions<any> & {
    initialValue?: any;
}): Signal<any>;` },
    ],
    params: [
      { name: 'source', type: 'ValueSource<EventSignalTarget>', description: "'window' | 'document' | 'body' | ElementRef | … – auch als Signal." },
      { name: 'eventName', type: 'string', description: 'Name des DOM-Events.' },
      { name: 'selector', type: '(event) => T', description: 'Bildet das Event auf den Signal-Wert ab.', optional: true },
      { name: 'options.initialValue', type: 'T', description: 'Wert bis zum ersten Event.', optional: true },
    ],
    returns: { type: 'Signal<T>', description: 'Nur lesbares Signal mit dem letzten abgebildeten Event.' },
    inputs: [{ name: 'pointermove', type: 'PointerEvent', description: 'Mausbewegung über der Fläche.' }],
    outputs: [{ name: 'pos()', type: '{ x: number; y: number }', description: 'Position relativ zur Fläche.' }],
    whenUseful: ['Tastatur-Shortcuts, Pointer-Positionen, Scroll-Events ohne manuelles `addEventListener`/`removeEventListener`.'],
    onChange: 'Jedes Event ruft den Selector auf und setzt das Ergebnis. Wechselt das Ziel (Signal-Quelle), wird der Listener umgehängt.',
    pitfalls: ['Hochfrequente Events (pointermove, scroll) erzeugen viele Änderungen – ggf. mit `throttleSignal` kombinieren.', 'Braucht einen Injection Context oder `injector`.'],
    related: ['throttleSignal', 'resizeSignal', 'mediaQuerySignal'],
    code: {
      ts: `import { Component, ElementRef, viewChild } from '@angular/core';
import { eventSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-pad', templateUrl: './pad.html' })
export class Pad {
  readonly pad = viewChild.required<ElementRef<HTMLElement>>('pad');
  readonly pos = eventSignal(this.pad, 'pointermove',
    (e: PointerEvent) => ({ x: Math.round(e.offsetX), y: Math.round(e.offsetY) }),
    { initialValue: { x: 0, y: 0 } });
}`,
      html: `<div #pad class="pad">x: {{ pos().x }} · y: {{ pos().y }}</div>`,
    },
    demo: {},
  }),
  gen({
    id: 'mediaQuerySignal',
    name: 'mediaQuerySignal',
    category: 'browser',
    useCases: ['dom-observation'],
    concepts: ['dom', 'transformed', 'injection-context'],
    tags: ['media query', 'responsive', 'prefers-color-scheme', 'breakpoint'],
    summary: 'Liefert `{ matches, media }` einer CSS-Media-Query und aktualisiert sich bei Änderungen.',
    purpose: [
      'Mit einem String entsteht ein schreibbares Signal: `set(query)` wechselt die Query. Mit einer reaktiven Quelle folgt die Query dem Quell-Signal.',
      'Ressourcen werden im Injection Context automatisch freigegeben; mit `manualDestroy` gibst du sie über `destroy()` selbst frei.',
    ],
    signatures: [
      { label: 'schreibbar', code: 'declare function mediaQuerySignal(querySource: string, options?: MediaQueryWriteableSignalOptions): MediaQuerySignal;' },
      { label: 'aus einer Quelle', code: 'declare function mediaQuerySignal(querySource: ReactiveSource<string>, options?: MediaQuerySignalOptions): DestroyableSignal<MediaQueryState>;' },
    ],
    params: [
      { name: 'querySource', type: 'string | ReactiveSource<string>', description: 'Media Query, z. B. `(min-width: 800px)`.' },
      { name: 'options.manualDestroy', type: 'boolean', description: 'Freigabe über `destroy()` statt Injection Context.', optional: true },
    ],
    returns: { type: 'MediaQuerySignal', description: 'Signal mit `MediaQueryState` (`matches`, `media`), `set`, `update`, `destroy`.' },
    inputs: [{ name: 'query.set()', type: 'string', description: 'Neue Media Query.' }],
    outputs: [{ name: 'query().matches', type: 'boolean', description: 'Ob die Query zutrifft.' }],
    whenUseful: ['Layout-Entscheidungen in TypeScript, Dark-Mode-Erkennung, `prefers-reduced-motion`.'],
    onChange: 'Ändert sich das Ergebnis der Query (z. B. Fensterbreite), wird ein neuer Zustand gesetzt. Eine neue Query ersetzt den Listener.',
    pitfalls: ['Für reines Styling ist CSS die bessere Wahl; das Signal lohnt sich, wenn Logik davon abhängt.'],
    related: ['resizeSignal', 'eventSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { mediaQuerySignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-breakpoint', templateUrl: './breakpoint.html' })
export class Breakpoint {
  readonly query = mediaQuerySignal('(min-width: 900px)');
}`,
      html: `<input [value]="query().media" (change)="query.set($any($event.target).value)">
<p>{{ query().matches ? 'trifft zu' : 'trifft nicht zu' }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'resizeSignal',
    name: 'resizeSignal',
    category: 'browser',
    useCases: ['dom-observation'],
    concepts: ['dom', 'injection-context'],
    tags: ['resizeobserver', 'größe', 'layout', 'element'],
    summary: 'Beobachtet die Größe eines Elements mit `ResizeObserver` und liefert die Einträge als Signal.',
    purpose: ['Das Signal enthält die `ResizeObserverEntry[]` der letzten Benachrichtigung. Das beobachtete Element kann ein `ElementRef`, ein Element oder ein Signal davon sein.'],
    signatures: [
      { code: 'declare function resizeSignal(source: ResizeSignalValue, options?: ResizeSignalOptions): ResizeSignal;' },
      { label: 'aus einer Quelle', code: 'declare function resizeSignal(source: ReactiveSource<ResizeSignalValue>, options?: ResizeSignalOptions): Signal<ResizeObserverEntry[]>;' },
    ],
    params: [
      { name: 'source', type: 'ElementRef | Element | null | undefined', description: 'Zu beobachtendes Element (oder Signal davon).' },
      { name: 'options.box', type: 'ResizeObserverBoxOptions', description: 'Aus `ResizeObserverOptions`.', optional: true },
    ],
    returns: { type: 'ResizeSignal | Signal<ResizeObserverEntry[]>', description: 'Einträge des ResizeObservers.' },
    inputs: [{ name: 'Element-Größe', type: 'CSS resize', description: 'Ziehe die Ecke der Box.' }],
    outputs: [{ name: 'size()[0].contentRect', type: 'DOMRectReadOnly', description: 'Breite und Höhe.' }],
    whenUseful: ['Container-abhängige Darstellung in TS, Charts, virtuelle Listen.'],
    onChange: 'Der Browser meldet Größenänderungen gesammelt; jede Meldung setzt das Array neu.',
    pitfalls: ['Initial kann das Array leer sein, bis der Observer das erste Mal meldet.'],
    related: ['intersectionSignal', 'mutationSignal', 'mediaQuerySignal'],
    code: {
      ts: `import { Component, ElementRef, computed, viewChild } from '@angular/core';
import { resizeSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-box', templateUrl: './box.html' })
export class Box {
  readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  readonly entries = resizeSignal(this.box);
  readonly width = computed(() => Math.round(this.entries()[0]?.contentRect.width ?? 0));
}`,
      html: `<div #box class="resizable">Breite: {{ width() }} px</div>`,
    },
    demo: {},
  }),
  gen({
    id: 'intersectionSignal',
    name: 'intersectionSignal',
    category: 'browser',
    useCases: ['dom-observation'],
    concepts: ['dom', 'injection-context'],
    tags: ['intersectionobserver', 'sichtbar', 'lazy', 'scroll'],
    summary: 'Meldet über `IntersectionObserver`, ob und wie weit ein Element sichtbar ist.',
    purpose: ['Das Signal enthält die `IntersectionObserverEntry[]` der letzten Meldung. Optionen wie `threshold`, `rootMargin` und `root` werden an den Observer weitergegeben.'],
    signatures: [
      { code: 'declare function intersectionSignal(source: IntersectionSignalValue, options?: IntersectionObserverOptions): IntersectionSignal;' },
      { label: 'aus einer Quelle', code: 'declare function intersectionSignal(source: ReactiveSource<IntersectionSignalValue>, options?: IntersectionObserverOptions): Signal<IntersectionObserverEntry[]>;' },
    ],
    params: [
      { name: 'source', type: 'ElementRef | Element | null | undefined', description: 'Beobachtetes Element.' },
      { name: 'options.root', type: 'Document | ElementRef | Element | null', description: 'Scroll-Container.', optional: true },
      { name: 'options.threshold', type: 'number | number[]', description: 'Schwellen für Meldungen.', optional: true },
    ],
    returns: { type: 'IntersectionSignal | Signal<IntersectionObserverEntry[]>', description: 'Einträge des Observers.' },
    inputs: [{ name: 'Scrollposition', type: 'Scroll', description: 'Scrolle in der Box.' }],
    outputs: [{ name: 'entries()[0].intersectionRatio', type: 'number', description: 'Sichtbarer Anteil.' }],
    whenUseful: ['Lazy Loading, Infinite Scroll, „gesehen“-Tracking, Animationen beim Einblenden.'],
    onChange: 'Bei Überschreiten einer Schwelle meldet der Observer; das Signal wird mit den neuen Einträgen gesetzt.',
    pitfalls: ['Ohne `threshold`-Liste kommen nur Meldungen beim Ein-/Austreten.'],
    related: ['resizeSignal', 'mutationSignal'],
    code: {
      ts: `import { Component, ElementRef, computed, viewChild } from '@angular/core';
import { intersectionSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-reveal', templateUrl: './reveal.html' })
export class Reveal {
  readonly target = viewChild.required<ElementRef<HTMLElement>>('target');
  readonly entries = intersectionSignal(this.target, { threshold: [0, 0.25, 0.5, 0.75, 1] });
  readonly ratio = computed(() => this.entries()[0]?.intersectionRatio ?? 0);
}`,
      html: `<div class="scroller">
  <div class="spacer"></div>
  <div #target class="target">{{ (ratio() * 100).toFixed(0) }} % sichtbar</div>
  <div class="spacer"></div>
</div>`,
    },
    demo: {},
  }),
  gen({
    id: 'mutationSignal',
    name: 'mutationSignal',
    category: 'browser',
    useCases: ['dom-observation', 'debugging'],
    concepts: ['dom', 'injection-context'],
    tags: ['mutationobserver', 'dom', 'attribute', 'childList'],
    summary: 'Beobachtet DOM-Änderungen mit `MutationObserver` und liefert die `MutationRecord[]` als Signal.',
    purpose: ['Ohne Optionen werden laut Doku Attribute beobachtet. Mit `childList`, `subtree`, `characterData` usw. aus `MutationObserverInit` erweiterst du die Beobachtung.'],
    signatures: [
      { code: 'declare function mutationSignal(source: MutationSignalValue, options?: MutationSignalOptions): MutationSignal;' },
      { label: 'aus einer Quelle', code: 'declare function mutationSignal(source: ReactiveSource<MutationSignalValue>, options?: MutationSignalOptions): Signal<MutationRecord[]>;' },
    ],
    params: [
      { name: 'source', type: 'ElementRef | Node | null | undefined', description: 'Beobachteter Knoten.' },
      { name: 'options', type: 'MutationObserverInit', description: 'z. B. `childList`, `attributes`, `subtree`.', optional: true },
    ],
    returns: { type: 'MutationSignal | Signal<MutationRecord[]>', description: 'Records der letzten Meldung.' },
    inputs: [{ name: 'DOM-Änderung', type: 'Aktion', description: 'Kind hinzufügen, Attribut ändern.' }],
    outputs: [{ name: 'records()', type: 'MutationRecord[]', description: 'Letzte Änderungen.' }],
    whenUseful: ['Auf DOM-Änderungen fremder Bibliotheken reagieren, Content-Editable, Debugging.'],
    onChange: 'Der Observer bündelt Änderungen; jede Meldung setzt das Signal auf die neuen Records.',
    pitfalls: ['Mit `subtree` auf großen Bäumen entstehen viele Records.'],
    related: ['resizeSignal', 'intersectionSignal'],
    code: {
      ts: `import { Component, ElementRef, viewChild } from '@angular/core';
import { mutationSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-watch-dom', templateUrl: './watch-dom.html' })
export class WatchDom {
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  readonly records = mutationSignal(this.host, { childList: true, attributes: true });
}`,
      html: `<div #host class="host"></div>
<p>Letzte Records: {{ records().length }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'onlineSignal',
    name: 'onlineSignal',
    category: 'browser',
    useCases: ['dom-observation'],
    concepts: ['readonly', 'injection-context'],
    tags: ['online', 'offline', 'netzwerk', 'navigator'],
    summary: 'Spiegelt `navigator.onLine` und die online/offline-Events des Fensters als Signal.',
    purpose: ['Der Startwert stammt aus `navigator.onLine`; danach aktualisieren die `online`- und `offline`-Events den Wert. `undefined`, wenn die API fehlt.'],
    signatures: [{ code: 'declare function onlineSignal(options?: OnlineSignalOptions): Signal<boolean | undefined>;' }],
    params: [{ name: 'options.injector', type: 'Injector', description: 'Außerhalb des Injection Context.', optional: true }],
    returns: { type: 'Signal<boolean | undefined>', description: 'true, false oder undefined.' },
    inputs: [{ name: 'Netzwerkstatus', type: 'Browser', description: 'In den DevTools „Offline“ simulieren.' }],
    outputs: [{ name: 'online()', type: 'boolean | undefined', description: 'Aktueller Status.' }],
    whenUseful: ['Offline-Hinweise, Synchronisation pausieren.'],
    onChange: 'Ein `online`/`offline`-Event setzt den neuen Status.',
    pitfalls: ['Laut Doku garantiert „online“ nicht, dass ein bestimmter Server oder das Internet erreichbar ist.'],
    related: ['pageVisibleSignal', 'eventSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { onlineSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-net', templateUrl: './net.html' })
export class NetStatus {
  readonly online = onlineSignal();
}`,
      html: `<p>{{ online() ? 'Online' : 'Offline' }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'pageVisibleSignal',
    name: 'pageVisibleSignal',
    category: 'browser',
    useCases: ['dom-observation', 'scheduling'],
    concepts: ['readonly', 'injection-context'],
    tags: ['visibility', 'tab', 'hintergrund', 'document'],
    summary: 'Meldet über `document.visibilityState`, ob die Seite gerade sichtbar ist.',
    purpose: ['Hört auf `visibilitychange`. `true` = sichtbar, `false` = verborgen, `undefined` = API nicht verfügbar.'],
    signatures: [{ code: 'declare function pageVisibleSignal(options?: PageVisibleSignalOptions): Signal<boolean | undefined>;' }],
    params: [{ name: 'options.injector', type: 'Injector', description: 'Außerhalb des Injection Context.', optional: true }],
    returns: { type: 'Signal<boolean | undefined>', description: 'Sichtbarkeit der Seite.' },
    inputs: [{ name: 'Tab-Wechsel', type: 'Browser', description: 'Wechsle kurz in einen anderen Tab.' }],
    outputs: [{ name: 'visible()', type: 'boolean | undefined', description: 'Sichtbarkeit.' }],
    whenUseful: ['Polling und Animationen pausieren, wenn niemand hinsieht.'],
    onChange: 'Jedes `visibilitychange`-Event setzt den neuen Zustand.',
    pitfalls: ['Laut Doku sagt Sichtbarkeit nichts über den Fokus aus.'],
    related: ['onlineSignal', 'timerSignal'],
    code: {
      ts: `import { Component, effect, signal } from '@angular/core';
import { pageVisibleSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-visibility', templateUrl: './visibility.html' })
export class Visibility {
  readonly visible = pageVisibleSignal();
  readonly log = signal<string[]>([]);

  constructor() {
    effect(() => {
      const v = this.visible();
      this.log.update(l => [...l, v ? 'sichtbar' : 'verborgen']);
    });
  }
}`,
      html: `<p>Seite ist {{ visible() ? 'sichtbar' : 'verborgen' }}</p>`,
    },
    demo: {},
  }),
];
