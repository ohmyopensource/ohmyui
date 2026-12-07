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
 * @file command-palette.ts
 * @description CommandPaletteComponent (`ohmyui-command-palette`): a search
 * dialog opened with a keyboard shortcut (Ctrl+K, or Cmd+K on Apple
 * devices), with a field that filters the commands of the application,
 * grouped and with their shortcuts, the recent commands and pages of more
 * commands. The application gives the commands and runs the chosen one.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  NgZone,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
  LucideLoaderCircle,
  LucideSearch,
  LucideSearchX,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '../i18n/messages';
import { FieldValueDirective } from '../field/field-value';
import { KbdComponent } from '../kbd/kbd';
import type { KbdSize } from '../kbd/kbd';
import type { ListboxTextPart } from '../listbox/listbox';
import { lockPageScroll, unlockPageScroll } from '../overlay/page-scroll';
import {
  commandScore,
  findCommand,
  flattenCommands,
  highlightLabel,
} from './command-search';
import {
  hotkeyAria,
  hotkeyKeys,
  isApplePlatform,
  matchesHotkey,
  parseHotkey,
  type Hotkey,
} from './hotkey';

/** A command of the palette. */
export interface CommandPaletteItem {
  /** Key of the command, for `recent` and the events; the label by default. */
  id?: string;
  /** Text of the command. */
  label: string;
  /** Second line of the command, in a smaller and lighter text. */
  description?: string;
  /** Icon before the label. */
  icon?: LucideIconData | null;
  /** Name of the group of the command. */
  group?: string;
  /** More words that find the command, such as `dark` for "Change theme". */
  keywords?: string[];
  /**
   * Keyboard shortcut shown at the end, such as `Ctrl+Shift+P`. The palette
   * shows it and the application handles it.
   */
  shortcut?: string;
  /** Whether the command cannot be chosen. */
  disabled?: boolean;
  /** Commands of the page that the command opens. */
  children?: CommandPaletteItem[];
  /** Text of the empty field on the page of the command. */
  placeholder?: string;
}

/** A command chosen in the palette. */
export interface CommandPaletteSelection {
  /** The chosen command. */
  item: CommandPaletteItem;
  /** Commands with children that lead to it, from the first page. */
  path: CommandPaletteItem[];
}

/**
 * How the typed text filters the commands: the palette finds and orders
 * them, or the application gives them already filtered, for example from a
 * server, with `searchChange`.
 */
export type CommandPaletteFilter = 'contains' | 'none';

/** Color of the highlighted command and of the focus. */
export type CommandPaletteVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the palette: 480, 640 or 800 pixels wide at most. */
export type CommandPaletteSize = 'sm' | 'md' | 'lg';

/** A command as the list shows it. */
interface CommandOption {
  id: string;
  /** Index of the command in the list. */
  index: number;
  item: CommandPaletteItem;
  path: CommandPaletteItem[];
  /** Labels of the commands between the page and the command. */
  trail: string[];
  parts: ListboxTextPart[];
  keys: string[];
}

/** A group of commands as the list shows it. */
interface CommandGroup {
  label: string;
  id: string;
  options: CommandOption[];
}

/** Commands that Page Up and Page Down move by. */
const PAGE = 5;

/** Time in milliseconds after the last key before the count is said. */
const ANNOUNCE_DELAY = 500;

/** Size of the key caps for each size of the palette. */
const KBD_SIZES: Record<CommandPaletteSize, KbdSize> = {
  sm: 'xs',
  md: 'xs',
  lg: 'sm',
};

let nextCommandPaletteId = 0;

/**
 * Search dialog for the commands of an application: Ctrl+K, or Cmd+K on
 * Apple devices, opens it from anywhere in the page (`hotkey`), and a
 * button with `[ohmyuiCommandPaletteTrigger]` opens it too. The field
 * filters the commands as the user types, ignoring case and accents, and
 * orders them by how well they match; the commands stay in their groups
 * and show their icon, description and shortcut. Without text, the
 * `recent` commands come first. The arrows move through the commands,
 * Enter chooses one and Escape closes the palette. A command with
 * `children` opens a page of more commands, also found from the first page
 * by typing; Escape, Backspace in the empty field or the button of the
 * page go back. The palette emits the chosen command with `selected` and
 * closes; the application runs it. It is a native modal dialog, so the
 * rest of the page cannot be used while it is open, and the focus goes back
 * where it was when it closes.
 */
@Component({
  selector: 'ohmyui-command-palette',
  standalone: true,
  imports: [LucideDynamicIcon, KbdComponent, FieldValueDirective],
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(keydown)': 'onHostKeydown($event)',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(click)': 'onClick($event)',
  },
})
export class CommandPaletteComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly zone = inject(NgZone);

  /** Icon of the field. */
  readonly searchIcon: LucideIconData = LucideSearch.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the button that goes back to the previous page. */
  readonly backIcon: LucideIconData = LucideChevronLeft.icon;
  /** Icon of the commands that open a page. */
  readonly pageIcon: LucideIconData = LucideChevronRight.icon;
  /** Icon of the loading row. */
  readonly loaderIcon: LucideIconData = LucideLoaderCircle.icon;
  /** Icon of the row without results. */
  readonly emptyIcon: LucideIconData = LucideSearchX.icon;

  /** Commands of the first page. */
  @Input() commands: readonly CommandPaletteItem[] = [];
  /**
   * Keys of the recent commands, the most recent first, shown before the
   * others when the field is empty. The application keeps them.
   */
  @Input() recent: readonly string[] = [];
  /** Most recent commands shown. */
  @Input() recentLimit = 5;
  /** How the typed text filters the commands. */
  @Input() filter: CommandPaletteFilter = 'contains';
  /** Whether more commands are loading. */
  @Input() loading = false;
  /**
   * Shortcut that opens and closes the palette, such as `mod+k` (Cmd+K on
   * Apple devices, Ctrl+K elsewhere), `ctrl+shift+p` or `/`; null for none.
   */
  @Input() hotkey: string | null = 'mod+k';
  /** Whether the palette is open. */
  @Input() visible = false;
  /** Text of the empty field; "Type a command or search…" by default. */
  @Input() placeholder = '';
  /** Name of the dialog; "Command palette" by default. */
  @Input() ariaLabel = '';
  /** Whether choosing a command closes the palette. */
  @Input() closeOnSelect = true;
  /** Whether the keys to move, choose and close are shown at the bottom. */
  @Input() showHints = true;
  /** Color of the highlighted command and of the focus. */
  @Input() variant: CommandPaletteVariant = 'primary';
  /** Size of the palette. */
  @Input() size: CommandPaletteSize = 'md';

  /** Emitted with the command that the user chooses. */
  @Output() selected = new EventEmitter<CommandPaletteSelection>();
  /** Emitted with the typed text, for commands filtered elsewhere. */
  @Output() searchChange = new EventEmitter<string>();
  /** Emitted when the palette opens or closes. */
  @Output() visibleChange = new EventEmitter<boolean>();
  /** Emitted when the palette has opened. */
  @Output() opened = new EventEmitter<void>();
  /** Emitted when the palette has closed. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialog', { static: true })
  private dialogRef!: ElementRef<HTMLDialogElement>;
  @ViewChild('input')
  private inputRef?: ElementRef<HTMLInputElement>;
  @ViewChild('list')
  private listRef?: ElementRef<HTMLElement>;

  /** Whether the palette is open. */
  readonly isOpen = signal(false);
  /** Typed text. */
  readonly query = signal('');
  /** Commands whose pages are open, from the first one. */
  readonly pages = signal<CommandPaletteItem[]>([]);
  /** Index of the highlighted command, or -1. */
  readonly activeIndex = signal(-1);
  /** Text of the live region. */
  readonly announcement = signal('');

  private readonly list = signal<readonly CommandPaletteItem[]>([]);
  private readonly recentKeys = signal<readonly string[]>([]);
  private readonly settings = signal({
    filter: 'contains' as CommandPaletteFilter,
    recentLimit: 5,
  });
  private readonly baseId = `ohmyui-command-palette-${++nextCommandPaletteId}`;
  private previousFocus: HTMLElement | null = null;
  private scrollLocked = false;
  private pressedOutside = false;
  private announceTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly apple = isApplePlatform(this.document.defaultView);
  private shortcut: {
    hotkey: Hotkey | null;
    keys: string[];
    aria: string | null;
  } = this.readHotkey();

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => {
      this.clearAnnounceTimer();
      this.unlock();
    });
    // Listen to every key of the page outside Angular: only the shortcut
    // needs a change detection.
    afterNextRender(
      () => {
        const listener = (event: KeyboardEvent): void =>
          this.onDocumentKeydown(event);
        this.zone.runOutsideAngular(() =>
          this.document.addEventListener('keydown', listener),
        );
        destroyRef.onDestroy(() =>
          this.document.removeEventListener('keydown', listener),
        );
      },
      { injector: this.injector },
    );
  }

  /** Groups of commands that the list shows. */
  readonly groups = computed<CommandGroup[]>(() => {
    const pages = this.pages();
    const page = pages.at(-1);
    const items = page ? (page.children ?? []) : this.list();
    const query = this.query().trim();
    const { filter, recentLimit } = this.settings();
    const texts = this.i18n.messages().commandPalette;
    const rows: {
      option: Omit<CommandOption, 'id' | 'index'>;
      group: string;
      recent: boolean;
    }[] = [];
    const row = (
      item: CommandPaletteItem,
      path: CommandPaletteItem[],
      group: string,
      recent = false,
    ) => {
      const trail = path.slice(pages.length).map((entry) => entry.label);
      rows.push({
        option: {
          item,
          path,
          trail,
          parts:
            filter === 'none' && !query
              ? [{ text: item.label, match: false }]
              : highlightLabel(item.label, query),
          keys: shortcutKeys(item.shortcut),
        },
        group,
        recent,
      });
    };
    if (query && filter === 'contains') {
      const scored = flattenCommands(items, pages)
        .map((entry) => {
          const trail = entry.path
            .slice(pages.length)
            .map((parent) => parent.label);
          return { entry, score: commandScore(entry.item, trail, query) };
        })
        .filter((match) => match.score > 0)
        .sort((a, b) => b.score - a.score);
      for (const { entry } of scored) {
        const parent = entry.path
          .slice(pages.length)
          .find((step) => step.group);
        row(entry.item, entry.path, entry.item.group ?? parent?.group ?? '');
      }
    } else {
      if (!query && !page) {
        const seen = new Set<string>();
        for (const key of this.recentKeys()) {
          if (seen.size >= Math.max(recentLimit, 0)) break;
          const entry = findCommand(items, key);
          if (!entry || seen.has(key)) continue;
          seen.add(key);
          row(entry.item, entry.path, texts.recent, true);
        }
      }
      for (const item of items) row(item, pages, item.group ?? '');
    }
    // The recent commands form a group of their own, even when a group of
    // commands has the same name.
    const groups: {
      label: string;
      recent: boolean;
      options: Omit<CommandOption, 'id' | 'index'>[];
    }[] = [];
    for (const { option, group, recent } of rows) {
      let entry = groups.find(
        (candidate) => candidate.label === group && candidate.recent === recent,
      );
      if (!entry) {
        entry = { label: group, recent, options: [] };
        groups.push(entry);
      }
      entry.options.push(option);
    }
    // Number the commands in the order of the list, group after group.
    let index = 0;
    return groups.map(({ label, options }, g) => ({
      label,
      id: this.groupId(g),
      options: options.map((option) => {
        const at = index++;
        return { ...option, index: at, id: this.optionId(at) };
      }),
    }));
  });

  /** Commands in the order of the list. */
  readonly options = computed(() =>
    this.groups().flatMap((group) => group.options),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['commandPalette'] {
    return this.i18n.messages().commandPalette;
  }

  /** Page that the palette shows, or null for the first one. */
  get page(): CommandPaletteItem | null {
    return this.pages().at(-1) ?? null;
  }

  /** Name of the dialog. */
  get dialogLabel(): string {
    return this.ariaLabel || this.texts.label;
  }

  /** Name of the field. */
  get inputLabel(): string {
    const page = this.page;
    return page
      ? interpolate(this.texts.searchIn, { page: page.label })
      : this.texts.search;
  }

  /** Text of the empty field. */
  get placeholderText(): string {
    return this.page?.placeholder || this.placeholder || this.texts.placeholder;
  }

  /** Text of the row without commands. */
  get emptyText(): string {
    const query = this.query().trim();
    return query
      ? interpolate(this.texts.noResults, { query })
      : this.texts.empty;
  }

  /** Id of the dialog. */
  get dialogId(): string {
    return `${this.baseId}-dialog`;
  }

  /** Id of the list. */
  get listboxId(): string {
    return `${this.baseId}-list`;
  }

  /** Id of the highlighted command, or null. */
  get activeId(): string | null {
    return this.options()[this.activeIndex()]?.id ?? null;
  }

  /** Keys of the shortcut that opens the palette, such as `['Ctrl', 'K']`. */
  get hotkeyKeys(): string[] {
    return this.shortcut.keys;
  }

  /** Value of `aria-keyshortcuts` for the shortcut, or null. */
  get keyShortcuts(): string | null {
    return this.shortcut.aria;
  }

  /** Size of the key caps of the shortcuts. */
  get kbdSize(): KbdSize {
    return KBD_SIZES[this.size] ?? 'xs';
  }

  /** Classes of the dialog. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-command-palette--${this.variant}`]: true,
      [`ohmyui-command-palette--${this.size}`]: true,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['commands']) this.list.set(this.commands ?? []);
    if (changes['recent']) this.recentKeys.set(this.recent ?? []);
    if (changes['filter'] || changes['recentLimit']) {
      this.settings.set({
        filter: this.filter,
        recentLimit: this.recentLimit,
      });
    }
    if (changes['hotkey']) this.shortcut = this.readHotkey();
    if (changes['commands'] || changes['filter']) this.keepActive();
    if (changes['visible']) {
      if (this.visible) this.open();
      else this.close();
    }
  }

  /** Id of a command in the list. */
  optionId(index: number): string {
    return `${this.baseId}-option-${index}`;
  }

  /** Id of the label of a group. */
  groupId(index: number): string {
    return `${this.baseId}-group-${index}`;
  }

  /** Opens the palette on the first page, with an empty field. */
  open(): void {
    if (this.isOpen()) return;
    const focused = this.document.activeElement;
    this.previousFocus = focused instanceof HTMLElement ? focused : null;
    this.query.set('');
    this.pages.set([]);
    this.announcement.set('');
    this.isOpen.set(true);
    this.setVisible(true);
    this.activeIndex.set(this.firstEnabled());
    this.cdr.markForCheck();
    afterNextRender(() => this.enter(), { injector: this.injector });
  }

  /** Closes the palette and gives the focus back. */
  close(): void {
    if (!this.isOpen()) return;
    const dialog = this.dialogRef.nativeElement;
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    this.onDialogClose();
  }

  /** Opens the palette when it is closed and closes it when it is open. */
  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  /** Goes back to the previous page, or closes the first one. */
  back(): void {
    if (!this.pages().length) {
      this.close();
      return;
    }
    this.pages.update((pages) => pages.slice(0, -1));
    this.query.set('');
    this.activeIndex.set(this.firstEnabled());
    this.announcePage();
    this.focusInput();
  }

  /** Clears the typed text and moves the focus to the field. */
  clear(): void {
    this.query.set('');
    this.searchChange.emit('');
    this.activeIndex.set(this.firstEnabled());
    this.announceLater();
    this.focusInput();
  }

  /**
   * Chooses a command: opens its page when it has children, otherwise
   * emits it and closes the palette.
   *
   * @param index Index of the command in the list.
   */
  choose(index: number): void {
    const option = this.options()[index];
    if (!option || option.item.disabled) return;
    if (option.item.children) {
      this.pages.set([...option.path, option.item]);
      this.query.set('');
      this.activeIndex.set(this.firstEnabled());
      this.announcePage();
      this.focusInput();
      return;
    }
    if (this.closeOnSelect) this.close();
    this.selected.emit({ item: option.item, path: option.path });
  }

  /** Keeps the typed text and highlights the best command. */
  onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.query.set(text);
    this.searchChange.emit(text);
    this.activeIndex.set(this.firstEnabled());
    this.announceLater();
    this.scrollToActive();
  }

  /** Keys of the field: move, choose and go back. */
  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.move(1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        this.move(-1);
        return;
      case 'PageDown':
        event.preventDefault();
        this.move(PAGE, false);
        return;
      case 'PageUp':
        event.preventDefault();
        this.move(-PAGE, false);
        return;
      case 'Enter':
        if (event.isComposing) return;
        event.preventDefault();
        this.choose(this.activeIndex());
        return;
      case 'Backspace': {
        const input = event.target as HTMLInputElement;
        if (input.value || !this.pages().length) return;
        event.preventDefault();
        this.back();
        return;
      }
    }
  }

  /** Escape goes back a page or closes the palette. */
  onHostKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.isOpen() || event.isComposing) return;
    // Stop the dialog from closing by itself: a page goes back instead.
    event.preventDefault();
    event.stopPropagation();
    this.back();
  }

  /** Remembers a press that starts outside the palette. */
  onPointerDown(event: PointerEvent): void {
    this.pressedOutside = this.isOutside(event);
  }

  /** Highlights the command under the mouse. */
  onPointerMove(event: PointerEvent): void {
    const index = this.optionIndex(event.target);
    if (index < 0 || index === this.activeIndex()) return;
    if (this.options()[index]?.item.disabled) return;
    this.activeIndex.set(index);
  }

  /**
   * Chooses the clicked command, or closes the palette on a click outside
   * it. The click, not the press, closes it: the press moves the focus, and
   * the focus has to go back where it was after that.
   */
  onClick(event: MouseEvent): void {
    const outside = this.pressedOutside && this.isOutside(event);
    this.pressedOutside = false;
    if (outside) {
      this.close();
      return;
    }
    const index = this.optionIndex(event.target);
    if (index < 0) return;
    this.choose(index);
    if (this.isOpen()) this.focusInput();
  }

  /** Ends the closing, also when the dialog closes by itself. */
  onDialogClose(): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.pages.set([]);
    this.query.set('');
    this.activeIndex.set(-1);
    this.clearAnnounceTimer();
    this.announcement.set('');
    this.unlock();
    this.setVisible(false);
    this.closed.emit();
    this.cdr.markForCheck();
    const target = this.previousFocus;
    this.previousFocus = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }

  /** Opens and closes the palette with the shortcut, from the whole page. */
  private onDocumentKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.repeat) return;
    const hotkey = this.shortcut.hotkey;
    if (!hotkey || !matchesHotkey(event, hotkey)) return;
    event.preventDefault();
    this.zone.run(() => this.toggle());
  }

  /** Shortcut of `hotkey`, with its keys and its `aria-keyshortcuts`. */
  private readHotkey(): {
    hotkey: Hotkey | null;
    keys: string[];
    aria: string | null;
  } {
    const hotkey = parseHotkey(this.hotkey, this.apple);
    return {
      hotkey,
      keys: hotkey ? hotkeyKeys(hotkey, this.apple) : [],
      aria: hotkey ? hotkeyAria(hotkey) : null,
    };
  }

  /** Shows the dialog once its content is there. */
  private enter(): void {
    if (!this.isOpen()) return;
    const dialog = this.dialogRef.nativeElement;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    if (!this.scrollLocked) {
      this.scrollLocked = true;
      lockPageScroll(this.document);
    }
    this.focusInput();
    this.opened.emit();
  }

  /**
   * Moves the highlight between the enabled commands.
   *
   * @param step Commands to move by, negative upwards.
   * @param wrap Whether the arrows go from the last command to the first.
   */
  private move(step: number, wrap = true): void {
    const options = this.options();
    const enabled = options
      .map((option, index) => (option.item.disabled ? -1 : index))
      .filter((index) => index >= 0);
    if (!enabled.length) return;
    const at = enabled.indexOf(this.activeIndex());
    let next: number;
    if (at < 0) next = step > 0 ? 0 : enabled.length - 1;
    else if (wrap) next = (at + step + enabled.length) % enabled.length;
    else next = Math.min(Math.max(at + step, 0), enabled.length - 1);
    this.activeIndex.set(enabled[next]);
    this.scrollToActive();
  }

  /** Index of the first enabled command, or -1. */
  private firstEnabled(): number {
    return this.options().findIndex((option) => !option.item.disabled);
  }

  /** Keeps the highlighted command when the commands change. */
  private keepActive(): void {
    if (!this.isOpen()) return;
    const options = this.options();
    const current = options[this.activeIndex()];
    if (current && !current.item.disabled) return;
    this.activeIndex.set(this.firstEnabled());
  }

  /** Whether a pointer event is on the backdrop, outside the palette. */
  private isOutside(event: MouseEvent): boolean {
    const dialog = this.dialogRef.nativeElement;
    if (!this.isOpen() || event.target !== dialog) return false;
    const box = dialog.getBoundingClientRect();
    return (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    );
  }

  /** Index of the command of an element of the list, or -1. */
  private optionIndex(target: EventTarget | null): number {
    if (!(target instanceof Element) || !this.isOpen()) return -1;
    const option = target.closest<HTMLElement>(
      '.ohmyui-command-palette__option',
    );
    if (!option || !this.dialogRef.nativeElement.contains(option)) return -1;
    return Number(option.dataset['index'] ?? -1);
  }

  /** Scrolls the list to the highlighted command. */
  private scrollToActive(): void {
    this.cdr.detectChanges();
    const id = this.activeId;
    const list = this.listRef?.nativeElement;
    if (!id || !list) return;
    const option = list.querySelector<HTMLElement>(`[id="${id}"]`);
    option?.scrollIntoView?.({ block: 'nearest' });
  }

  /** Moves the focus to the field. */
  private focusInput(): void {
    this.cdr.detectChanges();
    this.inputRef?.nativeElement.focus({ preventScroll: true });
  }

  /** Text that says how many commands the list shows. */
  private resultsText(): string {
    const count = this.options().length;
    if (!count) return this.emptyText;
    return count === 1
      ? this.texts.resultsOne
      : interpolate(this.texts.results, { count });
  }

  /** Says the number of commands once the user stops typing. */
  private announceLater(): void {
    this.clearAnnounceTimer();
    this.announceTimer = setTimeout(() => {
      this.announceTimer = null;
      if (!this.isOpen()) return;
      this.announcement.set(this.resultsText());
      this.cdr.markForCheck();
    }, ANNOUNCE_DELAY);
  }

  /** Says the page that opened and how many commands it has. */
  private announcePage(): void {
    this.clearAnnounceTimer();
    const page = this.page;
    const results = this.resultsText();
    this.announcement.set(page ? `${page.label}, ${results}` : results);
  }

  /** Stops the count that waits to be said. */
  private clearAnnounceTimer(): void {
    if (this.announceTimer === null) return;
    clearTimeout(this.announceTimer);
    this.announceTimer = null;
  }

  /** Gives back the scroll of the page. */
  private unlock(): void {
    if (!this.scrollLocked) return;
    this.scrollLocked = false;
    unlockPageScroll(this.document);
  }

  /** Keeps `visible` and emits it when it changes. */
  private setVisible(visible: boolean): void {
    if (this.visible === visible) return;
    this.visible = visible;
    this.visibleChange.emit(visible);
  }
}

/**
 * Keys of a shortcut text such as `Ctrl+Shift+P`; a final `+` is the plus
 * key.
 */
function shortcutKeys(shortcut: string | undefined): string[] {
  if (!shortcut) return [];
  return shortcut
    .split(/\+(?!$)/)
    .map((key) => key.trim())
    .filter(Boolean);
}
