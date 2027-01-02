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
 * @file avatar.spec.tsx
 * @description Unit tests of Avatar: the image, the initials and the icon,
 * the fallback when the image fails, also before React was listening, the
 * classes, the ring color, the accessible label with the presence, and the
 * button behavior of a clickable avatar.
 */

import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiAvatar, type OhmyuiAvatarProps } from './avatar.js';

/** Renders an avatar and returns its element and a query inside it. */
function renderAvatar(props: OhmyuiAvatarProps = {}) {
  const { container, rerender } = render(<OhmyuiAvatar {...props} />);
  return {
    avatar: () =>
      container.querySelector('ohmyui-avatar > .ohmyui-avatar') as HTMLElement,
    query: (selector: string) => container.querySelector(selector),
    update: (next: OhmyuiAvatarProps) => rerender(<OhmyuiAvatar {...next} />),
  };
}

describe('Avatar', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should default to a primary circle, md size', () => {
    expect(renderAvatar().avatar().className).toBe(
      'ohmyui-avatar ohmyui-avatar--md ohmyui-avatar--circle ohmyui-avatar--primary',
    );
  });

  it('should show the image with an empty alt when src is set', () => {
    const { query } = renderAvatar({ src: 'photo.png', name: 'Ada Lovelace' });
    const img = query('.ohmyui-avatar__img');
    expect(img?.getAttribute('src')).toBe('photo.png');
    expect(img?.getAttribute('alt')).toBe('');
    expect(query('.ohmyui-avatar__initials')).toBeNull();
  });

  it('should show the initials when the image fails to load', () => {
    const { query } = renderAvatar({
      src: 'missing.png',
      name: 'Ada Lovelace',
    });
    fireEvent.error(query('.ohmyui-avatar__img') as Element);
    expect(query('.ohmyui-avatar__img')).toBeNull();
    const initials = query('.ohmyui-avatar__initials');
    expect(initials?.getAttribute('data-initials')).toBe('AL');
    expect(initials?.textContent).toBe('');
  });

  it('should show the initials when the image failed before hydration', () => {
    const avatar = <OhmyuiAvatar src="missing.png" name="Ada Lovelace" />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(avatar);
    document.body.appendChild(container);
    const prototype = HTMLImageElement.prototype;
    vi.spyOn(prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(prototype, 'src', 'set').mockImplementation(function (
      this: HTMLImageElement,
    ) {
      this.dispatchEvent(new Event('error'));
    });
    render(avatar, { container, hydrate: true });
    expect(container.querySelector('.ohmyui-avatar__img')).toBeNull();
    expect(container.querySelector('.ohmyui-avatar__initials')).not.toBeNull();
  });

  it('should try a new src again after an error', () => {
    const { query, update } = renderAvatar({ src: 'missing.png' });
    fireEvent.error(query('.ohmyui-avatar__img') as Element);
    expect(query('.ohmyui-avatar__img')).toBeNull();
    update({ src: 'photo.png' });
    expect(query('.ohmyui-avatar__img')?.getAttribute('src')).toBe('photo.png');
  });

  it('should show the user icon without image and name', () => {
    const { query } = renderAvatar();
    expect(query('.ohmyui-avatar__icon svg')).not.toBeNull();
    expect(query('.ohmyui-avatar__initials')).toBeNull();
  });

  it('should apply the classes of the props', () => {
    const { avatar } = renderAvatar({
      size: '2xl',
      shape: 'rounded',
      variant: 'tertiary',
      showRing: true,
      ringSize: 'lg',
    });
    expect(avatar().className).toBe(
      'ohmyui-avatar ohmyui-avatar--2xl ohmyui-avatar--rounded ohmyui-avatar--tertiary ohmyui-avatar--ring-lg ohmyui-avatar--ring-gap',
    );
  });

  it('should leave out the ring gap when ringGap is false', () => {
    const { avatar } = renderAvatar({ showRing: true, ringGap: false });
    expect(avatar().classList.contains('ohmyui-avatar--ring-md')).toBe(true);
    expect(avatar().classList.contains('ohmyui-avatar--ring-gap')).toBe(false);
  });

  it('should set the custom ring color as a custom property', () => {
    const { avatar } = renderAvatar({
      showRing: true,
      ringColor: 'rgb(232, 168, 56)',
    });
    expect(avatar().style.getPropertyValue('--ohmyui-avatar-ring-color')).toBe(
      'rgb(232, 168, 56)',
    );
  });

  it('should be an image labeled by ariaLabel, alt or name', () => {
    const { avatar, update } = renderAvatar();
    expect(avatar().getAttribute('role')).toBe('img');
    expect(avatar().getAttribute('tabindex')).toBeNull();
    expect(avatar().getAttribute('aria-label')).toBe('Avatar');
    update({ name: 'Ada Lovelace' });
    expect(avatar().getAttribute('aria-label')).toBe('Ada Lovelace');
    update({ name: 'Ada Lovelace', alt: 'Portrait of Ada' });
    expect(avatar().getAttribute('aria-label')).toBe('Portrait of Ada');
    update({ alt: 'Portrait of Ada', ariaLabel: 'Profile' });
    expect(avatar().getAttribute('aria-label')).toBe('Profile');
  });

  it('should add the presence to the label', () => {
    const { avatar, query } = renderAvatar({
      name: 'Ada Lovelace',
      dotStatus: 'busy',
    });
    expect(query('.ohmyui-avatar__dot')?.className).toBe(
      'ohmyui-avatar__dot ohmyui-avatar__dot--busy',
    );
    expect(avatar().getAttribute('aria-label')).toBe('Ada Lovelace, busy');
  });

  it('should add the presence in the language of the provider', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiAvatar name="Ada Lovelace" dotStatus="busy" />
      </OhmyuiI18nProvider>,
    );
    expect(
      container.querySelector('.ohmyui-avatar')?.getAttribute('aria-label'),
    ).toBe('Ada Lovelace, occupato');
  });

  it('should hide the host with ariaHidden, unless it is clickable', () => {
    const { query, update } = renderAvatar({ ariaHidden: true });
    expect(query('ohmyui-avatar')?.getAttribute('aria-hidden')).toBe('true');
    update({ ariaHidden: true, clickable: true });
    expect(query('ohmyui-avatar')?.hasAttribute('aria-hidden')).toBe(false);
    update({});
    expect(query('ohmyui-avatar')?.hasAttribute('aria-hidden')).toBe(false);
  });

  it('should act as a button when clickable', () => {
    const onClicked = vi.fn();
    const { avatar } = renderAvatar({ clickable: true, onClicked });
    expect(avatar().getAttribute('role')).toBe('button');
    expect(avatar().getAttribute('tabindex')).toBe('0');
    expect(avatar().classList.contains('ohmyui-avatar--clickable')).toBe(true);
    fireEvent.click(avatar());
    expect(onClicked).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(avatar(), { key: 'Enter' });
    expect(onClicked).toHaveBeenCalledTimes(2);
    // Space does not scroll the page, and activates when released.
    expect(fireEvent.keyDown(avatar(), { key: ' ' })).toBe(false);
    expect(onClicked).toHaveBeenCalledTimes(2);
    fireEvent.keyUp(avatar(), { key: ' ' });
    expect(onClicked).toHaveBeenCalledTimes(3);
  });

  it('should not call onClicked when it is not clickable', () => {
    const onClicked = vi.fn();
    const { avatar } = renderAvatar({ onClicked });
    fireEvent.click(avatar());
    fireEvent.keyDown(avatar(), { key: 'Enter' });
    expect(onClicked).not.toHaveBeenCalled();
  });
});
