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
 * @file text.spec.tsx
 * @description Unit tests of Text: the element, the defaults, the classes for
 * variants, colors, weights, alignment, modifiers, line clamp and extra
 * classes, and the attributes and ref passed to the element.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiText, type OhmyuiTextProps } from './text.js';

/** Renders a text and returns its element. */
function renderText(props: OhmyuiTextProps = {}): HTMLElement {
  const { container } = render(<OhmyuiText {...props}>Hello</OhmyuiText>);
  return container.firstElementChild as HTMLElement;
}

describe('Text', () => {
  afterEach(() => cleanup());

  it('should render a span with the content by default', () => {
    const element = renderText();
    expect(element.tagName).toBe('SPAN');
    expect(element.textContent).toBe('Hello');
  });

  it('should render the element chosen with as', () => {
    expect(renderText({ as: 'h2' }).tagName).toBe('H2');
  });

  it('should default to the body variant and the default color', () => {
    expect(renderText().className).toBe(
      'ohmyui-text ohmyui-text--body ohmyui-text--color-default',
    );
  });

  it.each(['display', 'h1', 'code', 'blockquote'] as const)(
    'should apply the class of the %s variant',
    (variant) => {
      expect(renderText({ variant }).classList).toContain(
        `ohmyui-text--${variant}`,
      );
    },
  );

  it.each(['primary', 'error', 'white', 'inherit'] as const)(
    'should apply the class of the %s color',
    (color) => {
      expect(renderText({ color }).classList).toContain(
        `ohmyui-text--color-${color}`,
      );
    },
  );

  it('should add no weight, align or clamp class by default', () => {
    const { className } = renderText();
    expect(className).not.toContain('ohmyui-text--weight-');
    expect(className).not.toContain('ohmyui-text--align-');
    expect(className).not.toContain('ohmyui-text--clamp-');
  });

  it('should apply the weight and the alignment', () => {
    const { classList } = renderText({ weight: 'bold', align: 'center' });
    expect(classList).toContain('ohmyui-text--weight-bold');
    expect(classList).toContain('ohmyui-text--align-center');
  });

  it('should apply the boolean modifiers', () => {
    const { classList } = renderText({
      italic: true,
      underline: true,
      truncate: true,
      noWrap: true,
      gradient: true,
    });
    expect(classList).toContain('ohmyui-text--italic');
    expect(classList).toContain('ohmyui-text--underline');
    expect(classList).toContain('ohmyui-text--truncate');
    expect(classList).toContain('ohmyui-text--nowrap');
    expect(classList).toContain('ohmyui-text--gradient');
  });

  it('should apply no boolean modifier by default', () => {
    const { className } = renderText();
    for (const modifier of [
      'italic',
      'underline',
      'truncate',
      'nowrap',
      'gradient',
    ]) {
      expect(className).not.toContain(`ohmyui-text--${modifier}`);
    }
  });

  it.each([3, 6])('should apply the class of %i clamped lines', (lines) => {
    expect(renderText({ lineClamp: lines }).classList).toContain(
      `ohmyui-text--clamp-${lines}`,
    );
  });

  it('should keep the classes in the order of the Angular component', () => {
    expect(
      renderText({
        variant: 'h2',
        color: 'primary',
        weight: 'bold',
        align: 'center',
        italic: true,
        lineClamp: 2,
        extraClass: 'my-text',
      }).className,
    ).toBe(
      'ohmyui-text ohmyui-text--h2 ohmyui-text--color-primary ohmyui-text--weight-bold ohmyui-text--align-center ohmyui-text--italic ohmyui-text--clamp-2 my-text',
    );
  });

  it('should add className after extraClass', () => {
    const { className } = renderText({
      extraClass: 'extra',
      className: 'own',
    });
    expect(className.endsWith('extra own')).toBe(true);
  });

  it('should pass the attributes to the element', () => {
    const element = renderText({ as: 'label', htmlFor: 'name', id: 'title' });
    expect(element.getAttribute('for')).toBe('name');
    expect(element.id).toBe('title');
    expect(element.hasAttribute('color')).toBe(false);
  });

  it('should pass ref to the element', () => {
    const ref = createRef<HTMLElement>();
    render(
      <OhmyuiText as="p" ref={ref}>
        Hello
      </OhmyuiText>,
    );
    expect(ref.current?.tagName).toBe('P');
  });
});
