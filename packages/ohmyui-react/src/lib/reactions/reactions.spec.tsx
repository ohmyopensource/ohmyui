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
 * @file reactions.spec.tsx
 * @description Unit tests of Reactions: the toolbar of toggle buttons, the
 * reaction told to the application, the counts, the keyboard, the popover with
 * the emoji to choose, the reactions only shown, the focus and the tab stop
 * when the reactions change, the classes and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiReactions,
  type OhmyuiReaction,
  type OhmyuiReactionsProps,
} from './reactions.js';

const reactions: OhmyuiReaction[] = [
  { emoji: '👍', count: 3, reacted: true, label: 'Luca, Anna and you' },
  { emoji: '🎉', count: 1 },
  { emoji: '😂', count: 0 },
];

/** Renders reactions and returns functions that read and change them. */
function renderReactions(
  props: OhmyuiReactionsProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const onToggled = vi.fn();
  const ui = (next: OhmyuiReactionsProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiReactions reactions={reactions} onToggled={onToggled} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const items = () => queryAll('.ohmyui-reactions__item');
  // jsdom does not open popovers and keeps the focus out of a closed one.
  container.querySelector('.ohmyui-popover')?.removeAttribute('popover');
  return {
    onToggled,
    items,
    root: container.querySelector('.ohmyui-reactions') as HTMLElement,
    add: () => queryAll('.ohmyui-reactions__add')[0],
    options: () => queryAll('.ohmyui-reactions__option'),
    tabbable: () => items().filter((item) => item.tabIndex === 0),
    update: (next: OhmyuiReactionsProps) => rerender(ui(next)),
  };
}

describe('Reactions', () => {
  afterEach(() => cleanup());

  it('should show the reactions as toggle buttons in a toolbar', () => {
    const { root, items, add } = renderReactions();
    expect(root.getAttribute('role')).toBe('toolbar');
    expect(root.getAttribute('aria-label')).toBe('Reactions');
    const [thumbs, party, plus] = items();
    expect(items().length).toBe(3);
    expect(thumbs.textContent).toBe('👍 3');
    expect(thumbs.getAttribute('aria-pressed')).toBe('true');
    expect(thumbs.classList).toContain('ohmyui-reactions__item--reacted');
    expect(party.getAttribute('aria-pressed')).toBe('false');
    expect(plus).toBe(add());
    expect(plus.getAttribute('aria-label')).toBe('Add a reaction');
    expect(plus.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('should tell the reaction and leave the change to the application', () => {
    const { items, onToggled } = renderReactions();
    fireEvent.click(items()[0]);
    fireEvent.click(items()[1]);
    expect(onToggled.mock.calls).toEqual([
      [{ emoji: '👍', reacted: false }],
      [{ emoji: '🎉', reacted: true }],
    ]);
    expect(items()[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('should write large counts short, in the language of the page', () => {
    const large = [{ emoji: '🎉', count: 1200 }];
    expect(renderReactions({ reactions: large }).items()[0].textContent).toBe(
      '🎉 1.2K',
    );
    cleanup();
    const { root, items } = renderReactions({ reactions: large }, 'it');
    expect(items()[0].textContent).toContain('1,2');
    expect(root.getAttribute('aria-label')).toBe('Reazioni');
  });

  it('should be one Tab stop moved by the arrows, Home and End', () => {
    const { items, add, tabbable } = renderReactions();
    const press = (key: string, altKey = false) =>
      fireEvent.keyDown(document.activeElement as Element, { key, altKey });
    expect(tabbable()).toEqual([items()[0]]);
    act(() => items()[0].focus());
    press('ArrowRight');
    expect(document.activeElement).toBe(items()[1]);
    expect(tabbable()).toEqual([items()[1]]);
    press('End');
    expect(document.activeElement).toBe(add());
    press('ArrowRight');
    expect(document.activeElement).toBe(items()[0]);
    press('ArrowLeft');
    expect(document.activeElement).toBe(add());
    press('Home');
    expect(document.activeElement).toBe(items()[0]);
    // Alt with an arrow goes through the history of the browser.
    expect(press('ArrowRight', true)).toBe(true);
    expect(document.activeElement).toBe(items()[0]);
  });

  it('should open the emoji to choose and tell the chosen one', () => {
    const { add, options, onToggled } = renderReactions();
    fireEvent.click(add());
    expect(add().getAttribute('aria-expanded')).toBe('true');
    expect(options().map((option) => option.textContent)).toEqual([
      '👍',
      '❤️',
      '😂',
      '😮',
      '😢',
      '🙏',
    ]);
    expect(options()[0].getAttribute('aria-pressed')).toBe('true');
    expect(options()[3].getAttribute('aria-pressed')).toBe('false');
    expect(document.activeElement).toBe(options()[0]);
    fireEvent.keyDown(options()[0], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(options()[1]);
    fireEvent.click(options()[1]);
    expect(onToggled).toHaveBeenCalledWith({ emoji: '❤️', reacted: true });
    expect(add().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(add());
  });

  it('should only show the reactions when they are read-only', () => {
    const { root, items } = renderReactions({ readonly: true });
    expect(root.getAttribute('role')).toBe('group');
    expect(root.querySelector('button')).toBeNull();
    expect(items().map((item) => item.textContent)).toEqual(['👍 3', '🎉 1']);
  });

  it('should hide the add button without options or when not addable', () => {
    const { items, add, update } = renderReactions({ addable: false });
    expect(add()).toBeUndefined();
    update({ options: [] });
    expect(add()).toBeUndefined();
    expect(items().length).toBe(2);
  });

  it('should keep the focus in the toolbar when a reaction goes away', () => {
    const { items, add, update } = renderReactions();
    act(() => items()[1].focus());
    update({ reactions: [reactions[0]] });
    expect(document.activeElement).toBe(add());
    expect(add().tabIndex).toBe(0);
  });

  it('should leave the focus of the page when a reaction goes away', () => {
    const { items, update } = renderReactions();
    act(() => items()[1].focus());
    act(() => items()[1].blur());
    update({ reactions: [reactions[0]] });
    expect(document.activeElement).toBe(document.body);
  });

  it('should keep the tab stop on its item when the others change', () => {
    const { add, items, tabbable, update } = renderReactions();
    act(() => add().focus());
    update({ reactions: [...reactions, { emoji: '🚀', count: 1 }] });
    expect(tabbable()).toEqual([add()]);
    act(() => items()[1].focus());
    update({ reactions: [reactions[1]] });
    expect(tabbable()).toEqual([items()[0]]);
    expect(document.activeElement).toBe(items()[0]);
  });

  it('should set the classes of the color and the size', () => {
    const { root, update } = renderReactions();
    expect(root.className).toBe(
      'ohmyui-reactions ohmyui-reactions--primary ohmyui-reactions--md',
    );
    update({ variant: 'error', size: 'sm' });
    expect(root.className).toBe(
      'ohmyui-reactions ohmyui-reactions--error ohmyui-reactions--sm',
    );
  });

  it('should give the toolbar to ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { root } = renderReactions({ ref });
    expect(ref.current).toBe(root);
  });
});
