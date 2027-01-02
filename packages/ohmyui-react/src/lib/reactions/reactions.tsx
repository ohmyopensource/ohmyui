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
 * @file reactions.tsx
 * @description Reactions (`ohmyui-reactions`): the emoji reactions to a message
 * or a post, as toggle buttons with their count in a toolbar, with a button
 * that opens a choice of emoji, in eight colors and three sizes. It renders the
 * same HTML as ReactionsComponent of the Angular library, with the popover
 * inside the toolbar.
 */

'use client';

import {
  createElement,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { FaceSlightlySmilingPlus } from 'lucide-react';
import {
  REACTION_OPTIONS,
  activeReactionIndex,
  hasReacted,
  reactionCount,
  reactionKeyMove,
  shownReactions,
  type ActiveReaction,
  type Reaction,
  type ReactionToggle,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiPopover } from '../popover/popover.js';
import { OhmyuiTooltip } from '../tooltip/tooltip.js';
import { classNames } from '../utils/class-names.js';
import { isRtl } from '../utils/direction.js';
import { mergeRefs } from '../utils/merge-refs.js';

export {
  REACTION_OPTIONS as OHMYUI_REACTION_OPTIONS,
  type Reaction as OhmyuiReaction,
  type ReactionToggle as OhmyuiReactionToggle,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the reactions of the current user and of the focus. */
export type OhmyuiReactionsVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the reactions. */
export type OhmyuiReactionsSize = 'sm' | 'md' | 'lg';

/** Props of Reactions. */
export interface OhmyuiReactionsProps {
  /** The reactions. */
  reactions?: readonly Reaction[];
  /** Emoji offered by the button that adds a reaction. */
  options?: readonly string[];
  /** Whether the button that adds a reaction is shown. */
  addable?: boolean;
  /** Whether the reactions are only shown and cannot be changed. */
  readonly?: boolean;
  /** Color of the reactions of the current user and of the focus. */
  variant?: OhmyuiReactionsVariant;
  /** Size of the reactions. */
  size?: OhmyuiReactionsSize;
  /** Name of the toolbar; "Reactions" in the current language without it. */
  ariaLabel?: string;
  /** Called with the reaction added or removed by the user. */
  onToggled?: (toggle: ReactionToggle) => void;
  /** Toolbar, or the group of the reactions with `readonly`. */
  ref?: Ref<HTMLDivElement>;
}

/** Items of the toolbar. */
const ITEMS = '.ohmyui-reactions__item';
/** Emoji of the popover. */
const OPTIONS = '.ohmyui-reactions__option';

/**
 * The reactions to a message or a post: each emoji with its count is a toggle
 * button (`aria-pressed`) in a toolbar, filled with the color when the current
 * user reacted with it, with a tooltip that says who reacted. The last button
 * opens a popover with the emoji of `options`. The component does not change
 * the reactions: `onToggled` says which emoji the user added or removed, and
 * the application updates `reactions`. The toolbar is one stop of the Tab key,
 * and the arrows, Home and End move inside it. With `readonly` the reactions
 * are only shown.
 */
export function OhmyuiReactions({
  reactions = [],
  options = REACTION_OPTIONS,
  addable = true,
  readonly = false,
  variant = 'primary',
  size = 'md',
  ariaLabel = '',
  onToggled,
  ref,
}: OhmyuiReactionsProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.reactions;
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useMemo(() => mergeRefs(root, ref), [ref]);
  const [open, setOpen] = useState(false);
  /** Item of the toolbar that had the focus last. */
  const [active, setActive] = useState<ActiveReaction>({ index: 0, emoji: '' });

  const shown = shownReactions(reactions);
  const canAdd = addable && !readonly && options.length > 0;
  const activeIndex = activeReactionIndex(active, shown, canAdd);
  if (active.index !== activeIndex) {
    setActive({ ...active, index: activeIndex });
  }

  /** Whether the item with the focus has gone away in this render. */
  const focusLost = useRef(false);
  // React removes the ref of an item before the item leaves the page, while it
  // still has the focus.
  const itemRef = useCallback((item: HTMLButtonElement) => {
    return () => {
      if (item === document.activeElement) focusLost.current = true;
    };
  }, []);
  useLayoutEffect(() => {
    if (!focusLost.current) return;
    focusLost.current = false;
    const focused = document.activeElement;
    if (focused && focused !== document.body) return;
    const items = root.current?.querySelectorAll<HTMLElement>(ITEMS);
    items?.[activeIndex]?.focus();
  });

  /** Moves the focus among the elements with a selector. */
  function move(
    event: KeyboardEvent<HTMLElement>,
    selector: string,
    vertical = false,
  ): void {
    const elements = Array.from(
      root.current?.querySelectorAll<HTMLElement>(selector) ?? [],
    );
    const next = reactionKeyMove(
      event,
      elements.indexOf(event.currentTarget),
      elements.length,
      isRtl(event.currentTarget),
      vertical,
    );
    if (next === null) return;
    event.preventDefault();
    elements[next].focus();
  }

  /** Adds or removes the reaction to an emoji of the popover. */
  function pick(emoji: string): void {
    setOpen(false);
    onToggled?.({ emoji, reacted: !hasReacted(shown, emoji) });
  }

  /** Class of the item of a reaction. */
  const itemClass = (reaction: Reaction) =>
    classNames({
      'ohmyui-reactions__item': true,
      'ohmyui-reactions__item--reacted': !!reaction.reacted,
    });
  /** Emoji and count of a reaction. */
  const content = (reaction: Reaction) => (
    <>
      <span className="ohmyui-reactions__emoji">{reaction.emoji}</span>{' '}
      <span className="ohmyui-reactions__count">
        {reactionCount(reaction.count, locale)}
      </span>
    </>
  );
  const look = {
    [`ohmyui-reactions--${variant}`]: true,
    [`ohmyui-reactions--${size}`]: true,
  };

  if (readonly) {
    return createElement(
      'ohmyui-reactions',
      null,
      <div
        ref={rootRef}
        className={classNames({
          'ohmyui-reactions': true,
          'ohmyui-reactions--readonly': true,
          ...look,
        })}
        role="group"
        aria-label={ariaLabel || texts.label}
      >
        {shown.map((reaction) => (
          <OhmyuiTooltip key={reaction.emoji} text={reaction.label}>
            <span className={itemClass(reaction)}>{content(reaction)}</span>
          </OhmyuiTooltip>
        ))}
      </div>,
    );
  }

  return createElement(
    'ohmyui-reactions',
    null,
    <div
      ref={rootRef}
      className={classNames({ 'ohmyui-reactions': true, ...look })}
      role="toolbar"
      aria-label={ariaLabel || texts.label}
    >
      <span className="ohmyui-reactions__chips">
        {shown.map((reaction, index) => {
          const { emoji } = reaction;
          const reacted = !!reaction.reacted;
          return (
            <OhmyuiTooltip key={emoji} text={reaction.label}>
              <button
                ref={itemRef}
                type="button"
                className={itemClass(reaction)}
                aria-pressed={reacted}
                tabIndex={index === activeIndex ? 0 : -1}
                onClick={() => {
                  setActive({ index, emoji });
                  onToggled?.({ emoji, reacted: !reacted });
                }}
                onFocus={() => setActive({ index, emoji })}
                onKeyDown={(event) => move(event, ITEMS)}
              >
                {content(reaction)}
              </button>
            </OhmyuiTooltip>
          );
        })}
      </span>
      {canAdd ? (
        <OhmyuiPopover
          visible={open}
          onVisibleChange={setOpen}
          size="sm"
          side="top"
          align="start"
          closable={false}
          ariaLabel={texts.picker}
          trigger={
            <button
              ref={itemRef}
              type="button"
              className="ohmyui-reactions__item ohmyui-reactions__add"
              aria-label={texts.add}
              tabIndex={shown.length === activeIndex ? 0 : -1}
              onFocus={() => setActive({ index: shown.length, emoji: null })}
              onKeyDown={(event) => move(event, ITEMS)}
            >
              <span className="ohmyui-reactions__icon" aria-hidden="true">
                <FaceSlightlySmilingPlus />
              </span>
            </button>
          }
        >
          <div
            className={classNames({
              'ohmyui-reactions__picker': true,
              ...look,
            })}
          >
            {options.map((option) => (
              <button
                key={option}
                type="button"
                className="ohmyui-reactions__option"
                aria-pressed={hasReacted(shown, option)}
                onClick={() => pick(option)}
                onKeyDown={(event) => move(event, OPTIONS, true)}
              >
                {option}
              </button>
            ))}
          </div>
        </OhmyuiPopover>
      ) : null}
    </div>,
  );
}
