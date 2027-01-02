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
 * @file typing-indicator.spec.tsx
 * @description Unit tests of TypingIndicator: the dots and the text in a live
 * region, who is writing in both languages, the region that stays when nobody
 * writes, the hidden text, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiTypingIndicator,
  type OhmyuiTypingIndicatorProps,
} from './typing-indicator.js';

/** Renders an indicator and returns functions that read and change it. */
function renderIndicator(
  props: OhmyuiTypingIndicatorProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTypingIndicatorProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiTypingIndicator {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  return {
    region: container.querySelector('[role="status"]') as HTMLElement,
    update: (next: OhmyuiTypingIndicatorProps) => rerender(ui(next)),
  };
}

describe('TypingIndicator', () => {
  afterEach(() => cleanup());

  it('should show three hidden dots and the text in a live region', () => {
    const { region } = renderIndicator();
    const dots = region.querySelector('.ohmyui-typing-indicator__dots');
    expect(dots?.getAttribute('aria-hidden')).toBe('true');
    expect(dots?.children.length).toBe(3);
    expect(region.textContent).toBe('Someone is typing');
  });

  it('should say who is writing in the language of the page', () => {
    const english = renderIndicator({ names: ['Luca', ' Anna '] });
    expect(english.region.textContent).toBe('Luca and Anna are typing');
    cleanup();
    const italian = renderIndicator({ names: ['Luca'] }, 'it');
    expect(italian.region.textContent).toBe('Luca sta scrivendo');
  });

  it('should keep an empty live region when nobody writes', () => {
    const { region, update } = renderIndicator({ active: false });
    expect(region.isConnected).toBe(true);
    expect(region.childNodes.length).toBe(0);
    update({ names: ['Luca'] });
    expect(region.isConnected).toBe(true);
    expect(region.textContent).toBe('Luca is typing');
  });

  it('should hide the text visually and keep it for screen readers', () => {
    const { region } = renderIndicator({ showText: false });
    expect(
      region.querySelector('.ohmyui-typing-indicator__text--hidden')
        ?.textContent,
    ).toBe('Someone is typing');
  });

  it('should set the classes of the look, color and size', () => {
    const { region, update } = renderIndicator();
    expect(region.className).toBe(
      'ohmyui-typing-indicator ohmyui-typing-indicator--bubble ohmyui-typing-indicator--primary ohmyui-typing-indicator--md ohmyui-typing-indicator--active',
    );
    update({
      appearance: 'plain',
      variant: 'success',
      size: 'lg',
      active: false,
    });
    expect(region.className).toBe(
      'ohmyui-typing-indicator ohmyui-typing-indicator--plain ohmyui-typing-indicator--success ohmyui-typing-indicator--lg',
    );
  });

  it('should give the live region to ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { region } = renderIndicator({ ref });
    expect(ref.current).toBe(region);
  });
});
