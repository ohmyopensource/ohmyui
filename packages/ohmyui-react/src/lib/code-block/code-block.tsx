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
 * @file code-block.tsx
 * @description CodeBlock (`ohmyui-code-block`): a block of code with colors for
 * its language, a header with the file name and a copy button, optional line
 * numbers, highlighted lines, wrapping and a maximum height. It renders the
 * same HTML as CodeBlockComponent of the Angular library.
 */

'use client';

import {
  Fragment,
  createElement,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';
import {
  codeLineDigits,
  codeLines,
  codeText,
  interpolate,
  languageLabel,
  tokenizeCode,
  type CodeLine,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiCopyButton } from '../copy-button/copy-button.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Props of CodeBlock. */
export interface OhmyuiCodeBlockProps {
  /** Code to show. */
  code?: string;
  /** Language of the code, as `ts`, `html` or `bash`. */
  language?: string;
  /** Name of the file shown in the header. */
  filename?: string;
  /**
   * Name of the block for screen readers when it scrolls; "Code: " and the
   * file or the language without it.
   */
  label?: string;
  /** Whether the lines show their numbers. */
  lineNumbers?: boolean;
  /** Number of the first line. */
  startLine?: number;
  /** Numbers of the highlighted lines, counted from `startLine`. */
  highlight?: readonly number[];
  /** Whether long lines wrap instead of scrolling sideways. */
  wrap?: boolean;
  /** CSS height after which the code scrolls, as `320px`. */
  maxHeight?: string;
  /** Whether the header shows the copy button. */
  copyable?: boolean;
  /** Called with the code copied by the button. */
  onCopied?: (code: string) => void;
  /** Element around the header and the code, inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * A block of code. `language` gives the colors (TypeScript, JavaScript, JSON,
 * HTML, CSS, Bash, Python, Java, Dart, SQL, YAML and their usual aliases) and
 * the name in the header; with another language the code is plain. The header
 * shows `filename`, or the name of the language, and a button that copies the
 * code without the last line break. Line numbers are not read by screen readers
 * and are not copied with the text. When the code scrolls, the block can be
 * reached with Tab and is a region named after the file or the language.
 */
export function OhmyuiCodeBlock({
  code = '',
  language = '',
  filename = '',
  label = '',
  lineNumbers = false,
  startLine = 1,
  highlight = [],
  wrap = false,
  maxHeight = '',
  copyable = true,
  onCopied,
  ref,
}: OhmyuiCodeBlockProps) {
  const texts = useOhmyuiI18n().messages.codeBlock;
  const frame = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);
  const text = codeText(code);
  const tokens = useMemo(() => tokenizeCode(text, language), [text, language]);
  const lines = codeLines(tokens, startLine, highlight);

  // Let a frame that scrolls take the focus.
  useLayoutEffect(() => {
    const scroll = frame.current;
    if (!scroll || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() =>
      setScrolls(
        scroll.scrollHeight > scroll.clientHeight + 1 ||
          scroll.scrollWidth > scroll.clientWidth + 1,
      ),
    );
    observer.observe(scroll);
    if (scroll.firstElementChild) observer.observe(scroll.firstElementChild);
    return () => observer.disconnect();
  }, []);

  const languageName = language ? languageLabel(language) : '';
  const title = filename || languageName;
  const name =
    label ||
    (title ? interpolate(texts.labelNamed, { name: title }) : texts.label);

  /** Header with the title, the language and the copy button. */
  function renderHeader(): ReactNode {
    return (
      <div className="ohmyui-code-block__header">
        <span
          className={classNames({
            'ohmyui-code-block__title': true,
            'ohmyui-code-block__title--file': !!filename,
          })}
        >
          {title}
        </span>
        {filename && languageName ? (
          <span className="ohmyui-code-block__language">{languageName}</span>
        ) : null}
        {copyable ? (
          <OhmyuiCopyButton
            className="ohmyui-code-block__copy"
            size="xs"
            value={text}
            label={texts.copy}
            onCopied={onCopied}
          />
        ) : null}
      </div>
    );
  }

  /** Line of code with its number and its colored pieces. */
  function renderLine(line: CodeLine, index: number): ReactNode {
    return (
      <Fragment key={index}>
        <span
          className={classNames({
            'ohmyui-code-block__line': true,
            'ohmyui-code-block__line--highlighted': line.highlighted,
          })}
        >
          {lineNumbers ? (
            <span
              className="ohmyui-code-block__gutter"
              aria-hidden="true"
              data-line={line.number}
            />
          ) : null}
          {line.tokens.map((token, position) => (
            <span
              key={position}
              className={
                token.type ? `ohmyui-code-block__${token.type}` : undefined
              }
            >
              {token.text}
            </span>
          ))}
        </span>
        {index < lines.length - 1 ? (
          <span className="ohmyui-code-block__break">{'\n'}</span>
        ) : null}
      </Fragment>
    );
  }

  const digits = {
    '--ohmyui-code-block-digits': codeLineDigits(startLine, lines.length),
  };
  const classes = classNames({
    'ohmyui-code-block': true,
    'ohmyui-code-block--wrap': wrap,
    'ohmyui-code-block--numbers': lineNumbers,
  });
  return createElement(
    'ohmyui-code-block',
    null,
    <div ref={ref} className={classes}>
      {title || copyable ? renderHeader() : null}
      <div
        ref={frame}
        className="ohmyui-code-block__scroll"
        style={maxHeight ? { maxHeight } : undefined}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? 'region' : undefined}
        aria-label={scrolls ? name : undefined}
      >
        <code
          className="ohmyui-code-block__code"
          style={digits as CSSProperties}
        >
          {lines.map(renderLine)}
        </code>
      </div>
    </div>,
  );
}
