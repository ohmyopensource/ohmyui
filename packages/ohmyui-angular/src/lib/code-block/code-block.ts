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
 * @file code-block.ts
 * @description CodeBlockComponent (`ohmyui-code-block`): a block of code
 * with colors for its language, a header with the file name and a copy
 * button, optional line numbers, highlighted lines, wrapping and a maximum
 * height.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { CopyButtonComponent } from '../copy-button/copy-button';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { languageLabel, tokenizeCode } from '@ohmyopensource/ohmyui-core-js';

/** A piece of a shown line, with the CSS class of its kind. */
export interface CodeBlockToken {
  /** CSS class of the kind of the token, `null` for plain text. */
  className: string | null;
  /** Text of the token. */
  text: string;
}

/** A shown line of code. */
export interface CodeBlockLine {
  /** Number of the line, from `startLine`. */
  number: number;
  /** Whether the line is in `highlight`. */
  highlighted: boolean;
  /** Pieces of the line. */
  tokens: CodeBlockToken[];
}

/**
 * A block of code. `language` gives the colors (TypeScript, JavaScript,
 * JSON, HTML, CSS, Bash, Python, Java, Dart, SQL, YAML and their usual
 * aliases) and the name in the header; with another language the code is
 * plain. The header shows `filename`, or the name of the language, and a
 * button that copies the code without the last line break. Line numbers
 * are not read by screen readers and are not copied with the text. When
 * the code scrolls, the block can be reached with Tab and is a region
 * named after the file or the language.
 */
@Component({
  selector: 'ohmyui-code-block',
  standalone: true,
  imports: [NgClass, CopyButtonComponent],
  templateUrl: './code-block.html',
  styleUrl: './code-block.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeBlockComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  /** Code to show. */
  @Input() code = '';
  /** Language of the code, as `ts`, `html` or `bash`. */
  @Input() language = '';
  /** Name of the file shown in the header. */
  @Input() filename = '';
  /**
   * Name of the block for screen readers when it scrolls; "Code: " and the
   * file or the language without it.
   */
  @Input() label = '';
  /** Whether the lines show their numbers. */
  @Input() lineNumbers = false;
  /** Number of the first line. */
  @Input() startLine = 1;
  /** Numbers of the highlighted lines, counted from `startLine`. */
  @Input() highlight: readonly number[] = [];
  /** Whether long lines wrap instead of scrolling sideways. */
  @Input() wrap = false;
  /** CSS height after which the code scrolls, as `320px`. */
  @Input() maxHeight = '';
  /** Whether the header shows the copy button. */
  @Input() copyable = true;

  /** Emitted with the code copied by the button. */
  @Output() copied = new EventEmitter<string>();

  @ViewChild('scroll', { static: true })
  private scrollRef!: ElementRef<HTMLElement>;

  /** Text of the code, with `\n` line breaks and no last line break. */
  text = '';
  /** Shown lines. */
  lines: CodeBlockLine[] = [];
  /** Whether the code scrolls. */
  scrolls = false;
  /** Text of the line breaks between the lines. */
  readonly newline = '\n';

  constructor() {
    afterNextRender(
      () => {
        if (typeof ResizeObserver === 'undefined') return;
        const scroll = this.scrollRef.nativeElement;
        const observer = new ResizeObserver(() => this.measure());
        observer.observe(scroll);
        if (scroll.firstElementChild) {
          observer.observe(scroll.firstElementChild);
        }
        this.destroyRef.onDestroy(() => observer.disconnect());
      },
      { injector: this.injector },
    );
  }

  ngOnChanges(): void {
    this.text = (this.code ?? '').replace(/\r\n?/g, '\n').replace(/\n$/, '');
    const highlighted = new Set(this.highlight ?? []);
    this.lines = tokenizeCode(this.text, this.language ?? '').map(
      (tokens, i) => ({
        number: this.startLine + i,
        highlighted: highlighted.has(this.startLine + i),
        tokens: tokens.map((token) => ({
          className: token.type ? `ohmyui-code-block__${token.type}` : null,
          text: token.text,
        })),
      }),
    );
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['codeBlock'] {
    return this.i18n.messages().codeBlock;
  }

  /** Name of the language, as "TypeScript" for `ts`. */
  get languageName(): string {
    return this.language ? languageLabel(this.language) : '';
  }

  /** Title of the header: the file, or else the language. */
  get title(): string {
    return this.filename || this.languageName;
  }

  /** Whether the block has a header. */
  get hasHeader(): boolean {
    return !!this.title || this.copyable;
  }

  /** Name of the block for screen readers. */
  get name(): string {
    if (this.label) return this.label;
    return this.title
      ? interpolate(this.messages.labelNamed, { name: this.title })
      : this.messages.label;
  }

  /** Number of digits of the last line number. */
  get digits(): number {
    return String(this.startLine + Math.max(this.lines.length - 1, 0)).length;
  }

  /** CSS classes of the block. */
  get classes(): Record<string, boolean> {
    return {
      'ohmyui-code-block--wrap': this.wrap,
      'ohmyui-code-block--numbers': this.lineNumbers,
    };
  }

  /** Checks whether the code scrolls. */
  private measure(): void {
    const scroll = this.scrollRef.nativeElement;
    const scrolls =
      scroll.scrollHeight > scroll.clientHeight + 1 ||
      scroll.scrollWidth > scroll.clientWidth + 1;
    if (scrolls !== this.scrolls) {
      this.scrolls = scrolls;
      this.cdr.markForCheck();
    }
  }
}
