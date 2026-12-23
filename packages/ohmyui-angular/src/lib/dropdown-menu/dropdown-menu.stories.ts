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
 * @file dropdown-menu.stories.ts
 * @description Storybook stories of DropdownMenuComponent: colors, sizes,
 * sides, groups with checkbox and radio items, submenus, links, a
 * right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import {
  provideRouter,
  withDisabledInitialNavigation,
  withHashLocation,
} from '@angular/router';
import {
  LucideArchive,
  LucideCopy,
  LucideDownload,
  LucideExternalLink,
  LucideLogOut,
  LucidePencil,
  LucideSettings,
  LucideShare2,
  LucideTrash,
  LucideUser,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { DropdownMenuComponent } from './dropdown-menu';
import type { DropdownMenuItem, DropdownMenuVariant } from './dropdown-menu';
import { DropdownMenuTriggerDirective } from './dropdown-menu-trigger';

const TRIGGER_STYLES = `
  .story-trigger {
    padding: 8px 16px;
    border: 1px solid var(--ohmyui-color-border-control);
    border-radius: var(--ohmyui-radius-md);
    background: var(--ohmyui-color-surface-default);
    color: var(--ohmyui-color-text-default);
    font: inherit;
    cursor: pointer;
  }
  .story-trigger[aria-expanded='true'] {
    background: var(--ohmyui-color-surface-subtle);
  }
`;

const variants: DropdownMenuVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const actions: DropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: LucidePencil.icon, shortcut: 'Ctrl+E' },
  {
    id: 'duplicate',
    label: 'Duplicate',
    icon: LucideCopy.icon,
    shortcut: 'Ctrl+D',
  },
  { id: 'archive', label: 'Archive', icon: LucideArchive.icon, disabled: true },
  {
    id: 'share',
    label: 'Share',
    icon: LucideShare2.icon,
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy-link', label: 'Copy link' },
      {
        id: 'export',
        label: 'Export',
        icon: LucideDownload.icon,
        children: [
          { id: 'pdf', label: 'PDF' },
          { id: 'csv', label: 'CSV' },
          { id: 'json', label: 'JSON' },
        ],
      },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: LucideTrash.icon, danger: true },
];

const short: DropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: LucidePencil.icon },
  { id: 'duplicate', label: 'Duplicate', icon: LucideCopy.icon },
  { id: 'share', label: 'Share', icon: LucideShare2.icon },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: LucideTrash.icon, danger: true },
];

const view: DropdownMenuItem[] = [
  { type: 'label', label: 'Panels' },
  { type: 'checkbox', id: 'sidebar', label: 'Sidebar', checked: true },
  { type: 'checkbox', id: 'minimap', label: 'Minimap' },
  { type: 'checkbox', id: 'status', label: 'Status bar', checked: true },
  { type: 'separator' },
  { type: 'label', label: 'Density' },
  { type: 'radio', id: 'compact', label: 'Compact' },
  { type: 'radio', id: 'comfortable', label: 'Comfortable', checked: true },
  { type: 'radio', id: 'spacious', label: 'Spacious' },
];

const account: DropdownMenuItem[] = [
  { type: 'label', label: 'luca@ohmyopensource.org' },
  { id: 'profile', label: 'Profile', icon: LucideUser.icon, href: '/profile' },
  {
    id: 'settings',
    label: 'Settings',
    icon: LucideSettings.icon,
    href: '/settings?tab=account#security',
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: LucideExternalLink.icon,
    href: 'https://github.com/ohmyopensource',
    external: true,
  },
  { type: 'separator' },
  { id: 'logout', label: 'Log out', icon: LucideLogOut.icon },
];

const rtl: DropdownMenuItem[] = [
  { id: 'edit', label: 'تحرير', icon: LucidePencil.icon },
  { id: 'copy', label: 'نسخ', icon: LucideCopy.icon },
  {
    id: 'share',
    label: 'مشاركة',
    icon: LucideShare2.icon,
    children: [
      { id: 'email', label: 'البريد الإلكتروني' },
      { id: 'link', label: 'نسخ الرابط' },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'حذف', icon: LucideTrash.icon, danger: true },
];

const meta: Meta<DropdownMenuComponent> = {
  title: 'Components/DropdownMenu',
  component: DropdownMenuComponent,
  decorators: [
    applicationConfig({
      providers: [
        provideRouter(
          [{ path: '**', children: [] }],
          withHashLocation(),
          withDisabledInitialNavigation(),
        ),
      ],
    }),
    moduleMetadata({ imports: [DropdownMenuTriggerDirective] }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    side: { control: 'select', options: ['bottom', 'top', 'right', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    ariaLabel: { control: 'text' },
    items: { control: 'object' },
    selected: { action: 'selected' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
  },
  args: {
    items: actions,
    variant: 'primary',
    size: 'md',
    side: 'bottom',
    align: 'start',
    ariaLabel: '',
    selected: fn(),
    opened: fn(),
    closed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="menu">Actions</button>
      <ohmyui-dropdown-menu #menu
        [items]="items" [variant]="variant" [size]="size" [side]="side"
        [align]="align" [ariaLabel]="ariaLabel"
        (selected)="selected($event)" (opened)="opened()" (closed)="closed()"
      />
    `,
    styles: [TRIGGER_STYLES],
  }),
};
export default meta;
type Story = StoryObj<DropdownMenuComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color tints the highlighted item and colors the check marks and the focus ring. Destructive items stay in the color of errors.',
      },
    },
  },
  render: () => ({
    props: { variants, actions },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px">
        @for (variant of variants; track variant) {
          <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="menu">{{ variant }}</button>
          <ohmyui-dropdown-menu #menu [variant]="variant" [items]="actions" />
        }
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The size sets the text of the items: 11, 13, 15 or 17 pixels. Items stay at least as tall as a touch target.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'], actions },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px">
        @for (size of sizes; track size) {
          <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="menu">Size {{ size }}</button>
          <ohmyui-dropdown-menu #menu [size]="size" [items]="actions" />
        }
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Positions */
export const Positions: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`side` and `align` place the menu around its button; above or below it, `start` and `end` follow the reading direction. When there is no room on that side, the menu moves to the other one; a menu taller than the free room scrolls.',
      },
    },
  },
  render: () => ({
    props: { short },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; padding: 240px 24px">
        <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="top">Top</button>
        <ohmyui-dropdown-menu #top side="top" [items]="short" />
        <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="bottom">Bottom end</button>
        <ohmyui-dropdown-menu #bottom side="bottom" align="end" [items]="short" />
        <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="left">Left</button>
        <ohmyui-dropdown-menu #left side="left" [items]="short" />
        <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="right">Right</button>
        <ohmyui-dropdown-menu #right side="right" [items]="short" />
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Content */
export const Choices: Story = {
  name: 'Content / Groups and choices',
  parameters: {
    docs: {
      description: {
        story:
          'A `label` names the items that follow it, up to the next separator. Checkbox items turn on and off; radio items check one of their set, the items of the group or those with the same `group` name. A click or Space keeps the menu open, Enter closes it. The menu keeps the state and emits it with `selected`.',
      },
    },
  },
  args: { items: view },
};

export const Submenus: Story = {
  name: 'Content / Submenus',
  parameters: {
    docs: {
      description: {
        story:
          'An item with `children` opens a submenu beside it: with the right arrow, Enter or Space, or after a short pause under the mouse, so that the pointer can cross other items on the way. The left arrow and Escape close it and give the focus back to its item.',
      },
    },
  },
  args: { items: actions },
};

export const Links: Story = {
  name: 'Content / Links',
  parameters: {
    docs: {
      description: {
        story:
          'Items with `href` are links: router paths, with an optional query string and fragment, or URLs of other sites with `external`. They open from the keyboard too, and in a new tab with the usual keys of the browser.',
      },
    },
  },
  args: { items: account, align: 'end' },
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In a right-to-left page the items read from the right, submenus open on the left and the left arrow opens them.',
      },
    },
  },
  render: () => ({
    props: { rtl },
    template: `
      <div dir="rtl" lang="ar">
        <button type="button" class="story-trigger" [ohmyuiMenuTrigger]="menu">إجراءات</button>
        <ohmyui-dropdown-menu #menu [items]="rtl" />
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'This is the WAI-ARIA menu button pattern. The button has `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`, and its text names the menu (or `ariaLabel`). Enter, Space and Arrow Down open the menu on the first item, Arrow Up on the last; a click with the mouse opens it on the menu itself. The arrow keys, Home and End move through the items and skip the disabled ones; typed letters move to the items that start with them. Items are `menuitem`, `menuitemcheckbox` or `menuitemradio` with `aria-checked`, in groups named by their labels. Escape closes the menu and gives the focus back to the button; Tab closes it and moves on. Shortcuts are only shown: the application handles them.',
      },
    },
  },
  args: { items: [...actions, { type: 'separator' }, ...view] },
};
