import { WritableSignal, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/**
 * A writable signal that is initialised from a query parameter and writes every
 * change back to the URL (replaceUrl), so demo settings can be shared as a link.
 * Must be called in an injection context.
 */
type Widen<T> = T extends number ? number : T extends boolean ? boolean : string;

export function queryParamSignal<T extends string | number | boolean>(
  name: string,
  fallback: T,
): WritableSignal<Widen<T>> {
  const route = inject(ActivatedRoute);
  const router = inject(Router);
  const raw = route.snapshot.queryParamMap.get(name);
  const parsed = raw === null ? fallback : parse(raw, fallback);
  const s = signal<Widen<T>>(parsed as unknown as Widen<T>);
  let first = true;
  effect(() => {
    const v = s();
    if (first) {
      first = false;
      return;
    }
    untracked(() =>
      router.navigate([], {
        relativeTo: route,
        queryParams: { [name]: v === (fallback as unknown) ? null : String(v) },
        queryParamsHandling: 'merge',
        replaceUrl: true,
        preserveFragment: true,
      }),
    );
  });
  return s;
}

function parse<T extends string | number | boolean>(raw: string, fallback: T): T {
  if (typeof fallback === 'number') {
    const n = Number(raw);
    return (Number.isFinite(n) ? n : fallback) as T;
  }
  if (typeof fallback === 'boolean') return (raw === 'true') as T;
  return raw as T;
}
