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
 * @file command-palette.tsx
 * @description CommandPalette (`ohmyui-command-palette`): a search dialog
 * opened with a keyboard shortcut (Ctrl+K, or Cmd+K on Apple devices) or a
 * button, with a field that filters the commands of the application, grouped
 * and with their shortcuts, the recent commands and pages of more commands. The
 * application gives the commands and runs the chosen one. It renders the same
 * HTML as CommandPaletteComponent of the Angular library, with the trigger
 * inside.
 */

'use client';

import {
  Fragment,
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import {
  commandCountText,
  commandGroups,
  commandKeyAction,
  currentPages,
  followsHotkey,
  highlightedIndex,
  hotkeyAria,
  interpolate,
  isApplePlatform,
  lockPageScroll,
  moveHighlight,
  noCommandsText,
  parseHotkey,
  unlockPageScroll,
  type CommandFilter,
  type CommandGroup,
  type CommandHighlight,
  type CommandOption,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiKbd, type OhmyuiKbdSize } from '../kbd/kbd.js';
import { anchorControl } from '../utils/anchor.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { restoreFocus } from '../utils/restore-focus.js';

/** A command of the palette. */
export interface OhmyuiCommandPaletteItem {
  /** Key of the command, for `recent` and the callbacks; the label without it. */
  id?: string;
  /** Text of the command. */
  label: string;
  /** Second line of the command, in a smaller and lighter text. */
  description?: string;
  /** Icon before the label, such as `<Upload />` from lucide-react. */
  icon?: ReactNode;
  /** Name of the group of the command. */
  group?: string;
  /** More words that find the command, such as `dark` for "Change theme". */
  keywords?: readonly string[];
  /**
   * Keyboard shortcut shown at the end, such as `Ctrl+Shift+P`. The palette
   * shows it and the application handles it.
   */
  shortcut?: string;
  /** Whether the command cannot be chosen. */
  disabled?: boolean;
  /** Commands of the page that the command opens. */
  children?: readonly OhmyuiCommandPaletteItem[];
  /** Text of the empty field on the page of the command. */
  placeholder?: string;
}

/** A command chosen in the palette. */
export interface OhmyuiCommandPaletteSelection {
  /** The chosen command. */
  item: OhmyuiCommandPaletteItem;
  /** Commands with children that lead to it, from the first page. */
  path: OhmyuiCommandPaletteItem[];
}

/**
 * How the typed text filters the commands: the palette finds and orders them,
 * or the application gives them already filtered, for example from a server,
 * with `onSearchChange`.
 */
export type OhmyuiCommandPaletteFilter = CommandFilter;
/** Color of the highlighted command and of the focus. */
export type OhmyuiCommandPaletteVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the palette: 480, 640 or 800 pixels wide at most. */
export type OhmyuiCommandPaletteSize = 'sm' | 'md' | 'lg';

/** Props of CommandPalette. */
export interface OhmyuiCommandPaletteProps {
  /**
   * Button that opens the palette, such as a Button. Leave it out to open the
   * palette only with `hotkey` or with `visible`.
   */
  trigger?: ReactElement;
  /** Commands of the first page. */
  commands?: readonly OhmyuiCommandPaletteItem[];
  /**
   * Keys of the recent commands, the most recent first, shown before the others
   * when the field is empty. The application keeps them.
   */
  recent?: readonly string[];
  /** Most recent commands shown. */
  recentLimit?: number;
  /** How the typed text filters the commands. */
  filter?: OhmyuiCommandPaletteFilter;
  /** Whether more commands are loading. */
  loading?: boolean;
  /**
   * Shortcut that opens and closes the palette, such as `mod+k` (Cmd+K on Apple
   * devices, Ctrl+K elsewhere), `ctrl+shift+p` or `/`; null for none.
   */
  hotkey?: string | null;
  /**
   * Whether the palette is open, set by the application together with
   * `onVisibleChange`. Leave it out to let the palette open and close itself.
   */
  visible?: boolean;
  /** Whether the palette starts open when `visible` is left out. */
  defaultVisible?: boolean;
  /** Text of the empty field; "Type a command or search…" without it. */
  placeholder?: string;
  /** Name of the dialog; "Command palette" without it. */
  ariaLabel?: string;
  /** Whether choosing a command closes the palette. */
  closeOnSelect?: boolean;
  /** Whether the keys to move, choose and close are shown at the bottom. */
  showHints?: boolean;
  /** Color of the highlighted command and of the focus. */
  variant?: OhmyuiCommandPaletteVariant;
  /** Size of the palette. */
  size?: OhmyuiCommandPaletteSize;
  /** Called with the command that the user chooses, once the palette closes. */
  onSelected?: (selection: OhmyuiCommandPaletteSelection) => void;
  /**
   * Called with the typed text, for commands filtered elsewhere, and with an
   * empty text when the palette empties the field: on another page and when it
   * closes.
   */
  onSearchChange?: (text: string) => void;
  /** Called with the new open state when the user opens or closes the palette. */
  onVisibleChange?: (visible: boolean) => void;
  /** Called when the palette opens. */
  onOpened?: () => void;
  /** Called when the palette closes. */
  onClosed?: () => void;
  /** Native dialog, inside the host element. */
  ref?: Ref<HTMLDialogElement>;
}

/** What the live region says. */
type Announced = 'nothing' | 'soon' | 'results' | 'page';

/** Lists of a palette without them, the same at every render. */
const NO_COMMANDS: readonly OhmyuiCommandPaletteItem[] = [];
const NO_KEYS: readonly string[] = [];
const NO_GROUPS: CommandGroup<OhmyuiCommandPaletteItem>[] = [];

/** Time in milliseconds after the last key before the count is said. */
const ANNOUNCE_MS = 500;

/** Size of the key caps for each size of the palette. */
const KBD_SIZES: Record<OhmyuiCommandPaletteSize, OhmyuiKbdSize> = {
  sm: 'xs',
  md: 'xs',
  lg: 'sm',
};

/**
 * Search dialog for the commands of an application: Ctrl+K, or Cmd+K on Apple
 * devices, opens it from anywhere in the page (`hotkey`), and the `trigger`
 * opens it too. The field filters the commands as the user types, ignoring case
 * and accents, and orders them by how well they match; the commands stay in
 * their groups and show their icon, description and shortcut. Without text, the
 * `recent` commands come first. The arrows move through the commands, Enter
 * chooses one and Escape closes the palette. A command with `children` opens a
 * page of more commands, also found from the first page by typing; Escape,
 * Backspace in the empty field or the button of the page go back. The palette
 * closes and passes the chosen command to `onSelected`; the application runs
 * it. It is a native modal dialog, so the rest of the page cannot be used while
 * it is open, and the focus goes back where it was when it closes.
 */
export function OhmyuiCommandPalette({
  trigger,
  commands = NO_COMMANDS,
  recent = NO_KEYS,
  recentLimit = 5,
  filter = 'contains',
  loading = false,
  hotkey = 'mod+k',
  visible,
  defaultVisible = false,
  placeholder = '',
  ariaLabel = '',
  closeOnSelect = true,
  showHints = true,
  variant = 'primary',
  size = 'md',
  onSelected,
  onSearchChange,
  onVisibleChange,
  onOpened,
  onClosed,
  ref,
}: OhmyuiCommandPaletteProps) {
  const texts = useOhmyuiI18n().messages.commandPalette;
  const id = `ohmyui-command-palette-${useId()}`;
  const root = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogRef = useMemo(() => mergeRefs(dialog, ref), [ref]);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** Element that had the focus before the palette. */
  const previousFocus = useRef<HTMLElement>(null);
  /** Whether the dialog is over the page. */
  const shown = useRef(false);
  /** Whether the last press started outside the palette. */
  const pressedOutside = useRef(false);
  /** Whether the list scrolls to the highlighted command. */
  const scrolls = useRef(true);

  const [open, setOwnVisible] = useFieldValue(visible, defaultVisible);
  const [query, setQuery] = useState('');
  /** Commands whose pages the user opened, as they were then. */
  const [openedPages, setOpenedPages] = useState(NO_COMMANDS);
  /** Command that the user highlighted, or null for the first one. */
  const [highlight, setHighlight] = useState<CommandHighlight | null>(null);
  const [announced, setAnnounced] = useState<Announced>('nothing');
  /** Command to pass to the application once the palette has closed. */
  const chosen = useRef<OhmyuiCommandPaletteSelection>(null);
  /** Number of commands chosen: each one runs the effect that passes it. */
  const [choices, setChoices] = useState(0);

  const pages = useMemo(
    () => currentPages(commands, openedPages),
    [commands, openedPages],
  );
  const page = pages.at(-1);
  const groups = useMemo(() => {
    if (!open) return NO_GROUPS;
    return commandGroups({
      commands,
      pages,
      query,
      filter,
      recent,
      recentLimit,
      recentLabel: texts.recent,
    });
  }, [open, commands, pages, query, filter, recent, recentLimit, texts.recent]);
  const options = groups.flatMap((group) => group.options);
  const active = highlightedIndex(options, highlight);

  // The effects below call the functions of the last render.
  const latest = useLatest({ onOpened, onClosed, onSelected, reset });

  // The trigger is not part of this component: describe it after each render.
  useLayoutEffect(() => {
    const control = trigger ? anchorControl(root.current) : null;
    if (!control) return;
    const shortcut = parseHotkey(hotkey, isApplePlatform(window));
    const attributes = {
      'aria-haspopup': 'dialog',
      'aria-expanded': String(open),
      'aria-controls': open ? id : null,
      'aria-keyshortcuts': shortcut ? hotkeyAria(shortcut) : null,
    };
    for (const [name, value] of Object.entries(attributes)) {
      if (value === null) control.removeAttribute(name);
      else control.setAttribute(name, value);
    }
  });

  // Follows the shortcut from the whole page.
  const toggle = useLatest(() => setOpen(!open));
  useEffect(() => {
    const shortcut = parseHotkey(hotkey, isApplePlatform(window));
    if (!shortcut) return undefined;
    const handlePress = (event: globalThis.KeyboardEvent) => {
      if (!followsHotkey(event, shortcut)) return;
      event.preventDefault();
      toggle.current();
    };
    document.addEventListener('keydown', handlePress);
    return () => document.removeEventListener('keydown', handlePress);
  }, [hotkey, toggle]);

  // Stops the scroll of the page while the palette is open.
  useLayoutEffect(() => {
    if (!open) return undefined;
    lockPageScroll(document);
    return () => unlockPageScroll(document);
  }, [open]);

  // Shows the dialog over the page when the palette opens, with the focus in
  // its field, and gives the focus back when it closes.
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || open === shown.current) return;
    shown.current = open;
    if (open) {
      const focused = document.activeElement;
      previousFocus.current = focused instanceof HTMLElement ? focused : null;
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
      input.current?.focus({ preventScroll: true });
      latest.current.onOpened?.();
    } else {
      if (typeof element.close === 'function') element.close();
      else element.removeAttribute('open');
      latest.current.reset();
      restoreFocus(previousFocus);
      latest.current.onClosed?.();
    }
  }, [open, latest]);

  // Passes the chosen command after the effect above: the application can then
  // open a dialog of its own, or move the focus.
  useLayoutEffect(() => {
    const selection = chosen.current;
    chosen.current = null;
    if (selection) latest.current.onSelected?.(selection);
  }, [choices, latest]);

  // Gives the focus back when the application removes an open palette.
  useEffect(() => () => restoreFocus(previousFocus), []);

  // Scrolls the list to the command highlighted with the keys or by typing. The
  // pointer highlights a command where it is.
  useLayoutEffect(() => {
    if (!open || !scrolls.current) return;
    list.current
      ?.querySelector('.ohmyui-command-palette__option--active')
      ?.scrollIntoView?.({ block: 'nearest' });
  }, [open, active, query, openedPages]);

  // Says the number of commands once the user stops typing.
  useEffect(() => {
    if (announced !== 'soon') return undefined;
    const timer = setTimeout(() => setAnnounced('results'), ANNOUNCE_MS);
    return () => clearTimeout(timer);
  }, [announced, query]);

  /** Opens or closes the palette. */
  function setOpen(next: boolean): void {
    if (next === open) return;
    setOwnVisible(next);
    onVisibleChange?.(next);
  }

  /** Moves the focus to the field. */
  function focusField(): void {
    input.current?.focus({ preventScroll: true });
  }

  /** Changes the typed text, passes it and highlights the best command. */
  function search(text: string): void {
    scrolls.current = true;
    setHighlight(null);
    if (text === query) return;
    setQuery(text);
    onSearchChange?.(text);
  }

  /** Goes back to the first page, with an empty field, for the next time. */
  function reset(): void {
    setOpenedPages(NO_COMMANDS);
    search('');
    setAnnounced('nothing');
  }

  /** Shows a page, with an empty field, and says it. */
  function showPages(next: readonly OhmyuiCommandPaletteItem[]): void {
    setOpenedPages(next);
    search('');
    setAnnounced('page');
    focusField();
  }

  /** Goes back to the previous page, or closes the first one. */
  function goBack(): void {
    if (page) showPages(pages.slice(0, -1));
    else setOpen(false);
  }

  /** Keeps the typed text. */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    search(event.target.value);
    setAnnounced('soon');
  }

  /** Clears the typed text. */
  function handleClear(): void {
    search('');
    setAnnounced('soon');
    focusField();
  }

  /** Opens the page of a command with children, or chooses the command. */
  function choose(index: number): void {
    const option = options[index];
    if (!option || option.item.disabled) return;
    const { item, path } = option;
    if (item.children) {
      showPages([...path, item]);
      return;
    }
    if (closeOnSelect) setOpen(false);
    chosen.current = { item, path };
    setChoices(choices + 1);
  }

  /**
   * Handles the keys of the palette. Escape and Tab stop here, so that a Modal
   * around the palette does not handle them too.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (!open) return;
    if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation();
    const field = event.target === input.current ? input.current : null;
    const action = commandKeyAction(event.nativeEvent, field, !!page);
    if (!action) return;
    // Escape would also close the dialog: a page goes back instead.
    event.preventDefault();
    if (action === 'back') goBack();
    else if (action === 'choose') choose(active);
    else {
      scrolls.current = true;
      setHighlight(options[moveHighlight(options, active, action)] ?? null);
    }
  }

  /** Whether a pointer event is on the backdrop, outside the palette. */
  function isOutside(event: MouseEvent<HTMLElement>): boolean {
    const element = dialog.current;
    if (!open || !element || event.target !== element) return false;
    const box = element.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  }

  /** Position of the command of an element of the list, or -1. */
  function optionIndex(target: EventTarget): number {
    if (!(target instanceof Element) || !list.current?.contains(target)) {
      return -1;
    }
    const option = target.closest('.ohmyui-command-palette__option');
    return Number(option?.getAttribute('data-index') ?? -1);
  }

  /** Remembers a press that starts outside the palette. */
  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    pressedOutside.current = isOutside(event);
  }

  /** Highlights the command under the mouse. */
  function handlePointerMove(event: PointerEvent<HTMLElement>): void {
    const option = options[optionIndex(event.target)];
    if (!option || option.item.disabled || option.index === active) return;
    scrolls.current = false;
    setHighlight(option);
  }

  /**
   * Opens the palette from the trigger, chooses the clicked command, or closes
   * the palette on a click outside it. The click, not the press, closes it: the
   * press moves the focus, and the focus has to go back where it was after
   * that.
   */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const { target } = event;
    const outside = pressedOutside.current && isOutside(event);
    pressedOutside.current = false;
    if (outside) {
      setOpen(false);
      return;
    }
    const control = trigger ? anchorControl(root.current) : null;
    if (target instanceof Node && control?.contains(target)) {
      setOpen(true);
      return;
    }
    const index = optionIndex(target);
    if (index < 0) return;
    choose(index);
    focusField();
  }

  /** The field, with the button of the page and the clear button. */
  function renderSearch(): ReactNode {
    return (
      <div className="ohmyui-command-palette__search">
        <span
          className="ohmyui-command-palette__search-icon"
          aria-hidden="true"
        >
          <Search />
        </span>
        {page ? (
          <button
            type="button"
            className="ohmyui-command-palette__page"
            onClick={goBack}
          >
            <ChevronLeft
              className="ohmyui-command-palette__back"
              aria-hidden="true"
            />
            <span className="ohmyui-command-palette__page-label">
              {page.label}
            </span>
            <span className="ohmyui-command-palette__hidden">
              {`, ${texts.back}`}
            </span>
          </button>
        ) : null}
        <input
          ref={input}
          className="ohmyui-command-palette__input"
          type="text"
          role="combobox"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-expanded="true"
          aria-autocomplete="list"
          value={query}
          placeholder={page?.placeholder || placeholder || texts.placeholder}
          aria-label={
            page
              ? interpolate(texts.searchIn, { page: page.label })
              : texts.search
          }
          aria-controls={`${id}-list`}
          aria-activedescendant={
            active < 0 ? undefined : `${id}-option-${active}`
          }
          onChange={handleChange}
        />
        <span className="ohmyui-command-palette__clear">
          {query ? (
            <button
              type="button"
              className="ohmyui-command-palette__button"
              aria-label={texts.clear}
              onClick={handleClear}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
        </span>
      </div>
    );
  }

  /** A command of the list. */
  function renderOption(
    option: CommandOption<OhmyuiCommandPaletteItem>,
  ): ReactNode {
    const { index, item, trail, parts, keys } = option;
    let end: ReactNode = null;
    if (item.children) {
      end = (
        <ChevronRight
          className="ohmyui-command-palette__more"
          aria-hidden="true"
        />
      );
    } else if (keys.length > 0) {
      end = <OhmyuiKbd keys={keys} size={KBD_SIZES[size]} />;
    }
    return (
      <div
        key={index}
        className={classNames({
          'ohmyui-command-palette__option': true,
          'ohmyui-command-palette__option--active': index === active,
          'ohmyui-command-palette__option--disabled': !!item.disabled,
        })}
        role="option"
        id={`${id}-option-${index}`}
        data-index={index}
        aria-selected={index === active}
        aria-disabled={item.disabled || undefined}
      >
        <span className="ohmyui-command-palette__icon" aria-hidden="true">
          {item.icon}
        </span>
        <span className="ohmyui-command-palette__text">
          <span className="ohmyui-command-palette__label">
            <span className="ohmyui-command-palette__trail">
              {trail.map((step, at) => (
                <Fragment key={at}>
                  <span className="ohmyui-command-palette__step">{step}</span>{' '}
                  <ChevronRight
                    className="ohmyui-command-palette__separator"
                    aria-hidden="true"
                  />{' '}
                </Fragment>
              ))}
            </span>
            <span className="ohmyui-command-palette__name">
              {parts.map(({ text, match }, at) => (
                <span
                  key={at}
                  className={
                    match ? 'ohmyui-command-palette__match' : undefined
                  }
                >
                  {text}
                </span>
              ))}
            </span>
            {item.children ? (
              <span className="ohmyui-command-palette__hidden">
                {`, ${texts.more}`}
              </span>
            ) : null}
          </span>{' '}
          <span className="ohmyui-command-palette__description">
            {item.description}
          </span>
        </span>{' '}
        <span className="ohmyui-command-palette__end">{end}</span>
      </div>
    );
  }

  /** The commands in their groups. */
  function renderList(): ReactNode {
    return (
      <div
        ref={list}
        className="ohmyui-command-palette__list"
        role="listbox"
        id={`${id}-list`}
        aria-label={texts.commands}
        aria-busy={loading || undefined}
      >
        {groups.map(({ label, options: commandsOfGroup }, at) => (
          <div
            key={at}
            className="ohmyui-command-palette__group"
            role={label ? 'group' : undefined}
            aria-labelledby={label ? `${id}-group-${at}` : undefined}
          >
            <div
              className="ohmyui-command-palette__group-label"
              id={`${id}-group-${at}`}
              hidden={!label}
            >
              {label}
            </div>
            {commandsOfGroup.map(renderOption)}
          </div>
        ))}
      </div>
    );
  }

  /** The row that says that the commands load, or that there are none. */
  function renderNotes(): ReactNode {
    let note: ReactNode = null;
    if (loading) {
      note = (
        <div className="ohmyui-command-palette__note">
          <LoaderCircle
            className="ohmyui-command-palette__spinner"
            aria-hidden="true"
          />
          {texts.loading}
        </div>
      );
    } else if (options.length === 0) {
      note = (
        <div className="ohmyui-command-palette__note">
          <SearchX aria-hidden="true" />
          {noCommandsText(query, texts)}
        </div>
      );
    }
    return <div className="ohmyui-command-palette__notes">{note}</div>;
  }

  /** Text of the live region. */
  function announcement(): string {
    if (announced === 'nothing' || announced === 'soon') return '';
    const results = loading
      ? texts.loading
      : commandCountText(options.length, query, texts);
    return announced === 'page' && page ? `${page.label}, ${results}` : results;
  }

  /** The keys at the bottom. */
  function renderHints(): ReactNode {
    return (
      <div
        className="ohmyui-command-palette__footer"
        aria-hidden="true"
        hidden={!showHints}
      >
        <span className="ohmyui-command-palette__hint">
          <OhmyuiKbd size="xs">↑</OhmyuiKbd>
          <OhmyuiKbd size="xs">↓</OhmyuiKbd> {texts.hintMove}
        </span>{' '}
        <span className="ohmyui-command-palette__hint">
          <OhmyuiKbd size="xs">{texts.enterKey}</OhmyuiKbd> {texts.hintChoose}
        </span>{' '}
        <span className="ohmyui-command-palette__hint">
          <OhmyuiKbd size="xs">Esc</OhmyuiKbd>{' '}
          {page ? texts.back : texts.hintClose}
        </span>
      </div>
    );
  }

  const classes = classNames({
    'ohmyui-command-palette': true,
    [`ohmyui-command-palette--${variant}`]: true,
    [`ohmyui-command-palette--${size}`]: true,
  });
  return createElement(
    'ohmyui-command-palette',
    {
      ref: root,
      onKeyDown: handleKeyDown,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onClick: handleClick,
    },
    trigger,
    <dialog
      ref={dialogRef}
      className={classes}
      id={id}
      aria-label={ariaLabel || texts.label}
      onCancel={(event) => {
        // The browser asks to close, as with the back gesture of a phone.
        event.preventDefault();
        goBack();
      }}
      onClose={(event) => {
        // The browser can close the dialog without asking.
        if (!event.currentTarget.open) setOpen(false);
      }}
    >
      {open ? (
        <>
          {renderSearch()}
          {renderList()}
          {renderNotes()}
          <div className="ohmyui-command-palette__hidden" role="status">
            {announcement()}
          </div>
          {renderHints()}
        </>
      ) : null}
    </dialog>,
  );
}
