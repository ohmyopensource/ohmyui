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
 * @file card-team.spec.tsx
 * @description Unit tests of CardTeam: the name, the role and the avatar of
 * the member, the optional description, the content and the props passed to
 * the card.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiCardTeam, type OhmyuiCardTeamProps } from './card-team.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(props: Partial<OhmyuiCardTeamProps> = {}) {
  const { container } = render(
    <OhmyuiCardTeam
      member={{ name: 'Grace Hopper', role: 'Product designer' }}
      {...props}
    />,
  );
  const host = container.querySelector('ohmyui-card-team') as HTMLElement;
  return (selector: string) => host.querySelector<HTMLElement>(selector);
}

describe('CardTeam', () => {
  afterEach(() => cleanup());

  it('should render the name, the role and a hidden avatar', () => {
    const query = renderCard();
    expect(query('.ohmyui-card-team__name')?.textContent).toBe('Grace Hopper');
    expect(query('.ohmyui-card-team__role')?.textContent).toBe(
      'Product designer',
    );
    expect(
      query('.ohmyui-avatar__initials')?.getAttribute('data-initials'),
    ).toBe('GH');
    expect(query('ohmyui-avatar')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should render the description and the content only when set', () => {
    expect(renderCard()('.ohmyui-card-team__description')).toBeNull();
    const query = renderCard({
      description: 'Designs the components.',
      children: <em>Design</em>,
    });
    expect(query('.ohmyui-card-team__description')?.textContent).toBe(
      'Designs the components.',
    );
    expect(query('.ohmyui-card-team > em')?.textContent).toBe('Design');
  });

  it('should pass its props to the card', () => {
    const query = renderCard({ padding: 'lg', shadow: 'sm', hoverable: true });
    expect(query('.ohmyui-card')?.className).toBe(
      'ohmyui-card ohmyui-card--default ohmyui-card--pad-lg ohmyui-card--shadow-sm ohmyui-card--radius-md ohmyui-card--bordered ohmyui-card--hoverable',
    );
  });
});
