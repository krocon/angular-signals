import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ANGULAR_VERSION, GENERATORS_PEER, GENERATORS_VERSION } from '../content';
import { CodeBlock } from '../shared/code-block';
import { lang } from '../core/i18n';

@Component({
  selector: 'app-getting-started-page',
  imports: [RouterLink, CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (lang() === 'en') {
    <div class="page prose-page">
      <header class="docs-hero">
        <p class="docs-breadcrumb">Start here</p>
        <h1 class="docs-title">Getting Started</h1>
        <p class="docs-lead">From zero to your first signals in three steps – with Angular’s built-in APIs and the <code>&#64;ddtmm/angular-signal-generators</code> library.</p>
      </header>

      <ol class="steps">
        <li class="step">
          <h2>1 · Create an Angular project</h2>
          <p>Signals are part of <code>&#64;angular/core</code> – no extra installation is needed.</p>
          <app-code-block [code]="cmdNew" lang="ts" label="Terminal" />
        </li>
        <li class="step">
          <h2>2 · Install Signal Generators (optional)</h2>
          <p>For utilities such as <a routerLink="/signal/debounceSignal">debounceSignal</a>, <a routerLink="/signal/timerSignal">timerSignal</a> or <a routerLink="/signal/historySignal">historySignal</a>:</p>
          <app-code-block [code]="cmdInstall" lang="ts" label="Terminal" />
        </li>
        <li class="step">
          <h2>3 · Your first component</h2>
          <p><code>signal</code> holds state, <code>computed</code> derives from it, <code>debounceSignal</code> delays it. In the template, signals are called like functions.</p>
          <app-code-block [code]="firstTs" lang="ts" label="search.ts" />
          <app-code-block [code]="firstHtmlEn" lang="html" label="search.html" />
          <p>Try exactly this example live: <a routerLink="/signal/debounceSignal" fragment="demo">debounceSignal demo with timeline →</a></p>
        </li>
      </ol>

      <section class="doc-section" id="grundregeln">
        <h2>The key rules</h2>
        <ul class="bullets">
          <li><strong>Reading = calling:</strong> <code>count()</code>, not <code>count</code>.</li>
          <li><strong>Derive, don’t copy:</strong> Anything that can be computed belongs in <a routerLink="/signal/computed">computed</a> – not in an <a routerLink="/signal/effect">effect</a> that sets another signal.</li>
          <li><strong>New references:</strong> Replace arrays and objects with <code>update(a =&gt; [...a, x])</code> instead of mutating them.</li>
          <li><strong>Injection context:</strong> <code>effect</code>, <code>toSignal</code> and many generators are created in the constructor or as field initializers – or they receive an <code>injector</code>.</li>
        </ul>
      </section>

      <section class="doc-section" id="versionen">
        <h2>Version compatibility</h2>
        <p>Only statements taken directly from the packages. This site was built and checked with the versions listed.</p>
        <div class="table-wrap">
          <table class="param-table">
            <thead><tr><th scope="col">Package</th><th scope="col">Version used</th><th scope="col">Verified statement</th><th scope="col">Source</th></tr></thead>
            <tbody>
              <tr><td><code>&#64;angular/core</code></td><td><code>{{ ng }}</code></td><td><code>linkedSignal</code>, <code>effect</code>, <code>toObservable</code>: <code>&#64;publicApi 20.0</code> · <code>resource</code>: <code>&#64;publicApi 22.0</code></td><td>JSDoc tags in the typings</td></tr>
              <tr><td><code>&#64;angular/forms</code></td><td><code>{{ ng }}</code></td><td><code>&#64;angular/forms/signals</code> &amp; <code>&#64;angular/forms/signals/compat</code>: <code>&#64;publicApi 22.0</code></td><td>JSDoc tags in the typings</td></tr>
              <tr><td><code>&#64;ddtmm/angular-signal-generators</code></td><td><code>{{ gen }}</code></td><td>peerDependencies: <code>{{ peer }}</code></td><td>The package’s package.json</td></tr>
            </tbody>
          </table>
        </div>
        <p class="callout">Placeholder: a matrix of which older library versions match which Angular versions is deliberately left out, because it was not checked against the packages. See the <a href="https://github.com/DDtMM/angular-signal-generators" target="_blank" rel="noopener">library’s repository ↗</a>.</p>
      </section>

      <section class="doc-section" id="weiter">
        <h2>What’s next?</h2>
        <div class="next-grid">
          <a class="next-card" routerLink="/katalog"><strong>Catalog</strong><span>Filter all signals by category and use case.</span></a>
          <a class="next-card" routerLink="/katalog" [queryParams]="{ cat: 'forms' }"><strong>Signal Forms</strong><span>Schemas, nesting, async validation, custom controls &amp; migration.</span></a>
          <a class="next-card" routerLink="/api"><strong>API reference</strong><span>Every signature at a glance.</span></a>
          <a class="next-card" routerLink="/signal/computed" fragment="demo"><strong>Try the timeline</strong><span>Two inputs, one derived output – step by step.</span></a>
          <a class="next-card" href="https://angular.dev/playground" target="_blank" rel="noopener"><strong>Angular Playground ↗</strong><span>Run your own code in the official browser playground.</span></a>
        </div>
      </section>
    </div>
    } @else {
    <div class="page prose-page">
      <header class="docs-hero">
        <p class="docs-breadcrumb">Einstieg</p>
        <h1 class="docs-title">Getting Started</h1>
        <p class="docs-lead">In drei Schritten von null zu den ersten Signals – mit den Angular-Bordmitteln und der Bibliothek <code>&#64;ddtmm/angular-signal-generators</code>.</p>
      </header>

      <ol class="steps">
        <li class="step">
          <h2>1 · Angular-Projekt anlegen</h2>
          <p>Signals sind Teil von <code>&#64;angular/core</code> – es ist keine zusätzliche Installation nötig.</p>
          <app-code-block [code]="cmdNew" lang="ts" label="Terminal" />
        </li>
        <li class="step">
          <h2>2 · Signal-Generators installieren (optional)</h2>
          <p>Für Utilities wie <a routerLink="/signal/debounceSignal">debounceSignal</a>, <a routerLink="/signal/timerSignal">timerSignal</a> oder <a routerLink="/signal/historySignal">historySignal</a>:</p>
          <app-code-block [code]="cmdInstall" lang="ts" label="Terminal" />
        </li>
        <li class="step">
          <h2>3 · Erste Komponente</h2>
          <p><code>signal</code> hält Zustand, <code>computed</code> leitet ab, <code>debounceSignal</code> verzögert. Im Template werden Signals wie Funktionen aufgerufen.</p>
          <app-code-block [code]="firstTs" lang="ts" label="search.ts" />
          <app-code-block [code]="firstHtml" lang="html" label="search.html" />
          <p>Probiere genau dieses Beispiel live aus: <a routerLink="/signal/debounceSignal" fragment="demo">debounceSignal-Demo mit Zeitstrahl →</a></p>
        </li>
      </ol>

      <section class="doc-section" id="grundregeln">
        <h2>Die wichtigsten Regeln</h2>
        <ul class="bullets">
          <li><strong>Lesen = aufrufen:</strong> <code>count()</code>, nicht <code>count</code>.</li>
          <li><strong>Ableiten statt kopieren:</strong> Was sich berechnen lässt, gehört in <a routerLink="/signal/computed">computed</a> – nicht in einen <a routerLink="/signal/effect">effect</a>, der ein anderes Signal setzt.</li>
          <li><strong>Neue Referenzen:</strong> Arrays und Objekte mit <code>update(a =&gt; [...a, x])</code> ersetzen, nicht mutieren.</li>
          <li><strong>Injection Context:</strong> <code>effect</code>, <code>toSignal</code> und viele Generators werden im Konstruktor oder als Feld-Initialisierer erzeugt – oder bekommen einen <code>injector</code>.</li>
        </ul>
      </section>

      <section class="doc-section" id="versionen">
        <h2>Versionskompatibilität</h2>
        <p>Nur Angaben, die direkt aus den Paketen stammen. Diese Seite wurde mit den genannten Versionen gebaut und geprüft.</p>
        <div class="table-wrap">
          <table class="param-table">
            <thead><tr><th scope="col">Paket</th><th scope="col">Verwendete Version</th><th scope="col">Verifizierte Angabe</th><th scope="col">Quelle</th></tr></thead>
            <tbody>
              <tr><td><code>&#64;angular/core</code></td><td><code>{{ ng }}</code></td><td><code>linkedSignal</code>, <code>effect</code>, <code>toObservable</code>: <code>&#64;publicApi 20.0</code> · <code>resource</code>: <code>&#64;publicApi 22.0</code></td><td>JSDoc-Tags in den Typings</td></tr>
              <tr><td><code>&#64;angular/forms</code></td><td><code>{{ ng }}</code></td><td><code>&#64;angular/forms/signals</code> &amp; <code>&#64;angular/forms/signals/compat</code>: <code>&#64;publicApi 22.0</code></td><td>JSDoc-Tags in den Typings</td></tr>
              <tr><td><code>&#64;ddtmm/angular-signal-generators</code></td><td><code>{{ gen }}</code></td><td>peerDependencies: <code>{{ peer }}</code></td><td>package.json des Pakets</td></tr>
            </tbody>
          </table>
        </div>
        <p class="callout">Platzhalter: Eine Matrix, welche älteren Versionen der Bibliothek zu welchen Angular-Versionen passen, ist hier bewusst nicht aufgeführt, weil sie nicht gegen die Pakete geprüft wurde. Siehe <a href="https://github.com/DDtMM/angular-signal-generators" target="_blank" rel="noopener">Repository der Bibliothek ↗</a>.</p>
      </section>

      <section class="doc-section" id="weiter">
        <h2>Wie geht es weiter?</h2>
        <div class="next-grid">
          <a class="next-card" routerLink="/katalog"><strong>Katalog</strong><span>Alle Signals nach Kategorie und Anwendungsfall filtern.</span></a>
          <a class="next-card" routerLink="/katalog" [queryParams]="{ cat: 'forms' }"><strong>Signal Forms</strong><span>Schemas, Verschachtelung, Async, Custom Controls &amp; Migration.</span></a>
          <a class="next-card" routerLink="/api"><strong>API-Referenz</strong><span>Alle Signaturen auf einen Blick.</span></a>
          <a class="next-card" routerLink="/signal/computed" fragment="demo"><strong>Zeitstrahl ausprobieren</strong><span>Zwei Eingaben, eine abgeleitete Ausgabe – Schritt für Schritt.</span></a>
          <a class="next-card" href="https://angular.dev/playground" target="_blank" rel="noopener"><strong>Angular Playground ↗</strong><span>Eigenen Code im offiziellen Browser-Playground ausführen.</span></a>
        </div>
      </section>
    </div>
    }
  `,
})
export class GettingStartedPage {
  readonly lang = lang;
  readonly ng = ANGULAR_VERSION;
  readonly gen = GENERATORS_VERSION;
  readonly peer = GENERATORS_PEER;
  readonly cmdNew = 'npx @angular/cli@latest new my-signals-app\ncd my-signals-app\nnpm start';
  readonly cmdInstall = 'npm install @ddtmm/angular-signal-generators';
  readonly firstTs = `import { Component, computed, signal } from '@angular/core';
import { debounceSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-search', templateUrl: './search.html' })
export class Search {
  readonly query = signal('');
  readonly debounced = debounceSignal(this.query, 500);
  readonly length = computed(() => this.debounced().length);
}`;
  readonly firstHtml = `<input [value]="query()" (input)="query.set($any($event.target).value)">
<p>Gesucht wird nach: {{ debounced() }} ({{ length() }} Zeichen)</p>`;
  readonly firstHtmlEn = `<input [value]="query()" (input)="query.set($any($event.target).value)">
<p>Searching for: {{ debounced() }} ({{ length() }} characters)</p>`;
}
