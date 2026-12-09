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
 * @file avatar-profile-panel.ts
 * @description AvatarProfilePanelComponent (`ohmyui-avatar-profile-panel`):
 * the avatar of the current account, which opens a panel with that account,
 * the other accounts to switch to and the account actions. The panel opens on
 * any side of the avatar, moves to the opposite side when it does not fit,
 * and orders and aligns its content toward the avatar.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideLogOut,
  LucidePlus,
  LucideSettings,
} from '@lucide/angular';
import { AvatarComponent } from './avatar';
import type { AvatarDotStatus, AvatarVariant } from './avatar';
import { BadgeComponent } from '../badge/badge';
import type { BadgeVariant } from '../badge/badge';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Side of the avatar where the panel opens. */
export type ProfilePanelSide = 'bottom' | 'top' | 'right' | 'left';
/** Alignment of the panel along the side of the avatar. */
export type ProfilePanelAlign = 'start' | 'center' | 'end';
/** Alignment of the content of the panel; `auto` follows the placement. */
export type ProfilePanelContentAlign = 'auto' | 'start' | 'center' | 'end';
/** How the panel appears. */
export type ProfilePanelAnimation = 'ios' | 'gmail' | 'fade' | 'scale';

/** An account shown by the panel. */
export interface ProfileAccount {
  /** Unique identifier. */
  id: string;
  /** Name of the person or entity. */
  name: string;
  /** Second line, usually the email address. */
  email?: string;
  /** Third line, for example a role or a team. */
  description?: string;
  /** Short context, for example the organization. */
  caption?: string;
  /** URL of the picture. Without it the avatar shows the initials. */
  avatarSrc?: string;
  /** Color of the avatar and of its ring. `primary` when not set. */
  variant?: AvatarVariant;
  /** Presence dot of the avatar. */
  presence?: AvatarDotStatus;
  /** Short label next to the account, for example a plan or a role. */
  badge?: string;
  /** Color of the badge. `neutral` when not set. */
  badgeVariant?: BadgeVariant;
  /** Whether this is the account in use. The first one when none is. */
  current?: boolean;
}

/** An action of the panel, in addition to the predefined ones. */
export interface ProfilePanelAction {
  /** Identifier, returned by `actionClicked`. */
  id: string;
  /** Text of the action. */
  label: string;
  /** Icon before the text. */
  icon?: LucideIconData;
  /** Whether the action is destructive, shown in the error color. */
  danger?: boolean;
  /** Whether the action cannot be used. */
  disabled?: boolean;
}

/** Section of the panel. */
type ProfilePanelSection = 'current' | 'accounts' | 'actions';

/** A row of the actions section. */
interface ActionRow {
  key: string;
  label: string;
  icon: LucideIconData | null;
  danger: boolean;
  disabled: boolean;
  run: () => void;
}

const OPPOSITE: Record<ProfilePanelSide, ProfilePanelSide> = {
  bottom: 'top',
  top: 'bottom',
  right: 'left',
  left: 'right',
};

/** Distance between the avatar and the panel, as in the stylesheet. */
const PANEL_OFFSET = 8;

let nextPanelId = 0;

/**
 * Avatar of the current account that opens a panel with the account, the
 * other accounts and the actions (custom actions, add account, settings and
 * sign out). The panel opens on the `side` of the avatar, aligned with
 * `align`, and moves to the opposite side or alignment when it does not fit
 * in the viewport. Its content follows the direction: the current account is
 * always next to the avatar, and the rows align toward it. It closes with
 * Escape, a click outside or when the focus leaves it; the arrow keys move
 * between its rows. Elements with `overflow: hidden` around it cut the panel.
 */
@Component({
  selector: 'ohmyui-avatar-profile-panel',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon, AvatarComponent, BadgeComponent],
  templateUrl: './avatar-profile-panel.html',
  styleUrl: './avatar-profile-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class AvatarProfilePanelComponent implements OnChanges {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly i18n = inject(OhmyuiI18n);

  /** Id of the panel, referenced by the avatar button. */
  readonly panelId = `ohmyui-profile-panel-${++nextPanelId}`;

  /** Accounts. The current one opens the panel; the others are listed. */
  @Input() accounts: ProfileAccount[] = [];
  /** Actions listed before the predefined ones. */
  @Input() actions: ProfilePanelAction[] = [];
  /** Whether the panel is open. Works with two-way binding. */
  @Input() visible = false;
  /** Side of the avatar where the panel opens. */
  @Input() side: ProfilePanelSide = 'bottom';
  /** Alignment of the panel along that side. */
  @Input() align: ProfilePanelAlign = 'start';
  /** Whether the panel moves to the opposite side when it does not fit. */
  @Input() flip = true;
  /** Alignment of the content. `auto` aligns it toward the avatar. */
  @Input() contentAlign: ProfilePanelContentAlign = 'auto';
  /** How the panel appears. */
  @Input() animation: ProfilePanelAnimation = 'ios';
  /** Width of the panel: pixels or a CSS length. */
  @Input() panelWidth: number | string = 300;
  /** Whether the current account in the panel is a button. */
  @Input() currentAccountClickable = true;
  /** Whether the panel shows the add account action. */
  @Input() showAddAccount = false;
  /** Whether the panel shows the settings action. */
  @Input() showSettings = true;
  /** Whether the panel shows the sign out action. */
  @Input() showLogout = true;

  /** Emits the new open state, for two-way binding of `visible`. */
  @Output() visibleChange = new EventEmitter<boolean>();
  /** Emits when the panel opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emits when the panel closes. */
  @Output() closed = new EventEmitter<void>();
  /** Emits the account chosen among the other accounts. */
  @Output() accountSelected = new EventEmitter<ProfileAccount>();
  /** Emits when the current account in the panel is pressed. */
  @Output() currentAccountClicked = new EventEmitter<ProfileAccount>();
  /** Emits the custom action that is pressed. */
  @Output() actionClicked = new EventEmitter<ProfilePanelAction>();
  /** Emits when the add account action is pressed. */
  @Output() addAccountClicked = new EventEmitter<void>();
  /** Emits when the settings action is pressed. */
  @Output() settingsClicked = new EventEmitter<void>();
  /** Emits when the sign out action is pressed. */
  @Output() logoutClicked = new EventEmitter<void>();

  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @ViewChild('currentSection', { static: true })
  private currentSection!: TemplateRef<unknown>;
  @ViewChild('accountsSection', { static: true })
  private accountsSection!: TemplateRef<unknown>;
  @ViewChild('actionsSection', { static: true })
  private actionsSection!: TemplateRef<unknown>;

  /** Icon of the add account action. */
  readonly addIcon: LucideIconData = LucidePlus.icon;
  /** Icon of the settings action. */
  readonly settingsIcon: LucideIconData = LucideSettings.icon;
  /** Icon of the sign out action. */
  readonly logoutIcon: LucideIconData = LucideLogOut.icon;

  /** Side where the panel is placed, after the collision check. */
  placedSide: ProfilePanelSide = 'bottom';
  /** Alignment of the panel, after the collision check. */
  placedAlign: ProfilePanelAlign = 'start';

  private active = false;

  /** The account in use. */
  get currentAccount(): ProfileAccount | null {
    return this.accounts.find((a) => a.current) ?? this.accounts[0] ?? null;
  }

  /** The other accounts, from the nearest to the avatar to the farthest. */
  get otherAccounts(): ProfileAccount[] {
    const current = this.currentAccount;
    const others = this.accounts.filter((account) => account !== current);
    return this.reversed ? others.reverse() : others;
  }

  /** Rows of the actions section, from the nearest to the farthest. */
  get actionRows(): ActionRow[] {
    const texts = this.i18n.messages().profilePanel;
    const rows: ActionRow[] = this.actions.map((action) => ({
      key: `custom-${action.id}`,
      label: action.label,
      icon: action.icon ?? null,
      danger: !!action.danger,
      disabled: !!action.disabled,
      run: () => this.actionClicked.emit(action),
    }));
    if (this.showAddAccount) {
      rows.unshift({
        key: 'add',
        label: texts.addAccount,
        icon: this.addIcon,
        danger: false,
        disabled: false,
        run: () => this.addAccountClicked.emit(),
      });
    }
    if (this.showSettings) {
      rows.push({
        key: 'settings',
        label: texts.settings,
        icon: this.settingsIcon,
        danger: false,
        disabled: false,
        run: () => this.settingsClicked.emit(),
      });
    }
    if (this.showLogout) {
      rows.push({
        key: 'logout',
        label: texts.logout,
        icon: this.logoutIcon,
        danger: true,
        disabled: false,
        run: () => this.logoutClicked.emit(),
      });
    }
    return this.reversed ? rows.reverse() : rows;
  }

  /** Sections of the panel, from top to bottom. */
  get sections(): ProfilePanelSection[] {
    const sections: ProfilePanelSection[] = ['current', 'accounts', 'actions'];
    return this.reversed ? sections.reverse() : sections;
  }

  /**
   * Template of a section.
   *
   * @param section The section.
   * @returns Its template.
   */
  sectionTemplate(section: ProfilePanelSection): TemplateRef<unknown> {
    if (section === 'current') return this.currentSection;
    if (section === 'accounts') return this.accountsSection;
    return this.actionsSection;
  }

  /**
   * Whether the panel grows upward from the avatar, so its content starts
   * from the bottom.
   */
  get reversed(): boolean {
    if (this.placedSide === 'top') return true;
    if (this.placedSide === 'bottom') return false;
    return this.placedAlign === 'end';
  }

  /** Alignment of the content, toward the avatar unless set. */
  get resolvedContentAlign(): Exclude<ProfilePanelContentAlign, 'auto'> {
    if (this.contentAlign !== 'auto') return this.contentAlign;
    if (this.placedSide === 'right') return 'start';
    if (this.placedSide === 'left') return 'end';
    return this.placedAlign;
  }

  /** Classes of the panel. */
  get panelClasses(): Record<string, boolean> {
    const vertical = this.placedSide === 'top' || this.placedSide === 'bottom';
    return {
      [`ohmyui-profile-panel__panel--${this.placedSide}`]: true,
      [`ohmyui-profile-panel__panel--${vertical ? 'vertical' : 'horizontal'}`]: true,
      [`ohmyui-profile-panel__panel--align-${this.placedAlign}`]: true,
      [`ohmyui-profile-panel__panel--content-${this.resolvedContentAlign}`]: true,
      [`ohmyui-profile-panel__panel--${this.animation}`]: true,
      'ohmyui-profile-panel__panel--open': this.visible,
    };
  }

  /** Width of the panel as a CSS value. */
  get panelWidthValue(): string {
    const width = this.panelWidth;
    return typeof width === 'number' ? `${width}px` : width;
  }

  /** Accessible name of the avatar button. */
  get triggerLabel(): string {
    const texts = this.i18n.messages().profilePanel;
    const account = this.currentAccount;
    if (!account) return texts.label;
    return interpolate(texts.trigger, { name: account.name });
  }

  /** Accessible name of the panel. */
  get panelLabel(): string {
    return this.i18n.messages().profilePanel.label;
  }

  /** Texts of the panel in the current language. */
  get texts(): OhmyuiMessages['profilePanel'] {
    return this.i18n.messages().profilePanel;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']) {
      if (this.visible) this.open();
      else this.close();
    }
    if (!this.active && (changes['side'] || changes['align'])) {
      this.placedSide = this.side;
      this.placedAlign = this.align;
    }
  }

  /** Opens the panel and moves the focus into it. */
  open(): void {
    if (this.active) return;
    this.active = true;
    this.place();
    this.setVisible(true);
    this.cdr.markForCheck();
    afterNextRender(
      () => {
        if (!this.active) return;
        this.place();
        this.cdr.markForCheck();
        this.panel?.nativeElement.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
    this.opened.emit();
  }

  /**
   * Closes the panel.
   *
   * @param restoreFocus Whether the focus goes back to the avatar.
   */
  close(restoreFocus = false): void {
    if (!this.active) return;
    this.active = false;
    this.setVisible(false);
    this.cdr.markForCheck();
    if (restoreFocus) this.trigger?.nativeElement.focus();
    this.closed.emit();
  }

  /** Opens the panel when it is closed and closes it when it is open. */
  toggle(): void {
    if (this.active) this.close();
    else this.open();
  }

  /** Opens the panel with the arrow keys and closes it with Escape. */
  onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.active) {
      event.stopPropagation();
      this.close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.active) this.open();
      const last = event.key === 'ArrowUp';
      afterNextRender(() => this.focusRow(last ? -1 : 0), {
        injector: this.injector,
      });
    }
  }

  /** Moves between the rows with the arrow keys, Home and End. */
  onPanelKeydown(event: KeyboardEvent): void {
    const rows = this.rows();
    const index = rows.indexOf(this.document.activeElement as HTMLElement);
    switch (event.key) {
      case 'Escape':
        event.stopPropagation();
        this.close(true);
        return;
      case 'ArrowDown':
        this.focusRow(index < 0 ? 0 : (index + 1) % rows.length);
        break;
      case 'ArrowUp':
        this.focusRow(index <= 0 ? -1 : index - 1);
        break;
      case 'Home':
        this.focusRow(0);
        break;
      case 'End':
        this.focusRow(-1);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Closes the panel when the focus leaves the component. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    if (next === null) return;
    this.close();
  }

  /** Closes the panel on a click outside of the component. */
  onDocumentClick(event: MouseEvent): void {
    if (!this.active) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.close();
  }

  /** Emits the current account and closes the panel. */
  onCurrentAccount(account: ProfileAccount): void {
    this.currentAccountClicked.emit(account);
    this.close(true);
  }

  /** Emits the chosen account and closes the panel. */
  onAccount(account: ProfileAccount): void {
    this.accountSelected.emit(account);
    this.close(true);
  }

  /** Runs an action and closes the panel. */
  onAction(row: ActionRow): void {
    row.run();
    this.close(true);
  }

  /**
   * Places the panel on the requested side and alignment, or on the opposite
   * ones when the panel does not fit in the viewport and they leave more room.
   */
  private place(): void {
    this.placedSide = this.side;
    this.placedAlign = this.align;
    const view = this.document.defaultView;
    const panel = this.panel?.nativeElement;
    if (!this.flip || !view || !panel) return;
    const anchor = this.host.nativeElement.getBoundingClientRect();
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const room: Record<ProfilePanelSide, number> = {
      bottom: view.innerHeight - anchor.bottom - PANEL_OFFSET,
      top: anchor.top - PANEL_OFFSET,
      right: view.innerWidth - anchor.right - PANEL_OFFSET,
      left: anchor.left - PANEL_OFFSET,
    };
    const vertical = this.side === 'top' || this.side === 'bottom';
    const need = vertical ? height : width;
    const opposite = OPPOSITE[this.side];
    if (room[this.side] < need && room[opposite] > room[this.side]) {
      this.placedSide = opposite;
    }
    const start = vertical ? anchor.left : anchor.top;
    const end = vertical ? anchor.right : anchor.bottom;
    const size = vertical ? width : height;
    const limit = vertical ? view.innerWidth : view.innerHeight;
    const fits: Record<ProfilePanelAlign, boolean> = {
      start: start + size <= limit,
      end: end - size >= 0,
      center:
        (start + end) / 2 - size / 2 >= 0 &&
        (start + end) / 2 + size / 2 <= limit,
    };
    if (!fits[this.align]) {
      const other = (['start', 'end', 'center'] as const).find((a) => fits[a]);
      if (other) this.placedAlign = other;
    }
  }

  private setVisible(value: boolean): void {
    if (this.visible === value) return;
    this.visible = value;
    this.visibleChange.emit(value);
  }

  private rows(): HTMLElement[] {
    const panel = this.panel?.nativeElement;
    if (!panel) return [];
    return Array.from(
      panel.querySelectorAll<HTMLElement>(
        '.ohmyui-profile-panel__row:not([disabled])',
      ),
    ).filter((row) => row.tagName === 'BUTTON');
  }

  /** Focuses a row by index; negative indexes count from the end. */
  private focusRow(index: number): void {
    const rows = this.rows();
    if (rows.length === 0) return;
    const target = index < 0 ? rows[rows.length + index] : rows[index];
    target?.focus();
  }
}
