/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file code-block.spec.ts
 * @description Unit tests of CodeBlockComponent and of its tokenizer: the
 * colors of some languages, the text of the lines, the header, the line
 * numbers, the highlighted lines, the region when the code scrolls and the
 * texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { CodeBlockComponent } from './code-block';
import { languageLabel, tokenizeCode } from '@ohmyopensource/ohmyui-core-js';

/** ResizeObserver whose calls the test makes. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];

  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(): void {
    // The test calls the observers itself.
  }

  disconnect(): void {
    // Nothing to stop.
  }

  /** Calls the observer. */
  fire(): void {
    this.callback([], this as unknown as ResizeObserver);
  }
}

/** Kinds and texts of the colored tokens of a line. */
function colored(code: string, language: string, line = 0): string[] {
  return tokenizeCode(code, language)
    [line].filter((token) => token.type)
    .map((token) => `${token.type}:${token.text}`);
}

describe('tokenizeCode', () => {
  it('should color TypeScript', () => {
    expect(colored("const name: User = load('x', 42); // done", 'ts')).toEqual([
      'keyword:const',
      'type:User',
      'function:load',
      "string:'x'",
      'number:42',
      'comment:// done',
    ]);
  });

  it('should split a block comment at each line', () => {
    const lines = tokenizeCode('/* one\ntwo */ let a', 'js');
    expect(lines).toEqual([
      [{ type: 'comment', text: '/* one' }],
      [
        { type: 'comment', text: 'two */' },
        { type: null, text: ' ' },
        { type: 'keyword', text: 'let' },
        { type: null, text: ' a' },
      ],
    ]);
  });

  it('should color JSON, HTML, CSS and Bash', () => {
    expect(colored('{ "id": "a", "on": true }', 'json')).toEqual([
      'property:"id"',
      'string:"a"',
      'property:"on"',
      'literal:true',
    ]);
    expect(colored('<a href="/x">{{ name }}</a>', 'html')).toEqual([
      'tag:<a',
      'attribute:href',
      'string:"/x"',
      'tag:>',
      'variable:{{ name }}',
      'tag:</a>',
    ]);
    expect(colored('.card { color: var(--x); }', 'css')).toEqual([
      'type:.card',
      'property:color',
      'function:var',
      'variable:--x',
    ]);
    expect(colored('pnpm add --save "$HOME" # go', 'sh')).toEqual([
      'attribute:--save',
      'string:"$HOME"',
      'comment:# go',
    ]);
  });

  it('should keep plain text for other languages', () => {
    expect(tokenizeCode('a\n\nb', 'cobol')).toEqual([
      [{ type: null, text: 'a' }],
      [],
      [{ type: null, text: 'b' }],
    ]);
    expect(languageLabel('ts')).toBe('TypeScript');
    expect(languageLabel('Rust')).toBe('Rust');
  });
});

describe('CodeBlockComponent', () => {
  let fixture: ComponentFixture<CodeBlockComponent>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  async function set(inputs: Record<string, unknown>): Promise<void> {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    fixture = TestBed.createComponent(CodeBlockComponent);
    await set({ code: 'const a = 1;\r\nlet b = "x";\n', language: 'ts' });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show the code without the last line break', () => {
    expect(query('code').textContent).toBe('const a = 1;\nlet b = "x";');
    expect(all('.ohmyui-code-block__line')).toHaveLength(2);
    expect(query('.ohmyui-code-block__keyword').textContent).toBe('const');
    expect(query('.ohmyui-code-block__string').textContent).toBe('"x"');
  });

  it('should show the language, or the file and the language', async () => {
    expect(query('.ohmyui-code-block__title').textContent?.trim()).toBe(
      'TypeScript',
    );
    expect(query('.ohmyui-code-block__language')).toBeNull();
    await set({ filename: 'main.ts' });
    expect(query('.ohmyui-code-block__title').textContent?.trim()).toBe(
      'main.ts',
    );
    expect(query('.ohmyui-code-block__language').textContent).toBe(
      'TypeScript',
    );
  });

  it('should copy the code shown', async () => {
    const copied = vi.fn();
    fixture.componentInstance.copied.subscribe(copied);
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const button = query<HTMLButtonElement>('ohmyui-copy-button button');
    expect(button.getAttribute('aria-label')).toBe('Copy code');
    button.click();
    await fixture.whenStable();
    expect(writeText).toHaveBeenCalledWith('const a = 1;\nlet b = "x";');
    expect(copied).toHaveBeenCalledWith('const a = 1;\nlet b = "x";');
  });

  it('should have no header without a title and without copying', async () => {
    await set({ language: '', copyable: false });
    expect(query('.ohmyui-code-block__header')).toBeNull();
  });

  it('should number the lines from startLine and highlight some', async () => {
    await set({ lineNumbers: true, startLine: 9, highlight: [10] });
    const gutters = all('.ohmyui-code-block__gutter');
    expect(gutters.map((g) => g.dataset['line'])).toEqual(['9', '10']);
    expect(gutters.every((g) => g.getAttribute('aria-hidden'))).toBe(true);
    expect(query('code').textContent).toBe('const a = 1;\nlet b = "x";');
    expect(
      all('.ohmyui-code-block__line').map((line) =>
        line.classList.contains('ohmyui-code-block__line--highlighted'),
      ),
    ).toEqual([false, true]);
    expect(
      query<HTMLElement>('code').style.getPropertyValue(
        '--ohmyui-code-block-digits',
      ),
    ).toBe('2');
  });

  it('should be a focusable region only when it scrolls', async () => {
    const frame = query('.ohmyui-code-block__scroll');
    expect(frame.getAttribute('role')).toBeNull();
    expect(frame.getAttribute('tabindex')).toBeNull();
    Object.defineProperty(frame, 'scrollWidth', { value: 900 });
    Object.defineProperty(frame, 'clientWidth', { value: 300 });
    FakeResizeObserver.instances[0].fire();
    fixture.detectChanges();
    expect(frame.getAttribute('role')).toBe('region');
    expect(frame.getAttribute('tabindex')).toBe('0');
    expect(frame.getAttribute('aria-label')).toBe('Code: TypeScript');
    await set({ filename: 'main.ts' });
    expect(frame.getAttribute('aria-label')).toBe('Code: main.ts');
    await set({ label: 'Example' });
    expect(frame.getAttribute('aria-label')).toBe('Example');
  });

  it('should use the texts of the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    await set({ language: '' });
    const frame = query('.ohmyui-code-block__scroll');
    Object.defineProperty(frame, 'scrollHeight', { value: 900 });
    Object.defineProperty(frame, 'clientHeight', { value: 300 });
    FakeResizeObserver.instances[0].fire();
    fixture.detectChanges();
    expect(frame.getAttribute('aria-label')).toBe('Codice');
    expect(query('ohmyui-copy-button button').getAttribute('aria-label')).toBe(
      'Copia il codice',
    );
  });
});
