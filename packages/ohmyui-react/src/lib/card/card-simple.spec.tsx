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
 * @file card-simple.spec.tsx
 * @description Unit tests of CardSimple: the icon tile, the title, the body
 * and the content, the props passed to the card and the click.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Bell } from 'lucide-react';
import { OhmyuiCardSimple, type OhmyuiCardSimpleProps } from './card-simple.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(props: OhmyuiCardSimpleProps = {}) {
  const { container } = render(<OhmyuiCardSimple {...props} />);
  const host = container.querySelector('ohmyui-card-simple') as HTMLElement;
  return {
    host,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('CardSimple', () => {
  afterEach(() => cleanup());

  it('should render the title, the body, the icon tile and the content', () => {
    const { host, query } = renderCard({
      icon: <Bell />,
      title: 'Notifications',
      body: 'Choose the updates.',
      variant: 'success',
      children: <button type="button">Open</button>,
    });
    expect(query('.ohmyui-card-simple__title')?.textContent).toBe(
      'Notifications',
    );
    expect(query('.ohmyui-card-simple__body')?.textContent).toBe(
      'Choose the updates.',
    );
    const icon = query('ohmyui-card-icon > .ohmyui-card-icon');
    expect(icon?.classList.contains('ohmyui-card-icon--success')).toBe(true);
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.querySelector('svg')).not.toBeNull();
    expect(query('.ohmyui-card-simple > button')?.textContent).toBe('Open');
    expect(host.hasAttribute('title')).toBe(false);
  });

  it('should leave out the icon, the title and the body when empty', () => {
    const { query } = renderCard();
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-simple__title')).toBeNull();
    expect(query('.ohmyui-card-simple__body')).toBeNull();
  });

  it('should use the primary tile for the default variant', () => {
    const { query } = renderCard({ icon: <Bell /> });
    expect(
      query('.ohmyui-card-icon')?.classList.contains(
        'ohmyui-card-icon--primary',
      ),
    ).toBe(true);
  });

  it('should pass its props to the card', () => {
    const { query } = renderCard({
      variant: 'info',
      padding: 'lg',
      accentBar: true,
      mode: 'link-external',
      href: 'https://example.com',
      target: '_blank',
      title: 'Example',
    });
    const card = query('.ohmyui-card');
    expect(card?.tagName).toBe('A');
    expect(card?.classList.contains('ohmyui-card--info')).toBe(true);
    expect(card?.classList.contains('ohmyui-card--pad-lg')).toBe(true);
    expect(card?.classList.contains('ohmyui-card--accent-bar')).toBe(true);
    expect(card?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should call onClicked when the clickable card is clicked', () => {
    const onClicked = vi.fn();
    const { query } = renderCard({ clickable: true, onClicked });
    fireEvent.click(query('.ohmyui-card') as HTMLElement);
    expect(onClicked).toHaveBeenCalledTimes(1);
  });
});
