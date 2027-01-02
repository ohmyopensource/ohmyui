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
 * @file speed-dial.tsx
 * @description SpeedDial (`ohmyui-speed-dial`): a floating action button that
 * opens a few related actions, each with an icon and a label, in one of four
 * directions, as a menu button. It renders the same HTML as
 * SpeedDialComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Plus, X } from 'lucide-react';
import {
  dialKeyMove,
  firstDialAction,
  type DialDirection,
} from '@ohmyopensource/ohmyui-core-js';
import {
  OhmyuiFab,
  type OhmyuiFabPlacement,
  type OhmyuiFabSize,
  type OhmyuiFabVariant,
} from '../fab/fab.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { isRtl } from '../utils/direction.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';

/** An action of a speed dial. */
export interface OhmyuiSpeedDialAction {
  /** Value that identifies the action. */
  id?: string;
  /** Name of the action, shown beside its button. */
  label: string;
  /** Icon of the action, such as `<Mail />` from lucide-react. */
  icon: ReactNode;
  /** Whether the action is disabled. */
  disabled?: boolean;
}

/**
 * Direction in which the actions open from the button: up, down, or toward
 * the side where lines start or end.
 */
export type OhmyuiSpeedDialDirection = DialDirection;
/**
 * Side of the actions where their labels show, in a speed dial that opens
 * up or down. `auto` puts them toward the middle of the viewport.
 */
export type OhmyuiSpeedDialLabelSide = 'auto' | 'start' | 'end';

/** Props of SpeedDial. */
export interface OhmyuiSpeedDialProps {
  /** Actions, from the one nearest to the button. */
  actions?: readonly OhmyuiSpeedDialAction[];
  /**
   * Whether the actions are open, set by the application together with
   * `onExpandedChange`. Leave it out to let the speed dial open and close
   * itself.
   */
  expanded?: boolean;
  /** Whether the actions start open when `expanded` is left out. */
  defaultExpanded?: boolean;
  /** Icon of the button while the actions are closed, a plus by default. */
  icon?: ReactNode;
  /** Icon of the button while the actions are open, a cross by default. */
  openIcon?: ReactNode;
  /**
   * Accessible name of the button and of the menu, in place of the text of
   * the current language.
   */
  label?: string;
  /** Direction in which the actions open. */
  direction?: OhmyuiSpeedDialDirection;
  /** Color of the button and of the icons of the actions. */
  variant?: OhmyuiFabVariant;
  /** Size of the button and of the actions. */
  size?: OhmyuiFabSize;
  /** Place of the speed dial. */
  placement?: OhmyuiFabPlacement;
  /**
   * Whether the labels always show beside the actions, when they open up or
   * down. Otherwise they show on hover and focus.
   */
  showLabels?: boolean;
  /** Side of the actions where their labels show. */
  labelSide?: OhmyuiSpeedDialLabelSide;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Called with the new open state when the user opens or closes it. */
  onExpandedChange?: (expanded: boolean) => void;
  /** Called with the chosen action. */
  onSelected?: (action: OhmyuiSpeedDialAction) => void;
  /** Button that opens the actions. */
  ref?: Ref<HTMLButtonElement>;
}

/** Buttons of the actions of a speed dial. */
function actionButtons(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(
    root.querySelectorAll<HTMLElement>('.ohmyui-speed-dial__action'),
  );
}

/** Position of an action, for the delay with which it opens. */
function indexStyle(index: number): CSSProperties {
  return { '--ohmyui-speed-dial-index': index } as CSSProperties;
}

/**
 * Floating action button that opens a few related actions, such as the ways
 * to create something. It follows the WAI-ARIA menu button pattern: the
 * button has `aria-expanded` and opens a menu of items; the arrow key that
 * points away from the button opens it from the keyboard and moves to the
 * next action, the opposite one moves back, Escape closes it and gives the
 * focus back to the button. A press outside or the focus leaving it close it
 * too. The labels show beside the actions of a speed dial that opens up or
 * down, and above them on hover and focus in the other directions.
 */
export function OhmyuiSpeedDial({
  actions = [],
  expanded,
  defaultExpanded = false,
  icon = <Plus />,
  openIcon = <X />,
  label = '',
  direction = 'up',
  variant = 'primary',
  size = 'md',
  placement = 'inline',
  showLabels = true,
  labelSide = 'auto',
  disabled = false,
  onExpandedChange,
  onSelected,
  ref,
}: OhmyuiSpeedDialProps) {
  const texts = useOhmyuiI18n().messages.speedDial;
  const menuId = `ohmyui-speed-dial-${useId()}`;
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const triggerRef = useMemo(() => mergeRefs(trigger, ref), [ref]);
  const [open, setOwnExpanded] = useFieldValue(expanded, defaultExpanded);
  const disabledActions = actions.map((action) => !!action.disabled);
  const name = label || texts.label;

  /** Moves the focus to the first action. */
  const focusFirst = useLatest(() => {
    const first = firstDialAction(disabledActions);
    actionButtons(root.current)[first]?.focus();
  });

  // The actions take the focus only once they are open.
  const focusOnOpen = useRef(false);
  useLayoutEffect(() => {
    if (open && focusOnOpen.current) focusFirst.current();
    focusOnOpen.current = false;
  }, [open, focusFirst]);

  /** Opens or closes the actions. */
  function setOpen(next: boolean): void {
    if (next === open) return;
    setOwnExpanded(next);
    onExpandedChange?.(next);
  }

  /** Opens the actions with the focus on the first one. */
  function openOnFirst(): void {
    if (open) {
      focusFirst.current();
      return;
    }
    focusOnOpen.current = true;
    setOpen(true);
  }

  /** Closes the actions and gives the focus back to the button. */
  function dismiss(): void {
    trigger.current?.focus();
    setOpen(false);
  }

  useOutsideClick(root, open, () => setOpen(false), 'pointerdown');

  /** Opens or closes the actions; Enter and Space open on the first one. */
  function handleTrigger(event: MouseEvent<HTMLButtonElement>): void {
    if (open) setOpen(false);
    // A click without a pointer comes from Enter or Space.
    else if (event.detail === 0) openOnFirst();
    else setOpen(true);
  }

  /** Calls `onSelected` for an action and closes the actions. */
  function choose(action: OhmyuiSpeedDialAction): void {
    if (action.disabled) return;
    onSelected?.(action);
    dismiss();
  }

  /** Moves between the button and the actions with the keyboard. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const buttons = actionButtons(root.current);
    const current = buttons.findIndex((button) => button === event.target);
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      return;
    }
    if (event.key === 'Tab' && current !== -1) {
      // Close as the focus leaves the menu, as in the menu button pattern.
      setOpen(false);
      return;
    }
    const next = dialKeyMove(event.key, {
      direction,
      rtl: isRtl(root.current),
      disabled: disabledActions,
      current,
    });
    if (next === null) return;
    event.preventDefault();
    if (current === -1) openOnFirst();
    else if (next === -1) trigger.current?.focus();
    else buttons[next].focus();
  }

  /** Closes the actions when the focus leaves the speed dial. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (next && !root.current?.contains(next)) setOpen(false);
  }

  const vertical = direction === 'up' || direction === 'down';
  const autoSide = placement.endsWith('start') ? 'end' : 'start';
  const side = labelSide === 'auto' ? autoSide : labelSide;
  const classes = classNames({
    'ohmyui-speed-dial': true,
    [`ohmyui-speed-dial--${variant}`]: true,
    [`ohmyui-speed-dial--${size}`]: true,
    [`ohmyui-speed-dial--${direction}`]: true,
    [`ohmyui-speed-dial--labels-${side}`]: vertical,
    'ohmyui-speed-dial--hover-labels': !vertical || !showLabels,
    'ohmyui-speed-dial--expanded': open,
  });
  return createElement(
    'ohmyui-speed-dial',
    {
      ref: root,
      'data-placement': placement,
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
    },
    <div className={classes}>
      <OhmyuiFab
        ref={triggerRef}
        icon={open ? openIcon : icon}
        label={name}
        variant={variant}
        size={size}
        disabled={disabled}
        ariaExpanded={open}
        ariaControls={menuId}
        ariaHaspopup="menu"
        onClicked={handleTrigger}
      />
      <div
        className="ohmyui-speed-dial__actions"
        role="menu"
        id={menuId}
        aria-label={name}
        inert={!open}
      >
        {actions.map((action, index) => (
          <button
            key={index}
            type="button"
            role="menuitem"
            className="ohmyui-speed-dial__action"
            tabIndex={-1}
            style={indexStyle(index)}
            aria-disabled={action.disabled || undefined}
            onClick={() => choose(action)}
          >
            <span className="ohmyui-speed-dial__label">{action.label}</span>
            <span className="ohmyui-speed-dial__icon" aria-hidden="true">
              {action.icon}
            </span>
          </button>
        ))}
      </div>
    </div>,
  );
}
