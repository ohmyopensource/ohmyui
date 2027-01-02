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
 * @file progress.spec.tsx
 * @description Unit tests of Progress: the classes of the props, the width of
 * the bar and the arc of the circle, the percentage, the values and the name
 * of the progress bar for screen readers, and the indeterminate state.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiProgress, type OhmyuiProgressProps } from './progress.js';

/** Renders a progress indicator and returns its parts. */
function renderProgress(
  props: OhmyuiProgressProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiProgress {...props} />
    </OhmyuiI18nProvider>,
  );
  const query = <T extends Element = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector);
  return {
    query,
    root: query('ohmyui-progress > .ohmyui-progress') as HTMLElement,
    bar: query('[role="progressbar"]') as HTMLElement,
    width: () => query('.ohmyui-progress__fill')?.style.width,
  };
}

describe('Progress', () => {
  afterEach(() => cleanup());

  it('should apply the classes of the props', () => {
    expect(renderProgress().root.className).toBe(
      'ohmyui-progress ohmyui-progress--bar ohmyui-progress--primary ohmyui-progress--md',
    );
    cleanup();
    const { root } = renderProgress({
      shape: 'circle',
      variant: 'success',
      size: 'lg',
      value: null,
    });
    expect(root.className).toBe(
      'ohmyui-progress ohmyui-progress--circle ohmyui-progress--success ohmyui-progress--lg ohmyui-progress--indeterminate',
    );
  });

  it('should fill the bar with the share of the work done', () => {
    expect(renderProgress({ value: 3, max: 12 }).width()).toBe('25%');
  });

  it('should keep the share between 0 and 100', () => {
    expect(renderProgress({ value: 140 }).width()).toBe('100%');
    cleanup();
    expect(renderProgress({ value: -5 }).width()).toBe('0%');
    cleanup();
    expect(renderProgress({ value: 5, max: 0 }).width()).toBe('0%');
  });

  it('should draw the arc of the circle', () => {
    const { query } = renderProgress({ shape: 'circle', value: 60 });
    const fill = query<SVGCircleElement>('.ohmyui-progress__ring-fill');
    expect(fill?.style.strokeDashoffset).toBe('40');
    expect(query('.ohmyui-progress__fill')).toBeNull();
  });

  it('should show the percentage next to the label of a bar', () => {
    const { query } = renderProgress({
      value: 42.4,
      label: 'Uploading',
      showValue: true,
    });
    expect(query('.ohmyui-progress__label')?.textContent).toBe('Uploading');
    expect(query('.ohmyui-progress__value')?.textContent).toBe('42%');
  });

  it('should show the percentage inside a circle', () => {
    const { query } = renderProgress({
      shape: 'circle',
      value: 75,
      showValue: true,
    });
    expect(query('.ohmyui-progress__ring-value')?.textContent).toBe('75%');
    expect(query('.ohmyui-progress__header')).toBeNull();
  });

  it('should give screen readers the values of the progress bar', () => {
    const { bar } = renderProgress({
      value: 120,
      max: 80,
      valueText: '80 of 80 files',
    });
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('80');
    expect(bar.getAttribute('aria-valuenow')).toBe('80');
    expect(bar.getAttribute('aria-valuetext')).toBe('80 of 80 files');
  });

  it('should be named by the label', () => {
    const { bar, query } = renderProgress({ label: 'Profile completed' });
    expect(bar.getAttribute('aria-labelledby')).toBe(
      query('.ohmyui-progress__label')?.id,
    );
    expect(bar.hasAttribute('aria-label')).toBe(false);
  });

  it('should have a default name in the current language, or ariaLabel', () => {
    expect(renderProgress({}, 'it').bar.getAttribute('aria-label')).toBe(
      'Avanzamento',
    );
    cleanup();
    const { bar } = renderProgress({ ariaLabel: 'Import of the contacts' });
    expect(bar.getAttribute('aria-label')).toBe('Import of the contacts');
  });

  it('should have no value when the amount of work is unknown', () => {
    const { bar, query, width } = renderProgress({
      value: null,
      showValue: true,
      valueText: '3 of 10 files',
    });
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.hasAttribute('aria-valuetext')).toBe(false);
    expect(query('.ohmyui-progress__value')).toBeNull();
    expect(width()).toBe('');
  });
});
