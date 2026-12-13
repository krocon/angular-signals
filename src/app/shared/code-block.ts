import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { highlight } from '../core/highlight';

@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="code-block">
      <div class="code-head">
        <span class="code-lang">{{ label() || (lang() === 'ts' ? 'TypeScript' : 'HTML') }}</span>
        <button type="button" class="code-copy" [class.is-copied]="copied()" (click)="copy()"
                [attr.aria-label]="(label() || lang()) + ' kopieren'">
          {{ copied() ? '✓ Kopiert' : 'Kopieren' }}
        </button>
      </div>
      <pre class="code-pre" tabindex="0"><code [innerHTML]="html()"></code></pre>
    </div>
  `,
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<'ts' | 'html'>('ts');
  readonly label = input<string>('');
  readonly html = computed(() => highlight(this.code(), this.lang()));
  readonly copied = signal(false);

  async copy() {
    try {
      await navigator.clipboard.writeText(this.code());
    } catch {
      const ta = document.createElement('textarea');
      ta.value = this.code();
      document.body.append(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600);
  }
}
