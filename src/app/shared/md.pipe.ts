import { Pipe, PipeTransform } from '@angular/core';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Minimal inline markdown: `code`, **bold** and *italic*. Input is escaped first. */
@Pipe({ name: 'md' })
export class MdPipe implements PipeTransform {
  transform(value: string | undefined | null): string {
    if (!value) return '';
    return escape(value)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }
}
