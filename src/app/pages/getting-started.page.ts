import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ANGULAR_VERSION, GENERATORS_PEER, GENERATORS_VERSION } from '../content';
import { CodeBlock } from '../shared/code-block';

@Component({
  selector: 'app-getting-started-page',
  imports: [RouterLink, CodeBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container page prose-page">
      <nav class="breadcrumbs" aria-label="Brotkrumen"><a routerLink="/">Start</a><span aria-hidden="true">/</span><span aria-current="page">Getting Started</span></nav>
      <header class="page-head">
        <h1 class="page-title">Getting Started</h1>
        <p class="page-lead">In drei Schritten von null zu den ersten Signals – mit den Angular-Bordmitteln und der Bibliothek <code>&#64;ddtmm/angular-signal-generators</code>.</p>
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
          <a class="next-card" routerLink="/api"><strong>API-Referenz</strong><span>Alle Signaturen auf einen Blick.</span></a>
          <a class="next-card" routerLink="/signal/computed" fragment="demo"><strong>Zeitstrahl ausprobieren</strong><span>Zwei Eingaben, eine abgeleitete Ausgabe – Schritt für Schritt.</span></a>
          <a class="next-card" href="https://angular.dev/playground" target="_blank" rel="noopener"><strong>Angular Playground ↗</strong><span>Eigenen Code im offiziellen Browser-Playground ausführen.</span></a>
        </div>
      </section>
    </div>
  `,
})
export class GettingStartedPage {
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
}
