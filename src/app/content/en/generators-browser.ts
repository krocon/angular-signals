import { EnMap } from './types';

export const EN_BROWSER: EnMap = {
  eventSignal: {
    summary: 'Listens to a DOM event and exposes the event value (optionally mapped by a selector) as a signal.',
    purpose: [
      '`eventSignal(target, eventName, selector?)` registers a listener on `window`, `document`, `body`, an `ElementRef` or anything else `Renderer2` supports. The target can itself be a signal, e.g. from `viewChild`.',
      'Without `initialValue`, the value is `undefined` until the first event.',
    ],
    signatureLabels: ['with selector', 'without selector'],
    params: {
      source: "'window' | 'document' | 'body' | ElementRef | … – also as a signal.",
      eventName: 'Name of the DOM event.',
      selector: 'Maps the event to the signal value.',
      'options.initialValue': 'Value until the first event.',
    },
    returns: 'Read-only signal holding the last mapped event.',
    inputs: {
      pointermove: 'Mouse movement over the area.',
    },
    outputs: {
      'pos()': 'Position relative to the area.',
    },
    whenUseful: [
      'Keyboard shortcuts, pointer positions, scroll events without manual `addEventListener`/`removeEventListener`.',
    ],
    onChange:
      'Every event calls the selector and sets the result. If the target (signal source) changes, the listener is moved over.',
    pitfalls: [
      'High-frequency events (pointermove, scroll) produce many changes – consider combining with `throttleSignal`.',
      'Requires an injection context or an `injector`.',
    ],
    tags: ['event', 'listener', 'mouse', 'renderer2'],
  },
  mediaQuerySignal: {
    summary: 'Provides `{ matches, media }` of a CSS media query and updates when it changes.',
    purpose: [
      'With a string it creates a writable signal: `set(query)` switches the query. With a reactive source, the query follows the source signal.',
      'Resources are released automatically in an injection context; with `manualDestroy` you release them yourself via `destroy()`.',
    ],
    signatureLabels: ['writable', 'from a source'],
    params: {
      querySource: 'Media query, e.g. `(min-width: 800px)`.',
      'options.manualDestroy': 'Release via `destroy()` instead of the injection context.',
    },
    returns: 'Signal with `MediaQueryState` (`matches`, `media`), `set`, `update`, `destroy`.',
    inputs: {
      'query.set()': 'New media query.',
    },
    outputs: {
      'query().matches': 'Whether the query matches.',
    },
    whenUseful: ['Layout decisions in TypeScript, dark mode detection, `prefers-reduced-motion`.'],
    onChange:
      'When the result of the query changes (e.g. window width), a new state is set. A new query replaces the listener.',
    pitfalls: ['For pure styling, CSS is the better choice; the signal pays off when logic depends on it.'],
    tags: ['media query', 'responsive', 'prefers-color-scheme', 'breakpoint'],
    code: {
      html: `<input [value]="query().media" (change)="query.set($any($event.target).value)">
<p>{{ query().matches ? 'matches' : 'does not match' }}</p>`,
    },
  },
  resizeSignal: {
    summary: 'Observes the size of an element with `ResizeObserver` and provides the entries as a signal.',
    purpose: [
      'The signal holds the `ResizeObserverEntry[]` of the last notification. The observed element can be an `ElementRef`, an element or a signal of either.',
    ],
    signatureLabels: [undefined, 'from a source'],
    params: {
      source: 'Element to observe (or a signal of it).',
      'options.box': 'From `ResizeObserverOptions`.',
    },
    returns: 'Entries of the ResizeObserver.',
    inputs: {
      'Element-Größe': 'Drag the corner of the box.',
    },
    outputs: {
      'size()[0].contentRect': 'Width and height.',
    },
    whenUseful: ['Container-dependent rendering in TS, charts, virtual lists.'],
    onChange: 'The browser reports size changes in batches; each notification sets the array anew.',
    pitfalls: ['Initially the array can be empty until the observer reports for the first time.'],
    tags: ['resizeobserver', 'size', 'layout', 'element'],
    code: {
      html: `<div #box class="resizable">Width: {{ width() }} px</div>`,
    },
  },
  intersectionSignal: {
    summary: 'Reports via `IntersectionObserver` whether and how much of an element is visible.',
    purpose: [
      'The signal holds the `IntersectionObserverEntry[]` of the last notification. Options such as `threshold`, `rootMargin` and `root` are passed on to the observer.',
    ],
    signatureLabels: [undefined, 'from a source'],
    params: {
      source: 'Observed element.',
      'options.root': 'Scroll container.',
      'options.threshold': 'Thresholds for notifications.',
    },
    returns: 'Entries of the observer.',
    inputs: {
      Scrollposition: 'Scroll inside the box.',
    },
    outputs: {
      'entries()[0].intersectionRatio': 'Visible fraction.',
    },
    whenUseful: ['Lazy loading, infinite scroll, “seen” tracking, reveal animations.'],
    onChange: 'When a threshold is crossed, the observer reports; the signal is set to the new entries.',
    pitfalls: ['Without a `threshold` list, you only get notifications on entering and leaving.'],
    tags: ['intersectionobserver', 'visible', 'lazy', 'scroll'],
    code: {
      html: `<div class="scroller">
  <div class="spacer"></div>
  <div #target class="target">{{ (ratio() * 100).toFixed(0) }} % visible</div>
  <div class="spacer"></div>
</div>`,
    },
  },
  mutationSignal: {
    summary: 'Observes DOM changes with `MutationObserver` and provides the `MutationRecord[]` as a signal.',
    purpose: [
      'According to the docs, attributes are observed when no options are given. With `childList`, `subtree`, `characterData` etc. from `MutationObserverInit` you extend the observation.',
    ],
    signatureLabels: [undefined, 'from a source'],
    params: {
      source: 'Observed node.',
      options: 'e.g. `childList`, `attributes`, `subtree`.',
    },
    returns: 'Records of the last notification.',
    inputs: {
      'DOM-Änderung': 'Add a child, change an attribute.',
    },
    outputs: {
      'records()': 'Latest changes.',
    },
    whenUseful: ['Reacting to DOM changes made by third-party libraries, content-editable, debugging.'],
    onChange: 'The observer batches changes; each notification sets the signal to the new records.',
    pitfalls: ['Using `subtree` on large trees produces many records.'],
    tags: ['mutationobserver', 'dom', 'attribute', 'childList'],
    code: {
      html: `<div #host class="host"></div>
<p>Latest records: {{ records().length }}</p>`,
    },
  },
  onlineSignal: {
    summary: 'Mirrors `navigator.onLine` and the window’s online/offline events as a signal.',
    purpose: [
      'The initial value comes from `navigator.onLine`; after that, the `online` and `offline` events update the value. `undefined` if the API is missing.',
    ],
    params: {
      'options.injector': 'Outside of an injection context.',
    },
    returns: 'true, false or undefined.',
    inputs: {
      Netzwerkstatus: 'Simulate “Offline” in the DevTools.',
    },
    outputs: {
      'online()': 'Current status.',
    },
    whenUseful: ['Offline notices, pausing synchronization.'],
    onChange: 'An `online`/`offline` event sets the new status.',
    pitfalls: ['According to the docs, “online” does not guarantee that a particular server or the internet is reachable.'],
    tags: ['online', 'offline', 'network', 'navigator'],
  },
  pageVisibleSignal: {
    summary: 'Reports via `document.visibilityState` whether the page is currently visible.',
    purpose: [
      'Listens to `visibilitychange`. `true` = visible, `false` = hidden, `undefined` = API not available.',
    ],
    params: {
      'options.injector': 'Outside of an injection context.',
    },
    returns: 'Visibility of the page.',
    inputs: {
      'Tab-Wechsel': 'Briefly switch to another tab.',
    },
    outputs: {
      'visible()': 'Visibility.',
    },
    whenUseful: ['Pause polling and animations when nobody is looking.'],
    onChange: 'Every `visibilitychange` event sets the new state.',
    pitfalls: ['According to the docs, visibility says nothing about focus.'],
    tags: ['visibility', 'tab', 'background', 'document'],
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
      this.log.update(l => [...l, v ? 'visible' : 'hidden']);
    });
  }
}`,
      html: `<p>Page is {{ visible() ? 'visible' : 'hidden' }}</p>`,
    },
  },
};
