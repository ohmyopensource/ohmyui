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
 * @file divider.spec.tsx
 * @description Unit tests of Divider: the classes of the props, the lines with
 * and without a label, the separator role, its orientation and name, and the
 * decorative divider hidden from screen readers.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiDivider, type OhmyuiDividerProps } from './divider.js';

/** Renders a divider and returns its parts. */
function renderDivider(props: OhmyuiDividerProps = {}) {
  const { container } = render(<OhmyuiDivider {...props} />);
  return {
    divider: container.querySelector(
      'ohmyui-divider > .ohmyui-divider',
    ) as HTMLElement,
    lines: container.querySelectorAll('.ohmyui-divider__line').length,
    label: container.querySelector('.ohmyui-divider__label'),
  };
}

describe('Divider', () => {
  afterEach(() => cleanup());

  it('should default to a thin neutral line', () => {
    const { divider, lines, label } = renderDivider();
    expect(divider.className).toBe(
      'ohmyui-divider ohmyui-divider--horizontal ohmyui-divider--neutral ohmyui-divider--solid ohmyui-divider--xs ohmyui-divider--spacing-md',
    );
    expect(lines).toBe(1);
    expect(label).toBeNull();
  });

  it('should apply the classes of the props', () => {
    const { divider } = renderDivider({
      orientation: 'vertical',
      variant: 'tertiary',
      appearance: 'dashed',
      size: 'md',
      spacing: 'none',
      labelPosition: 'end',
    });
    expect(divider.className).toBe(
      'ohmyui-divider ohmyui-divider--vertical ohmyui-divider--tertiary ohmyui-divider--dashed ohmyui-divider--md ohmyui-divider--spacing-none',
    );
  });

  it('should render the label between two lines', () => {
    const { divider, lines, label } = renderDivider({
      label: 'or',
      labelPosition: 'start',
    });
    expect(lines).toBe(2);
    expect(label?.textContent).toBe('or');
    expect(divider.classList).toContain('ohmyui-divider--label-start');
  });

  it('should be a separator named by its label', () => {
    const { divider, label } = renderDivider({ label: 'Billing details' });
    expect(divider.getAttribute('role')).toBe('separator');
    expect(divider.getAttribute('aria-label')).toBe('Billing details');
    expect(divider.hasAttribute('aria-orientation')).toBe(false);
    expect(label?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should set the orientation of a vertical separator', () => {
    const { divider } = renderDivider({ orientation: 'vertical' });
    expect(divider.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should hide a decorative divider from screen readers', () => {
    const { divider } = renderDivider({
      decorative: true,
      orientation: 'vertical',
      label: 'or',
    });
    expect(divider.getAttribute('aria-hidden')).toBe('true');
    expect(divider.hasAttribute('role')).toBe(false);
    expect(divider.hasAttribute('aria-orientation')).toBe(false);
    expect(divider.hasAttribute('aria-label')).toBe(false);
  });
});
