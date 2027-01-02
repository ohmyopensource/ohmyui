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
 * @file badge.spec.tsx
 * @description Unit tests of Badge: the host element and the defaults, the
 * label, the count mode and its cap, the dot-only mode, the icons, the role
 * and the accessible name, the remove button and its translated label.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Star } from 'lucide-react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiBadge } from './badge.js';

/** Element of the badge inside the host element. */
function badge(container: HTMLElement): HTMLElement {
  return container.querySelector('ohmyui-badge > .ohmyui-badge') as HTMLElement;
}

describe('Badge', () => {
  afterEach(() => cleanup());

  it('should default to primary variant, md size, pill shape', () => {
    const { container } = render(<OhmyuiBadge label="New" />);
    expect(badge(container).className).toBe(
      'ohmyui-badge ohmyui-badge--primary ohmyui-badge--md ohmyui-badge--pill',
    );
  });

  it('should render the label', () => {
    const { container } = render(<OhmyuiBadge label="New" />);
    expect(container.querySelector('.ohmyui-badge__label')?.textContent).toBe(
      'New',
    );
  });

  it('should switch to count mode when count > 0', () => {
    const { container } = render(<OhmyuiBadge label="New" count={5} />);
    expect(container.querySelector('.ohmyui-badge__count')?.textContent).toBe(
      '5',
    );
    expect(container.querySelector('.ohmyui-badge__label')).toBeNull();
    expect(badge(container).classList).toContain('ohmyui-badge--count');
  });

  it('should cap the count at maxCount', () => {
    const { container } = render(<OhmyuiBadge count={150} maxCount={99} />);
    expect(container.querySelector('.ohmyui-badge__count')?.textContent).toBe(
      '99+',
    );
  });

  it('should be dot-only when dot is true and there is no label or count', () => {
    const { container } = render(<OhmyuiBadge dot />);
    expect(badge(container).classList).toContain('ohmyui-badge--dot-only');
    expect(container.querySelector('.ohmyui-badge__dot')).not.toBeNull();
    expect(container.querySelector('.ohmyui-badge__label')).toBeNull();
  });

  it('should not be dot-only when a label is present', () => {
    const { container } = render(<OhmyuiBadge dot label="Online" />);
    expect(badge(container).classList).not.toContain('ohmyui-badge--dot-only');
    expect(container.querySelector('.ohmyui-badge__dot')).not.toBeNull();
    expect(container.querySelector('.ohmyui-badge__label')?.textContent).toBe(
      'Online',
    );
  });

  it('should place the icon on the chosen side, but not next to a count', () => {
    const { container, rerender } = render(
      <OhmyuiBadge label="Featured" icon={<Star />} iconPosition="right" />,
    );
    expect(
      container.querySelector('.ohmyui-badge__icon--right svg'),
    ).not.toBeNull();
    expect(badge(container).classList).toContain('ohmyui-badge--icon-right');
    rerender(<OhmyuiBadge count={3} icon={<Star />} />);
    expect(container.querySelector('.ohmyui-badge__icon')).toBeNull();
  });

  it('should be named by its text, or be an image named by ariaLabel', () => {
    const { container, rerender } = render(<OhmyuiBadge label="New" />);
    expect(badge(container).getAttribute('role')).toBeNull();
    expect(badge(container).getAttribute('aria-label')).toBeNull();
    rerender(<OhmyuiBadge label="New" ariaLabel="New release" />);
    expect(badge(container).getAttribute('role')).toBe('img');
    expect(badge(container).getAttribute('aria-label')).toBe('New release');
    rerender(<OhmyuiBadge label="New" ariaLabel="New release" removable />);
    expect(badge(container).getAttribute('role')).toBe('status');
    expect(badge(container).getAttribute('aria-label')).toBe('New release');
  });

  it('should make a dot-only badge an image named by ariaLabel', () => {
    const { container } = render(
      <OhmyuiBadge dot ariaLabel="Status: online" />,
    );
    expect(badge(container).getAttribute('role')).toBe('img');
    expect(badge(container).getAttribute('aria-label')).toBe('Status: online');
  });

  it('should call onRemoved when the remove button is clicked', () => {
    const onRemoved = vi.fn();
    const onOutsideClick = vi.fn();
    const { container } = render(
      <OhmyuiBadge label="React" removable onRemoved={onRemoved} />,
    );
    const remove = container.querySelector(
      '.ohmyui-badge__remove',
    ) as HTMLButtonElement;
    expect(remove.getAttribute('aria-label')).toBe('Remove React');
    document.body.addEventListener('click', onOutsideClick);
    fireEvent.click(remove);
    document.body.removeEventListener('click', onOutsideClick);
    expect(onRemoved).toHaveBeenCalledTimes(1);
    expect(onOutsideClick).not.toHaveBeenCalled();
  });

  it('should translate the label of the remove button', () => {
    const { container, rerender } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiBadge label="React" removable />
      </OhmyuiI18nProvider>,
    );
    const remove = () =>
      container.querySelector('.ohmyui-badge__remove') as HTMLButtonElement;
    expect(remove().getAttribute('aria-label')).toBe('Rimuovi React');
    rerender(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiBadge removable />
      </OhmyuiI18nProvider>,
    );
    expect(remove().getAttribute('aria-label')).toBe('Rimuovi');
  });
});
