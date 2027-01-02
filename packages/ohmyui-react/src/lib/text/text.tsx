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
 * @file text.tsx
 * @description Text: the typography scale, from display to caption, with
 * color, weight, alignment, decoration, truncation, line clamp and gradient
 * modifiers, on the HTML element chosen with `as`. It renders the classes of
 * TextComponent of the Angular library on the same element. It uses no
 * state, events or context, so it renders on the server too.
 */

import {
  createElement,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';

/** Step of the typography scale. */
export type OhmyuiTextVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body-lg'
  | 'body'
  | 'body-sm'
  | 'caption'
  | 'label'
  | 'overline'
  | 'code'
  | 'blockquote';
/** Text color, from the semantic tokens. */
export type OhmyuiTextColor =
  | 'default'
  | 'muted'
  | 'subtle'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'white'
  | 'inherit';
/** Font weight. */
export type OhmyuiTextWeight =
  'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';
/** Text alignment. */
export type OhmyuiTextAlign = 'left' | 'center' | 'right' | 'justify';
/** HTML element of a text: the elements that take `ohmyuiText` in Angular. */
export type OhmyuiTextElement =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'span'
  | 'small'
  | 'label'
  | 'strong'
  | 'em'
  | 'blockquote'
  | 'div';

/**
 * Props of Text. The attributes of the element, such as `id` or `htmlFor`
 * for a label, pass to it.
 */
export interface OhmyuiTextProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'color'
> {
  /**
   * HTML element of the text. Choose the element that gives the text its
   * meaning, such as `h2` for a section title: the variant changes only the
   * look.
   */
  as?: OhmyuiTextElement;
  /** Step of the typography scale. */
  variant?: OhmyuiTextVariant;
  /** Text color. */
  color?: OhmyuiTextColor;
  /** Font weight. When empty, the weight of the variant is used. */
  weight?: OhmyuiTextWeight | '';
  /** Text alignment. When empty, the text inherits it. */
  align?: OhmyuiTextAlign | '';
  /** Whether the text is italic. */
  italic?: boolean;
  /** Whether the text is underlined. */
  underline?: boolean;
  /** Whether the text stays on one line and ends with an ellipsis. */
  truncate?: boolean;
  /** Whether the text stays on one line. */
  noWrap?: boolean;
  /**
   * Whether the text is filled with a gradient of its color, primary by
   * default.
   */
  gradient?: boolean;
  /** Maximum number of visible lines, from 1 to 6. 0 shows every line. */
  lineClamp?: number;
  /** Extra CSS classes added to the element. */
  extraClass?: string;
  /** Id of the field that a `label` names. */
  htmlFor?: string;
  /** Content of the text. */
  children?: ReactNode;
  /** Element of the text. */
  ref?: Ref<HTMLElement>;
}

/**
 * Typography styles applied to a semantic HTML element, a `span` when `as`
 * is not set.
 */
export function OhmyuiText({
  as = 'span',
  variant = 'body',
  color = 'default',
  weight = '',
  align = '',
  italic = false,
  underline = false,
  truncate = false,
  noWrap = false,
  gradient = false,
  lineClamp = 0,
  extraClass = '',
  className,
  children,
  ...attributes
}: OhmyuiTextProps) {
  const classes = [
    'ohmyui-text',
    `ohmyui-text--${variant}`,
    `ohmyui-text--color-${color}`,
  ];
  if (weight) classes.push(`ohmyui-text--weight-${weight}`);
  if (align) classes.push(`ohmyui-text--align-${align}`);
  if (italic) classes.push('ohmyui-text--italic');
  if (underline) classes.push('ohmyui-text--underline');
  if (truncate) classes.push('ohmyui-text--truncate');
  if (noWrap) classes.push('ohmyui-text--nowrap');
  if (gradient) classes.push('ohmyui-text--gradient');
  if (lineClamp > 0) classes.push(`ohmyui-text--clamp-${lineClamp}`);
  if (extraClass) classes.push(extraClass);
  if (className) classes.push(className);

  return createElement(
    as,
    { ...attributes, className: classes.join(' ') },
    children,
  );
}
