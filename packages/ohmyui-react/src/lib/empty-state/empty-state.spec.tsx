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
 * @file empty-state.spec.tsx
 * @description Unit tests of EmptyState: the tile, the heading, the
 * description, the content and the actions, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiEmptyState, type OhmyuiEmptyStateProps } from './empty-state.js';

/** Renders an empty state and returns a function that finds its parts. */
function renderEmptyState(props: OhmyuiEmptyStateProps = {}) {
  const { container } = render(
    <OhmyuiEmptyState
      title="No messages"
      description="Your inbox is empty."
      {...props}
    />,
  );
  return (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
}

describe('EmptyState', () => {
  afterEach(() => cleanup());

  it('should render the tile, the heading and the description', () => {
    const query = renderEmptyState();
    const tile = query('.ohmyui-empty-state__tile');
    expect(tile.getAttribute('aria-hidden')).toBe('true');
    expect(tile.querySelector('.lucide-inbox')).not.toBeNull();
    const title = query('.ohmyui-empty-state__title');
    expect(title.getAttribute('role')).toBe('heading');
    expect(title.getAttribute('aria-level')).toBe('3');
    expect(title.textContent).toBe('No messages');
    expect(query('.ohmyui-empty-state__description').textContent).toBe(
      'Your inbox is empty.',
    );
  });

  it('should keep the heading level between 1 and 6', () => {
    const query = renderEmptyState({ headingLevel: 9 });
    expect(query('[role="heading"]').getAttribute('aria-level')).toBe('6');
  });

  it('should render without a tile, a title or a description', () => {
    const query = renderEmptyState({ icon: null, title: '', description: '' });
    expect(query('.ohmyui-empty-state__tile')).toBeNull();
    expect(query('.ohmyui-empty-state__text').children.length).toBe(0);
  });

  it('should render the content and the actions', () => {
    const query = renderEmptyState({
      icon: <svg className="search" />,
      children: <p className="extra">Searched in: courses.</p>,
      actions: <button type="button">Write one</button>,
    });
    expect(query('.ohmyui-empty-state__tile .search')).not.toBeNull();
    const actions = query('.ohmyui-empty-state__actions');
    expect(actions.previousElementSibling).toBe(query('.extra'));
    expect(actions.textContent).toBe('Write one');
  });

  it('should leave the row of the actions empty without actions', () => {
    const query = renderEmptyState();
    expect(query('.ohmyui-empty-state__actions').childNodes.length).toBe(0);
  });

  it('should set the classes of the color, the size and the look', () => {
    const query = renderEmptyState({
      variant: 'info',
      size: 'lg',
      appearance: 'dashed',
    });
    expect(query('ohmyui-empty-state > div').className).toBe(
      'ohmyui-empty-state ohmyui-empty-state--info ohmyui-empty-state--lg ohmyui-empty-state--dashed',
    );
  });

  it('should give its area through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const query = renderEmptyState({ ref });
    expect(ref.current).toBe(query('.ohmyui-empty-state'));
  });
});
