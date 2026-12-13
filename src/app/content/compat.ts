import { Compatibility } from '../core/models';
import { ANGULAR_VERSION, GENERATORS_PEER, GENERATORS_VERSION } from './facets';

export function angularCompat(statement: string, pkg = '@angular/core'): Compatibility {
  return {
    package: pkg,
    verifiedWith: ANGULAR_VERSION,
    statement,
    source: `Typings von ${pkg} ${ANGULAR_VERSION} (JSDoc-Tags)`,
  };
}

export function generatorsCompat(): Compatibility {
  return {
    package: '@ddtmm/angular-signal-generators',
    verifiedWith: GENERATORS_VERSION,
    statement: `peerDependencies: ${GENERATORS_PEER}`,
    source: `package.json von @ddtmm/angular-signal-generators ${GENERATORS_VERSION}`,
  };
}

export const NG_DOCS = {
  signals: { label: 'Angular Guide: Signals', url: 'https://angular.dev/guide/signals' },
  linked: { label: 'Angular Guide: linkedSignal', url: 'https://angular.dev/guide/signals/linked-signal' },
  resource: { label: 'Angular Guide: resource', url: 'https://angular.dev/guide/signals/resource' },
  effect: { label: 'Angular Guide: Effects', url: 'https://angular.dev/guide/signals/effect' },
  rxjs: { label: 'Angular: RxJS-Interop', url: 'https://angular.dev/ecosystem/rxjs-interop' },
};

export const GEN_DOCS = {
  label: 'angular-signal-generators Doku',
  url: 'https://ddtmm.github.io/angular-signal-generators/',
};
