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
import { FieldValueDirective } from '../field/field-value';
import { KbdComponent } from '../kbd/kbd';
import type { KbdSize } from '../kbd/kbd';
import {
  commandCountText,
  commandGroups,
  commandKeyAction,
  currentPages,
  followsHotkey,
  highlightedIndex,
  hotkeyAria,
  hotkeyKeys,
  isApplePlatform,
  lockPageScroll,
  moveHighlight,
  noCommandsText,
  parseHotkey,
  unlockPageScroll,
} from '@ohmyopensource/ohmyui-core-js';
import type {
  CommandFilter,
  CommandGroup,
  CommandHighlight,
  CommandMove,
  CommandOption,
  Hotkey,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';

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
export type CommandPaletteFilter = CommandFilter;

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
    '(keydown)': 'onKeydown($event)',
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
  /**
   * Emitted with the typed text, for commands filtered elsewhere, and with an
   * empty text when the palette empties the field: on another page and when it
   * closes.
   */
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

  private readonly list = signal<readonly CommandPaletteItem[]>([]);
  /** Commands whose pages the user opened, as they were then. */
  private readonly openedPages = signal<readonly CommandPaletteItem[]>([]);
  /** Command that the user highlighted, or null for the first one. */
  private readonly highlight = signal<CommandHighlight | null>(null);
  /** What the live region says. */
  private readonly announced = signal<'nothing' | 'results' | 'page'>(
    'nothing',
  );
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

  /** Commands whose pages are open, from the first one. */
  readonly pages = computed<CommandPaletteItem[]>(() =>
    currentPages(this.list(), this.openedPages()),
  );

  /** Groups of commands that the list shows. */
  readonly groups = computed<CommandGroup<CommandPaletteItem>[]>(() =>
    commandGroups({
      ...this.settings(),
      commands: this.list(),
      pages: this.pages(),
      query: this.query(),
      recent: this.recentKeys(),
      recentLabel: this.i18n.messages().commandPalette.recent,
    }),
  );

  /** Commands in the order of the list. */
  readonly options = computed<CommandOption<CommandPaletteItem>[]>(() =>
    this.groups().flatMap((group) => group.options),
  );

  /** Index of the highlighted command, or -1. */
  readonly activeIndex = computed(() =>
    highlightedIndex(this.options(), this.highlight()),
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
    return noCommandsText(this.query(), this.texts);
  }

  /** Text of the live region. */
  get announcement(): string {
    const announced = this.announced();
    if (announced === 'nothing') return '';
    const count = this.options().length;
    const results = this.loading
      ? this.texts.loading
      : commandCountText(count, this.query(), this.texts);
    const page = announced === 'page' ? this.page : null;
    return page ? `${page.label}, ${results}` : results;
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
    const index = this.activeIndex();
    return index < 0 ? null : this.optionId(index);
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
    if (changes['visible']) {
      if (this.visible) this.open();
      else if (this.isOpen()) this.closeAfterRender();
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
    this.isOpen.set(true);
    this.setVisible(true);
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
    this.showPages(this.pages().slice(0, -1));
  }

  /** Clears the typed text and moves the focus to the field. */
  clear(): void {
    this.search('');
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
      this.showPages([...option.path, option.item]);
      return;
    }
    if (this.closeOnSelect) this.close();
    this.selected.emit({ item: option.item, path: option.path });
  }

  /** Keeps the typed text and highlights the best command. */
  onInput(event: Event): void {
    this.search((event.target as HTMLInputElement).value);
    this.announceLater();
    this.scrollToActive();
  }

  /**
   * Handles the keys of the palette. Escape and Tab stop here, so that a Modal
   * around the palette does not handle them too.
   */
  onKeydown(event: KeyboardEvent): void {
    if (!this.isOpen()) return;
    if (event.key === 'Escape' || event.key === 'Tab') event.stopPropagation();
    const input = this.inputRef?.nativeElement;
    const field = input && event.target === input ? input : null;
    const action = commandKeyAction(event, field, this.pages().length > 0);
    if (!action) return;
    // Escape would also close the dialog: a page goes back instead.
    event.preventDefault();
    if (action === 'back') this.back();
    else if (action === 'choose') this.choose(this.activeIndex());
    else this.move(action);
  }

  /** Goes back when the browser asks to close, as the gesture of a phone. */
  onDialogCancel(event: Event): void {
    event.preventDefault();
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
    const option = this.options()[index];
    if (option && !option.item.disabled) this.highlight.set(option);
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
    this.openedPages.set([]);
    this.search('');
    this.clearAnnounceTimer();
    this.announced.set('nothing');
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
    if (!followsHotkey(event, this.shortcut.hotkey)) return;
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

  /**
   * Closes the palette for `visible`, after the change detection that set it:
   * the application can change its data on the events of the closing.
   */
  private closeAfterRender(): void {
    afterNextRender(
      () => {
        if (!this.visible) this.close();
      },
      { injector: this.injector },
    );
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

  /** Changes the typed text, tells it and highlights the best command. */
  private search(text: string): void {
    this.highlight.set(null);
    if (text === this.query()) return;
    this.query.set(text);
    this.searchChange.emit(text);
  }

  /** Shows a page, with an empty field, and says it. */
  private showPages(pages: readonly CommandPaletteItem[]): void {
    this.openedPages.set(pages);
    this.search('');
    this.clearAnnounceTimer();
    this.announced.set('page');
    this.focusInput();
  }

  /** Moves the highlight between the enabled commands. */
  private move(move: CommandMove): void {
    const options = this.options();
    const index = moveHighlight(options, this.activeIndex(), move);
    this.highlight.set(options[index] ?? null);
    this.scrollToActive();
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

  /** Says the number of commands once the user stops typing. */
  private announceLater(): void {
    this.clearAnnounceTimer();
    this.announced.set('nothing');
    this.announceTimer = setTimeout(() => {
      this.announceTimer = null;
      if (this.isOpen()) this.announced.set('results');
    }, ANNOUNCE_DELAY);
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
