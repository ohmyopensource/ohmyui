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
 * @file avatar-profile-panel.tsx
 * @description AvatarProfilePanel (`ohmyui-avatar-profile-panel`): the avatar
 * of the current account, which opens a panel with that account, the other
 * accounts to switch to and the account actions. The panel opens on any side
 * of the avatar, moves to the opposite side when it does not fit, and orders
 * and aligns its content toward the avatar. It renders the same HTML as
 * AvatarProfilePanelComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { LogOut, Plus, Settings } from 'lucide-react';
import {
  fitOverlay,
  interpolate,
  type OverlayFit,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiBadge, type OhmyuiBadgeVariant } from '../badge/badge.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import {
  OhmyuiAvatar,
  type OhmyuiAvatarDotStatus,
  type OhmyuiAvatarVariant,
} from './avatar.js';

/** Side of the avatar where the panel opens. */
export type OhmyuiProfilePanelSide = 'bottom' | 'top' | 'right' | 'left';
/** Alignment of the panel along the side of the avatar. */
export type OhmyuiProfilePanelAlign = 'start' | 'center' | 'end';
/** Alignment of the content of the panel; `auto` follows the placement. */
export type OhmyuiProfilePanelContentAlign =
  'auto' | 'start' | 'center' | 'end';
/** How the panel appears. */
export type OhmyuiProfilePanelAnimation = 'ios' | 'gmail' | 'fade' | 'scale';

/** An account shown by the panel. */
export interface OhmyuiProfileAccount {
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
  variant?: OhmyuiAvatarVariant;
  /** Presence dot of the avatar. */
  presence?: OhmyuiAvatarDotStatus;
  /** Short label next to the account, for example a plan or a role. */
  badge?: string;
  /** Color of the badge. `neutral` when not set. */
  badgeVariant?: OhmyuiBadgeVariant;
  /** Whether this is the account in use. The first one when none is. */
  current?: boolean;
}

/** An action of the panel, in addition to the predefined ones. */
export interface OhmyuiProfilePanelAction {
  /** Identifier, unique among the actions. */
  id: string;
  /** Text of the action. */
  label: string;
  /** Icon before the text: a lucide-react icon, such as `<CreditCard />`. */
  icon?: ReactNode;
  /** Whether the action is destructive, shown in the error color. */
  danger?: boolean;
  /** Whether the action cannot be used. */
  disabled?: boolean;
}

/** Props of AvatarProfilePanel. */
export interface OhmyuiAvatarProfilePanelProps {
  /** Accounts. The current one opens the panel; the others are listed. */
  accounts?: OhmyuiProfileAccount[];
  /** Actions listed before the predefined ones. */
  actions?: OhmyuiProfilePanelAction[];
  /**
   * Whether the panel is open, set by the application together with
   * `onVisibleChange`. Leave it out to let the panel open and close itself.
   */
  visible?: boolean;
  /** Whether the panel starts open when `visible` is left out. */
  defaultVisible?: boolean;
  /** Side of the avatar where the panel opens. */
  side?: OhmyuiProfilePanelSide;
  /** Alignment of the panel along that side. */
  align?: OhmyuiProfilePanelAlign;
  /** Whether the panel moves to the opposite side when it does not fit. */
  flip?: boolean;
  /** Alignment of the content. `auto` aligns it toward the avatar. */
  contentAlign?: OhmyuiProfilePanelContentAlign;
  /** How the panel appears. */
  animation?: OhmyuiProfilePanelAnimation;
  /** Width of the panel: pixels or a CSS length. */
  panelWidth?: number | string;
  /** Whether the current account in the panel is a button. */
  currentAccountClickable?: boolean;
  /** Whether the panel shows the add account action. */
  showAddAccount?: boolean;
  /** Whether the panel shows the settings action. */
  showSettings?: boolean;
  /** Whether the panel shows the sign out action. */
  showLogout?: boolean;
  /** Called with the new open state when the user opens or closes the panel. */
  onVisibleChange?: (visible: boolean) => void;
  /** Called when the panel opens. */
  onOpened?: () => void;
  /** Called when the panel closes. */
  onClosed?: () => void;
  /** Called with the account chosen among the other accounts. */
  onAccountSelected?: (account: OhmyuiProfileAccount) => void;
  /** Called when the current account in the panel is pressed. */
  onCurrentAccountClicked?: (account: OhmyuiProfileAccount) => void;
  /** Called with the custom action that is pressed. */
  onActionClicked?: (action: OhmyuiProfilePanelAction) => void;
  /** Called when the add account action is pressed. */
  onAddAccountClicked?: () => void;
  /** Called when the settings action is pressed. */
  onSettingsClicked?: () => void;
  /** Called when the sign out action is pressed. */
  onLogoutClicked?: () => void;
  /** Button of the avatar. */
  ref?: Ref<HTMLButtonElement>;
}

/** A row of the actions section. */
interface ActionRow {
  key: string;
  label: string;
  icon: ReactNode;
  danger: boolean;
  disabled: boolean;
  run: () => void;
}

/** Distance between the avatar and the panel, as in the stylesheet. */
const PANEL_OFFSET = 8;

/** Rows of the panel that take the focus, from top to bottom. */
function focusableRows(panel: HTMLElement | null): HTMLElement[] {
  if (!panel) return [];
  return Array.from(
    panel.querySelectorAll<HTMLElement>(
      'button.ohmyui-profile-panel__row:not([disabled])',
    ),
  );
}

/** Avatar, texts and badge of an account. */
function AccountContent({
  account,
  hint,
  size,
}: {
  account: OhmyuiProfileAccount;
  /** Text for screen readers before the name. */
  hint: string;
  /** Size of the avatar and of its ring. */
  size: 'sm' | 'lg';
}) {
  return (
    <>
      <span className="ohmyui-profile-panel__hidden">{hint}</span>
      <span className="ohmyui-profile-panel__avatar" aria-hidden="true">
        <OhmyuiAvatar
          size={size}
          ringSize={size}
          src={account.avatarSrc}
          name={account.name}
          variant={account.variant}
          showRing
          dotStatus={account.presence}
        />
      </span>
      <span className="ohmyui-profile-panel__info">
        <span className="ohmyui-profile-panel__name">{account.name}</span>
        {account.email ? (
          <span className="ohmyui-profile-panel__email">{account.email}</span>
        ) : null}
        {account.description ? (
          <span className="ohmyui-profile-panel__description">
            {account.description}
          </span>
        ) : null}
        {account.caption ? (
          <span className="ohmyui-profile-panel__caption">
            {account.caption}
          </span>
        ) : null}
      </span>
      {account.badge ? (
        <span className="ohmyui-profile-panel__badge">
          <OhmyuiBadge
            size="xs"
            label={account.badge}
            variant={account.badgeVariant ?? 'neutral'}
          />
        </span>
      ) : null}
    </>
  );
}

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
export function OhmyuiAvatarProfilePanel({
  accounts = [],
  actions = [],
  visible,
  defaultVisible = false,
  side = 'bottom',
  align = 'start',
  flip = true,
  contentAlign = 'auto',
  animation = 'ios',
  panelWidth = 300,
  currentAccountClickable = true,
  showAddAccount = false,
  showSettings = true,
  showLogout = true,
  onVisibleChange,
  onOpened,
  onClosed,
  onAccountSelected,
  onCurrentAccountClicked,
  onActionClicked,
  onAddAccountClicked,
  onSettingsClicked,
  onLogoutClicked,
  ref,
}: OhmyuiAvatarProfilePanelProps) {
  const texts = useOhmyuiI18n().messages.profilePanel;
  const panelId = `ohmyui-profile-panel-${useId()}`;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const triggerRef = useMemo(() => mergeRefs(trigger, ref), [ref]);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOwnVisible] = useFieldValue(visible, defaultVisible);

  /** Side and alignment of the panel, after the collision check. */
  const [placed, setPlaced] = useState<OverlayFit>({ side, align });
  // Start again from the placement asked by the application when it changes.
  const [asked, setAsked] = useState<OverlayFit>({ side, align });
  if (asked.side !== side || asked.align !== align) {
    setAsked({ side, align });
    setPlaced({ side, align });
  }

  /**
   * Moves the panel to the opposite side or to another alignment when the
   * ones asked do not fit in the viewport.
   */
  const place = useLatest(() => {
    const box = root.current;
    const element = panel.current;
    if (!flip || !box || !element) {
      setPlaced({ side, align });
      return;
    }
    setPlaced(
      fitOverlay(
        box.getBoundingClientRect(),
        { width: element.offsetWidth, height: element.offsetHeight },
        { width: window.innerWidth, height: window.innerHeight },
        side,
        align,
        PANEL_OFFSET,
      ),
    );
  });
  useLayoutEffect(() => {
    if (open) place.current();
  }, [open, side, align, flip, place]);

  /** Row that takes the focus when the panel opens, or the panel itself. */
  const rowToFocus = useRef<number | null>(null);
  const wasOpen = useRef(false);
  const callbacks = useLatest({ onOpened, onClosed });
  useLayoutEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (!open) {
      callbacks.current.onClosed?.();
      return;
    }
    if (rowToFocus.current === null) {
      panel.current?.focus({ preventScroll: true });
    } else {
      focusableRows(panel.current).at(rowToFocus.current)?.focus();
    }
    callbacks.current.onOpened?.();
  }, [open, callbacks]);

  /**
   * Opens the panel. The placement comes first, because it sets the order of
   * the rows.
   *
   * @param row Row that takes the focus: 0 for the first one, -1 for the last
   * one, `null` for the panel.
   */
  function openPanel(row: number | null): void {
    rowToFocus.current = row;
    place.current();
    setOwnVisible(true);
    onVisibleChange?.(true);
  }

  /**
   * Closes the panel.
   *
   * @param restoreFocus Whether the focus goes back to the avatar.
   */
  function closePanel(restoreFocus = false): void {
    if (!open) return;
    setOwnVisible(false);
    onVisibleChange?.(false);
    if (restoreFocus) trigger.current?.focus();
  }

  useOutsideClick(root, open, () => closePanel());

  /** Opens the panel with the arrow keys and closes it with Escape. */
  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      closePanel();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const row = event.key === 'ArrowUp' ? -1 : 0;
      if (open) focusableRows(panel.current).at(row)?.focus();
      else openPanel(row);
    }
  }

  /** Moves between the rows with the arrow keys, Home and End. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const target = event.target;
    // The keys of the avatar button have their own handler.
    if (!(target instanceof Node) || !panel.current?.contains(target)) return;
    const rows = focusableRows(panel.current);
    const index = rows.findIndex((row) => row === document.activeElement);
    let next: number;
    switch (event.key) {
      case 'Escape':
        event.stopPropagation();
        closePanel(true);
        return;
      case 'ArrowDown':
        next = index < 0 ? 0 : (index + 1) % rows.length;
        break;
      case 'ArrowUp':
        next = index <= 0 ? -1 : index - 1;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = -1;
        break;
      default:
        return;
    }
    event.preventDefault();
    rows.at(next)?.focus();
  }

  /** Closes the panel when the focus leaves the component. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (next === null || root.current?.contains(next)) return;
    closePanel();
  }

  const currentAccount =
    accounts.find((account) => account.current) ?? accounts[0] ?? null;
  const otherAccounts = accounts.filter(
    (account) => account !== currentAccount,
  );
  const actionRows: ActionRow[] = actions.map((action) => ({
    key: `custom-${action.id}`,
    label: action.label,
    icon: action.icon,
    danger: !!action.danger,
    disabled: !!action.disabled,
    run: () => onActionClicked?.(action),
  }));
  if (showAddAccount) {
    actionRows.unshift({
      key: 'add',
      label: texts.addAccount,
      icon: <Plus />,
      danger: false,
      disabled: false,
      run: () => onAddAccountClicked?.(),
    });
  }
  if (showSettings) {
    actionRows.push({
      key: 'settings',
      label: texts.settings,
      icon: <Settings />,
      danger: false,
      disabled: false,
      run: () => onSettingsClicked?.(),
    });
  }
  if (showLogout) {
    actionRows.push({
      key: 'logout',
      label: texts.logout,
      icon: <LogOut />,
      danger: true,
      disabled: false,
      run: () => onLogoutClicked?.(),
    });
  }

  const vertical = placed.side === 'top' || placed.side === 'bottom';
  // A panel that grows upward from the avatar starts from the bottom.
  const reversed = vertical ? placed.side === 'top' : placed.align === 'end';
  let content = contentAlign;
  if (content === 'auto') {
    if (vertical) content = placed.align;
    else content = placed.side === 'right' ? 'start' : 'end';
  }

  const sections: ReactNode[] = [];
  if (currentAccount) {
    const account = (
      <AccountContent account={currentAccount} hint={texts.current} size="lg" />
    );
    sections.push(
      <div key="current" className="ohmyui-profile-panel__section">
        {currentAccountClickable ? (
          <button
            className="ohmyui-profile-panel__row ohmyui-profile-panel__current"
            type="button"
            onClick={() => {
              onCurrentAccountClicked?.(currentAccount);
              closePanel(true);
            }}
          >
            {account}
          </button>
        ) : (
          <div className="ohmyui-profile-panel__row ohmyui-profile-panel__current">
            {account}
          </div>
        )}
      </div>,
    );
  }
  if (otherAccounts.length > 0) {
    const rows = otherAccounts.map((account) => (
      <li key={account.id}>
        <button
          className="ohmyui-profile-panel__row ohmyui-profile-panel__account"
          type="button"
          onClick={() => {
            onAccountSelected?.(account);
            closePanel(true);
          }}
        >
          <AccountContent account={account} hint={texts.switchTo} size="sm" />
        </button>
      </li>
    ));
    sections.push(
      <div key="accounts" className="ohmyui-profile-panel__section">
        <p className="ohmyui-profile-panel__heading">{texts.otherAccounts}</p>
        <ul className="ohmyui-profile-panel__list">
          {reversed ? rows.reverse() : rows}
        </ul>
      </div>,
    );
  }
  if (actionRows.length > 0) {
    const rows = actionRows.map((row) => (
      <li key={row.key}>
        <button
          className={classNames({
            'ohmyui-profile-panel__row': true,
            'ohmyui-profile-panel__action': true,
            'ohmyui-profile-panel__action--danger': row.danger,
          })}
          type="button"
          disabled={row.disabled}
          onClick={() => {
            row.run();
            closePanel(true);
          }}
        >
          {row.icon ? (
            <span
              className="ohmyui-profile-panel__action-icon"
              aria-hidden="true"
            >
              {row.icon}
            </span>
          ) : null}
          <span className="ohmyui-profile-panel__action-label">
            {row.label}
          </span>
        </button>
      </li>
    ));
    sections.push(
      <div key="actions" className="ohmyui-profile-panel__section">
        <ul className="ohmyui-profile-panel__list ohmyui-profile-panel__list--actions">
          {reversed ? rows.reverse() : rows}
        </ul>
      </div>,
    );
  }

  // The host listens to the keys in place of the panel, which is not a
  // control for the accessibility rules of JSX.
  return createElement(
    'ohmyui-avatar-profile-panel',
    { onKeyDown: handleKeyDown },
    <div ref={root} className="ohmyui-profile-panel">
      <button
        ref={triggerRef}
        className="ohmyui-profile-panel__trigger"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={
          currentAccount
            ? interpolate(texts.trigger, { name: currentAccount.name })
            : texts.label
        }
        onClick={() => (open ? closePanel() : openPanel(null))}
        onKeyDown={handleTriggerKeyDown}
      >
        <OhmyuiAvatar
          ariaHidden
          size="md"
          ringSize="lg"
          src={currentAccount?.avatarSrc}
          name={currentAccount?.name}
          variant={currentAccount?.variant}
          showRing={!!currentAccount}
          dotStatus={currentAccount?.presence}
        />
      </button>
      <div
        ref={panel}
        className={classNames({
          'ohmyui-profile-panel__panel': true,
          [`ohmyui-profile-panel__panel--${placed.side}`]: true,
          [`ohmyui-profile-panel__panel--${vertical ? 'vertical' : 'horizontal'}`]: true,
          [`ohmyui-profile-panel__panel--align-${placed.align}`]: true,
          [`ohmyui-profile-panel__panel--content-${content}`]: true,
          [`ohmyui-profile-panel__panel--${animation}`]: true,
          'ohmyui-profile-panel__panel--open': open,
        })}
        style={{ width: panelWidth }}
        role="dialog"
        tabIndex={-1}
        id={panelId}
        aria-label={texts.label}
        inert={!open}
        onBlur={handleBlur}
      >
        {reversed ? sections.reverse() : sections}
      </div>
    </div>,
  );
}
