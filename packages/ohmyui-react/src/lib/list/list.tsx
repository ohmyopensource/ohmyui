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
 * @file list.tsx
 * @description List (`ohmyui-list`): rows with an avatar or an icon, a title,
 * a text, a meta text and a badge, as links, buttons or options to choose one
 * or more of, with the current row, rows that load, an empty state and custom
 * rows, in eight colors and three sizes. It renders the same HTML as
 * ListComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, ChevronRight, Inbox } from 'lucide-react';
import {
  chooseListRow,
  enabledListKeys,
  firstEnabled,
  listKeyMove,
  listRowKey,
  toggleAllKeys,
  typedListRow,
  type ListKey,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiAvatar, type OhmyuiAvatarDotStatus } from '../avatar/avatar.js';
import { OhmyuiBadge, type OhmyuiBadgeVariant } from '../badge/badge.js';
import { OhmyuiEmptyState } from '../empty-state/empty-state.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { OhmyuiSkeletonListItem } from '../skeleton/skeleton-list-item.js';
import { classNames } from '../utils/class-names.js';

export type { ListKey as OhmyuiListKey } from '@ohmyopensource/ohmyui-core-js';

/** Color of the chosen and current rows, of the icons and of the focus. */
export type OhmyuiListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the rows, of the text and of the avatars. */
export type OhmyuiListSize = 'sm' | 'md' | 'lg';
/**
 * Look of the rows: nothing between them (`plain`), a line between them
 * (`divided`), or each a card (`cards`).
 */
export type OhmyuiListAppearance = 'plain' | 'divided' | 'cards';

/** Avatar at the start of a row. */
export interface OhmyuiListItemAvatar {
  /** Address of the image. */
  src?: string;
  /** Name for the initials; the title of the row without it. */
  name?: string;
  /** Presence dot, read after the title. */
  status?: OhmyuiAvatarDotStatus;
}

/** A row of the list. */
export interface OhmyuiListItem {
  /** Key of the row, for the choice and the current row; its index without. */
  id?: ListKey;
  /** Title of the row. */
  title: string;
  /** Text under the title. */
  description?: string;
  /** Short text at the end of the row, as a time. */
  meta?: string;
  /**
   * Icon in a tile at the start of the row, such as `<Bell />` from
   * lucide-react.
   */
  icon?: ReactNode;
  /** Avatar at the start of the row, in place of the icon. */
  avatar?: OhmyuiListItemAvatar;
  /** Text of a badge at the end of the row. */
  badge?: string | number;
  /** Color of the badge. */
  badgeVariant?: OhmyuiBadgeVariant;
  /**
   * Destination: a path of the application, with an optional query string and
   * fragment, or a URL with `external`.
   */
  href?: string;
  /** Whether `href` is a URL outside the application, opened by the browser. */
  external?: boolean;
  /** Whether the row cannot be used. */
  disabled?: boolean;
}

/** Click on a link or a button of a row. */
export interface OhmyuiListItemEvent<
  T extends OhmyuiListItem = OhmyuiListItem,
> {
  /** The row. */
  item: T;
  /** Position of the row, from 0. */
  index: number;
  /** The click event. */
  event: MouseEvent<HTMLElement>;
}

/** Props of List. */
export interface OhmyuiListProps<T extends OhmyuiListItem = OhmyuiListItem> {
  /** Rows, in order. */
  items?: readonly T[];
  /** Whether the rows without `href` are buttons that call `onClicked`. */
  clickable?: boolean;
  /**
   * Whether the rows can be chosen, as the options of a listbox; `href` and
   * `clickable` are then ignored.
   */
  selectable?: boolean;
  /** Whether more than one row can be chosen. */
  multiple?: boolean;
  /**
   * Keys of the chosen rows, set by the application together with
   * `onSelectionChange`. Leave it out to let the list keep them.
   */
  selection?: readonly ListKey[];
  /** Keys of the rows chosen at the start when `selection` is left out. */
  defaultSelection?: readonly ListKey[];
  /** Key of the row of the current page or of the open item. */
  current?: ListKey | null;
  /** Whether the rows are loading. */
  loading?: boolean;
  /** Rows that shimmer while loading. */
  loadingItems?: number;
  /** Title of the empty state. */
  emptyTitle?: string;
  /** Text of the empty state. */
  emptyDescription?: string;
  /** Icon of the empty state, an inbox by default, or `null` for none. */
  emptyIcon?: ReactNode;
  /** Actions of the empty state, such as a Button. */
  emptyActions?: ReactNode;
  /** Look of the rows. */
  appearance?: OhmyuiListAppearance;
  /** Whether the list is in a frame like a card. */
  framed?: boolean;
  /** Color of the chosen and current rows, of the icons and of the focus. */
  variant?: OhmyuiListVariant;
  /** Size of the rows, of the text and of the avatars. */
  size?: OhmyuiListSize;
  /**
   * Content of a row, in place of its avatar, texts and badge. The link, the
   * button or the option around it stays.
   */
  renderItem?: (item: T, index: number, selected: boolean) => ReactNode;
  /**
   * Name of the list for screen readers; a listbox has the text of the current
   * language without it.
   */
  ariaLabel?: string;
  /** Called when a link or a button of a row is clicked. */
  onClicked?: (click: OhmyuiListItemEvent<T>) => void;
  /** Called with the keys of the chosen rows when the user changes them. */
  onSelectionChange?: (keys: ListKey[]) => void;
  /** Element around the rows, inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/** Row of a listbox that last had the focus. */
interface ActiveRow {
  /** Position of the row, or -1. */
  index: number;
  /** Whether the focus is still in the list. */
  focused: boolean;
}

/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

/** Props of RowContent. */
interface RowContentProps {
  /** The row. */
  item: OhmyuiListItem;
  /** Whether the row is chosen. */
  selected: boolean;
  /** Whether the row is an option of a listbox. */
  selectable: boolean;
  /** Color of the list. */
  variant: OhmyuiListVariant;
  /** Size of the list. */
  size: OhmyuiListSize;
}

/** Avatar or icon, title, texts and badge of a row. */
function RowContent({
  item,
  selected,
  selectable,
  variant,
  size,
}: RowContentProps) {
  const texts = useOhmyuiI18n().messages.avatar;
  const { avatar } = item;
  const status = avatar?.status ?? 'none';
  const badge = String(item.badge ?? '');

  let lead: ReactNode = null;
  if (avatar) {
    lead = (
      <span className="ohmyui-list__avatar" aria-hidden="true">
        <OhmyuiAvatar
          src={avatar.src}
          name={avatar.name ?? item.title}
          dotStatus={status}
          size={size}
          variant={variant}
        />
      </span>
    );
  } else if (item.icon) {
    lead = (
      <span className="ohmyui-list__tile" aria-hidden="true">
        {item.icon}
      </span>
    );
  }

  let mark: ReactNode = null;
  if (selected) {
    mark = (
      <span className="ohmyui-list__check" aria-hidden="true">
        <Check />
      </span>
    );
  } else if (item.href && !item.disabled && !selectable) {
    mark = (
      <span className="ohmyui-list__chevron" aria-hidden="true">
        <ChevronRight />
      </span>
    );
  }

  return (
    <>
      {lead}
      <span className="ohmyui-list__text">
        <span className="ohmyui-list__title">
          <span>{item.title}</span>
          {status === 'none' ? null : (
            <span className="ohmyui-list__hidden">{`, ${texts[status]}`}</span>
          )}
        </span>
        {item.description ? (
          <span className="ohmyui-list__description">{item.description}</span>
        ) : null}
      </span>
      <span className="ohmyui-list__end">
        {item.meta ? (
          <span className="ohmyui-list__meta">{item.meta}</span>
        ) : null}
        {badge ? (
          <OhmyuiBadge
            size="sm"
            label={badge}
            variant={item.badgeVariant ?? variant}
          />
        ) : null}
        {mark}
      </span>
    </>
  );
}

/**
 * Rows of a list: a `ul` with an avatar or an icon tile, a title, a text, a
 * meta text and a badge in each row, or the content of `renderItem`. Rows with
 * `href` are links, of the application or, with `external`, of any URL; with
 * `clickable` the other rows are buttons. `current` marks the row of the page
 * or of the open item with `aria-current`. With `selectable` the list is a
 * listbox, as in the WAI-ARIA pattern: the arrows, Home, End and typed letters
 * move between the rows, Space, Enter and a click choose one row or, with
 * `multiple`, add or remove it, and Ctrl+A chooses them all; the chosen rows
 * are tinted and have a check. While `loading` the rows shimmer; without rows
 * an empty state takes their place, with the `emptyActions`.
 *
 * Links to the application open with the router of OhmyuiRouterProvider, or
 * load the page as plain links do when there is no provider.
 */
export function OhmyuiList<T extends OhmyuiListItem = OhmyuiListItem>({
  items = [],
  clickable = false,
  selectable = false,
  multiple = false,
  selection,
  defaultSelection = [],
  current = null,
  loading = false,
  loadingItems = 3,
  emptyTitle = '',
  emptyDescription = '',
  emptyIcon = <Inbox />,
  emptyActions,
  appearance = 'divided',
  framed = false,
  variant = 'primary',
  size = 'md',
  renderItem,
  ariaLabel = '',
  onClicked,
  onSelectionChange,
  ref,
}: OhmyuiListProps<T>) {
  const texts = useOhmyuiI18n().messages.list;
  const router = useOhmyuiRouter();
  const list = useRef<HTMLUListElement>(null);
  const [chosen, setOwnSelection] = useFieldValue(selection, defaultSelection);
  const [active, setActive] = useState<ActiveRow>({
    index: -1,
    focused: false,
  });
  const typed = useRef('');
  const typeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typeTimer.current), []);

  /** Whether a row is chosen. */
  function isChosen(item: T, index: number): boolean {
    return selectable && chosen.includes(listRowKey(item, index));
  }

  // Tab reaches the row that has the focus, or else the first chosen one, the
  // last one that had the focus, or the first one that can be chosen.
  let tabStop = items.findIndex(
    (item, index) => !item.disabled && isChosen(item, index),
  );
  const last = items[active.index];
  if (last && !last.disabled && (active.focused || tabStop < 0)) {
    tabStop = active.index;
  }
  if (tabStop < 0) tabStop = firstEnabled(items);

  /** Moves the focus to an option of the listbox. */
  function focusOption(index: number): void {
    const option = list.current?.children[index];
    if (option instanceof HTMLElement) option.focus();
  }

  /** Keeps the keys of the chosen rows and calls `onSelectionChange`. */
  function select(keys: ListKey[]): void {
    setOwnSelection(keys);
    onSelectionChange?.(keys);
  }

  /** Chooses or, with `multiple`, adds or removes an enabled row. */
  function choose(index: number): void {
    const item = items[index];
    if (item.disabled) return;
    const next = chooseListRow(chosen, listRowKey(item, index), multiple);
    if (next) select(next);
  }

  /** Moves to the next row whose title starts with the typed letters. */
  function typeahead(letter: string, index: number): void {
    clearTimeout(typeTimer.current);
    typed.current += letter;
    typeTimer.current = setTimeout(() => {
      typed.current = '';
    }, TYPEAHEAD_RESET);
    focusOption(typedListRow(items, typed.current, index));
  }

  /** Keys of an option of the listbox. */
  function handleOptionKeyDown(
    event: KeyboardEvent<HTMLElement>,
    index: number,
  ): void {
    const { key, altKey } = event;
    const modifier = event.ctrlKey || event.metaKey;
    const next = listKeyMove(key, items, index);
    if (next !== null) focusOption(next);
    else if (key === ' ' || key === 'Enter') choose(index);
    else if (key.length !== 1 || altKey) return;
    else if (!modifier) typeahead(key, index);
    else if (multiple && key.toLowerCase() === 'a') {
      select(toggleAllKeys(chosen, enabledListKeys(items)));
    } else return;
    event.preventDefault();
  }

  /**
   * Calls `onClicked`, and opens a path of the application with the router on
   * a plain click, if there is one.
   */
  function handleClick(
    item: T,
    index: number,
    event: MouseEvent<HTMLElement>,
  ): void {
    onClicked?.({ item, index, event });
    if (item.href && !item.external && router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(item.href);
    }
  }

  /** A row of the list: an option, a link, a button or plain content. */
  function renderRow(item: T, index: number): ReactNode {
    const key = listRowKey(item, index);
    const selected = isChosen(item, index);
    const isCurrent = current !== null && key === current;
    const usable = selectable || clickable || !!item.href;
    const rowClasses = {
      'ohmyui-list__row': true,
      'ohmyui-list__row--interactive': usable && !item.disabled,
      'ohmyui-list__row--selected': selected,
      'ohmyui-list__row--current': isCurrent,
      'ohmyui-list__row--disabled': usable && !!item.disabled,
    };
    const className = classNames(rowClasses);
    const content = renderItem ? (
      renderItem(item, index, selected)
    ) : (
      <RowContent
        item={item}
        selected={selected}
        selectable={selectable}
        variant={variant}
        size={size}
      />
    );

    if (selectable) {
      return (
        <li
          key={key}
          className={`ohmyui-list__item ${className}`}
          role="option"
          tabIndex={index === tabStop ? 0 : -1}
          aria-selected={selected}
          aria-disabled={item.disabled || undefined}
          aria-current={isCurrent || undefined}
          onClick={() => choose(index)}
          onKeyDown={(event) => handleOptionKeyDown(event, index)}
          onFocus={() => setActive({ index, focused: true })}
        >
          {content}
        </li>
      );
    }

    let row = (
      <div className={className} aria-current={isCurrent || undefined}>
        {content}
      </div>
    );
    if (item.href) {
      // A link that cannot be used has no destination.
      const link: ComponentProps<'a'> = item.disabled
        ? { role: 'link', 'aria-disabled': true }
        : {
            href: item.href,
            onClick: (event) => handleClick(item, index, event),
          };
      row = (
        <a
          className={className}
          aria-current={isCurrent ? 'page' : undefined}
          {...link}
        >
          {content}
        </a>
      );
    } else if (clickable) {
      row = (
        <button
          type="button"
          className={className}
          disabled={item.disabled}
          aria-current={isCurrent || undefined}
          onClick={(event) => handleClick(item, index, event)}
        >
          {content}
        </button>
      );
    }
    return (
      <li key={key} className="ohmyui-list__item">
        {row}
      </li>
    );
  }

  /** Rows that shimmer, the empty state or the rows. */
  function renderBody(): ReactNode {
    if (loading) {
      return (
        <div className="ohmyui-list__loading" aria-hidden="true">
          {Array.from({ length: Math.max(loadingItems, 1) }, (_, index) => (
            <div key={index} className="ohmyui-list__row">
              <div className="ohmyui-list__skeleton">
                <OhmyuiSkeletonListItem avatarSize={size} />
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (items.length === 0) {
      return (
        <div className="ohmyui-list__empty">
          <OhmyuiEmptyState
            size="sm"
            variant={variant}
            icon={emptyIcon}
            title={emptyTitle || texts.emptyTitle}
            description={emptyDescription || texts.emptyDescription}
            actions={emptyActions}
          />
        </div>
      );
    }
    const name = ariaLabel || (selectable ? texts.label : undefined);
    return (
      <ul
        ref={list}
        className="ohmyui-list__list"
        role={selectable ? 'listbox' : 'list'}
        aria-label={name}
        aria-multiselectable={(selectable && multiple) || undefined}
        onBlur={() => setActive((row) => ({ ...row, focused: false }))}
      >
        {items.map(renderRow)}
      </ul>
    );
  }

  const classes = classNames({
    'ohmyui-list': true,
    [`ohmyui-list--${appearance}`]: true,
    [`ohmyui-list--${variant}`]: true,
    [`ohmyui-list--${size}`]: true,
    'ohmyui-list--framed': framed,
  });
  return createElement(
    'ohmyui-list',
    null,
    <div ref={ref} className={classes} aria-busy={loading || undefined}>
      {renderBody()}
      <span className="ohmyui-list__status" role="status">
        {loading ? texts.loading : ''}
      </span>
    </div>,
  );
}
