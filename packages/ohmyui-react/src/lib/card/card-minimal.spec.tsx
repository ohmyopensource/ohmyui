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
 * @file card-minimal.spec.tsx
 * @description Unit tests of CardMinimal: the icon tile, the title, the
 * subtitle and the content, the props passed to the card and the click.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Mail } from 'lucide-react';
import {
  OhmyuiCardMinimal,
  type OhmyuiCardMinimalProps,
} from './card-minimal.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(props: OhmyuiCardMinimalProps = {}) {
  const { container } = render(<OhmyuiCardMinimal {...props} />);
  const host = container.querySelector('ohmyui-card-minimal') as HTMLElement;
  return {
    host,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('CardMinimal', () => {
  afterEach(() => cleanup());

  it('should render the title, the subtitle, the icon tile and the content', () => {
    const { host, query } = renderCard({
      icon: <Mail />,
      title: 'Messages',
      subtitle: '3 unread',
      variant: 'tertiary',
      children: <em>New</em>,
    });
    expect(query('.ohmyui-card-minimal__title')?.textContent).toBe('Messages');
    expect(query('.ohmyui-card-minimal__subtitle')?.textContent).toBe(
      '3 unread',
    );
    expect(
      query('.ohmyui-card-icon')?.classList.contains(
        'ohmyui-card-icon--tertiary',
      ),
    ).toBe(true);
    expect(query('.ohmyui-card-minimal__text > em')?.textContent).toBe('New');
    expect(host.hasAttribute('title')).toBe(false);
  });

  it('should leave out the icon, the title and the subtitle when empty', () => {
    const { query } = renderCard();
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-minimal__title')).toBeNull();
    expect(query('.ohmyui-card-minimal__subtitle')).toBeNull();
  });

  it('should pass its props to the card', () => {
    const { query } = renderCard({
      variant: 'warning',
      padding: 'sm',
      shadow: 'none',
      bordered: false,
    });
    expect(query('.ohmyui-card')?.className).toBe(
      'ohmyui-card ohmyui-card--warning ohmyui-card--pad-sm ohmyui-card--shadow-none ohmyui-card--radius-md',
    );
  });

  it('should call onClicked when the clickable card is clicked', () => {
    const onClicked = vi.fn();
    const { query } = renderCard({ clickable: true, onClicked });
    fireEvent.click(query('.ohmyui-card') as HTMLElement);
    expect(onClicked).toHaveBeenCalledTimes(1);
  });
});
