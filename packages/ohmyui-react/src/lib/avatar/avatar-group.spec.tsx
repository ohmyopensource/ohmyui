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
 * @file avatar-group.spec.tsx
 * @description Unit tests of AvatarGroup: the classes of the props, the
 * avatars shown up to `max`, the "+N" counter and its text for screen readers,
 * and the list semantics.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiAvatarGroup,
  type OhmyuiAvatarGroupItem,
  type OhmyuiAvatarGroupProps,
} from './avatar-group.js';

const TEAM: OhmyuiAvatarGroupItem[] = [
  { name: 'Ada Lovelace' },
  { name: 'Alan Turing', variant: 'secondary' },
  { name: 'Grace Hopper', variant: 'tertiary' },
  { name: 'Linus Torvalds', variant: 'success' },
  { name: 'Margaret Hamilton', variant: 'info' },
  { name: 'Tim Berners-Lee', variant: 'warning' },
];

/** Renders a group and returns its parts. */
function renderGroup(
  props: OhmyuiAvatarGroupProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiAvatarGroup avatars={TEAM} {...props} />
    </OhmyuiI18nProvider>,
  );
  const group = container.querySelector(
    'ohmyui-avatar-group > .ohmyui-avatar-group',
  ) as HTMLElement;
  return {
    group,
    avatars: Array.from(group.querySelectorAll('ohmyui-avatar')),
    items: group.querySelectorAll('[role="listitem"]').length,
    counter: group.querySelector(
      '.ohmyui-avatar-group__more > [aria-hidden="true"]',
    ),
    label: group.querySelector('.ohmyui-avatar-group__label'),
  };
}

describe('AvatarGroup', () => {
  afterEach(() => cleanup());

  it('should apply the classes of the props', () => {
    expect(renderGroup().group.className).toBe(
      'ohmyui-avatar-group ohmyui-avatar-group--md ohmyui-avatar-group--circle',
    );
    cleanup();
    expect(renderGroup({ size: 'xl', shape: 'rounded' }).group.className).toBe(
      'ohmyui-avatar-group ohmyui-avatar-group--xl ohmyui-avatar-group--rounded',
    );
  });

  it('should show the avatars up to max and count the others', () => {
    const { avatars, counter } = renderGroup({
      max: 3,
      size: 'lg',
      shape: 'square',
    });
    expect(avatars.length).toBe(3);
    expect(
      avatars[0].querySelector('[role="img"]')?.getAttribute('aria-label'),
    ).toBe('Ada Lovelace');
    expect(
      avatars[1].querySelector(
        '.ohmyui-avatar--lg.ohmyui-avatar--square.ohmyui-avatar--secondary',
      ),
    ).not.toBeNull();
    expect(counter?.textContent).toBe('+3');
  });

  it('should have no counter when every avatar is shown', () => {
    const { avatars, items, counter } = renderGroup({
      avatars: TEAM.slice(0, 4),
    });
    expect(avatars.length).toBe(4);
    expect(items).toBe(4);
    expect(counter).toBeNull();
  });

  it('should be a named list with one item for each avatar and the counter', () => {
    const { group, items } = renderGroup({ ariaLabel: 'Maintainers' });
    expect(group.getAttribute('role')).toBe('list');
    expect(group.getAttribute('aria-label')).toBe('Maintainers');
    expect(items).toBe(5);
  });

  it('should read the number of hidden avatars in the current language', () => {
    expect(renderGroup({ max: 2 }).label?.textContent).toBe('4 more');
    cleanup();
    expect(renderGroup({ max: 2 }, 'it').label?.textContent).toBe('Altri 4');
  });

  it('should show only the counter when max is 0', () => {
    const { avatars, counter } = renderGroup({ max: 0 });
    expect(avatars.length).toBe(0);
    expect(counter?.textContent).toBe('+6');
  });
});
