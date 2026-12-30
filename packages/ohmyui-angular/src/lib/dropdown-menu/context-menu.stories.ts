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
 * @file context-menu.stories.ts
 * @description Storybook stories of the context menu, a DropdownMenuComponent
 * opened by ContextMenuTriggerDirective: an area, the rows of a list with
 * their value and a button for the same menu, a right-to-left page and
 * accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  LucideCopy,
  LucideDownload,
  LucideFolderOpen,
  LucidePencil,
  LucideShare2,
  LucideTrash,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { DropdownMenuComponent } from './dropdown-menu';
import type { DropdownMenuItem, DropdownMenuVariant } from './dropdown-menu';
import { ContextMenuTriggerDirective } from './context-menu-trigger';
import { DropdownMenuTriggerDirective } from './dropdown-menu-trigger';

const STORY_STYLES = `
  .story-area {
    display: grid;
    place-items: center;
    min-height: 220px;
    padding: 24px;
    border: 2px dashed var(--ohmyui-color-border-control);
    border-radius: var(--ohmyui-radius-md);
    color: var(--ohmyui-color-text-subtle);
    text-align: center;
  }
  .story-area:focus-visible {
    outline: 3px solid var(--ohmyui-color-primary-focus);
    outline-offset: 2px;
  }
  .story-files {
    max-width: 420px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .story-file {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--ohmyui-radius-md);
    color: var(--ohmyui-color-text-default);
  }
  .story-file:hover {
    background: var(--ohmyui-color-surface-subtle);
  }
  .story-file:focus-visible {
    outline: 3px solid var(--ohmyui-color-primary-focus);
    outline-offset: -3px;
  }
  .story-file span {
    flex: 1;
  }
  .story-more {
    display: inline-grid;
    place-items: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 0;
    border-radius: var(--ohmyui-radius-md);
    background: transparent;
    color: var(--ohmyui-color-text-subtle);
    cursor: pointer;
  }
  .story-more:hover,
  .story-more[aria-expanded='true'] {
    background: var(--ohmyui-color-surface-default);
  }
  .story-more:focus-visible {
    outline: 3px solid var(--ohmyui-color-primary-focus);
    outline-offset: 0;
  }
  .story-status {
    min-height: 1.5em;
    color: var(--ohmyui-color-text-subtle);
  }
`;

/** Icon of the buttons that open the menu of a row. */
const MORE_ICON = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
  </svg>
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

const fileActions: DropdownMenuItem[] = [
  { id: 'open', label: 'Open', icon: LucideFolderOpen.icon, shortcut: 'Enter' },
  { id: 'rename', label: 'Rename', icon: LucidePencil.icon, shortcut: 'F2' },
  { id: 'duplicate', label: 'Duplicate', icon: LucideCopy.icon },
  { id: 'download', label: 'Download', icon: LucideDownload.icon },
  {
    id: 'share',
    label: 'Share',
    icon: LucideShare2.icon,
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy-link', label: 'Copy link' },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: LucideTrash.icon, danger: true },
];

const files = [
  { name: 'report.pdf', size: '2.4 MB' },
  { name: 'budget.xlsx', size: '86 KB' },
  { name: 'photo.png', size: '1.1 MB' },
];

const rtlActions: DropdownMenuItem[] = [
  { id: 'open', label: 'فتح', icon: LucideFolderOpen.icon },
  { id: 'rename', label: 'إعادة تسمية', icon: LucidePencil.icon },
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
  title: 'Components/ContextMenu',
  component: DropdownMenuComponent,
  decorators: [
    moduleMetadata({
      imports: [ContextMenuTriggerDirective, DropdownMenuTriggerDirective],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    ariaLabel: { control: 'text' },
    items: { control: 'object' },
    selected: { action: 'selected' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
  },
  args: {
    items: fileActions,
    variant: 'primary',
    size: 'md',
    ariaLabel: 'File actions',
    selected: fn(),
    opened: fn(),
    closed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="story-area" tabindex="0" [ohmyuiContextMenu]="menu">
        Right-click here, press Shift+F10 when the area has the focus, or
        press and hold it on a touch screen.
      </div>
      <ohmyui-dropdown-menu #menu
        [items]="items" [variant]="variant" [size]="size"
        [ariaLabel]="ariaLabel"
        (selected)="selected($event)" (opened)="opened()" (closed)="closed()"
      />
    `,
    styles: [STORY_STYLES],
  }),
};
export default meta;
type Story = StoryObj<DropdownMenuComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Rows: Story = {
  name: 'Content / Rows of a list',
  parameters: {
    docs: {
      description: {
        story:
          'One menu serves every row: `ohmyuiContextMenuData` gives it the row, which `selected` returns in `context`. Each row also has a button with `ohmyuiMenuTrigger` and `ohmyuiMenuTriggerData` that opens the same menu, so the actions are visible and reachable without knowing about the right click.',
      },
    },
  },
  render: (args) => ({
    props: {
      ...args,
      files,
      last: '',
      choose(event: { item: DropdownMenuItem; context?: unknown }) {
        const file = event.context as { name: string };
        this['last'] = `${event.item.label}: ${file.name}`;
      },
    },
    template: `
      <ul class="story-files">
        @for (file of files; track file.name) {
          <li class="story-file" tabindex="0"
            [ohmyuiContextMenu]="menu" [ohmyuiContextMenuData]="file">
            <span>{{ file.name }}</span>
            <small>{{ file.size }}</small>
            <button type="button" class="story-more"
              [attr.aria-label]="'More actions for ' + file.name"
              [ohmyuiMenuTrigger]="menu" [ohmyuiMenuTriggerData]="file">${MORE_ICON}</button>
          </li>
        }
      </ul>
      <p class="story-status" role="status">{{ last }}</p>
      <ohmyui-dropdown-menu #menu
        [items]="items" [variant]="variant" [size]="size"
        [ariaLabel]="ariaLabel" (selected)="choose($event); selected($event)"
      />
    `,
    styles: [STORY_STYLES],
  }),
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In a right-to-left page the menu opens to the left of the pointer, or below the focused element aligned with its right edge, and its submenus open on the left. Near the left edge of the viewport it opens to the right instead.',
      },
    },
  },
  render: () => ({
    props: { rtlActions },
    template: `
      <div dir="rtl" lang="ar">
        <div class="story-area" tabindex="0" [ohmyuiContextMenu]="menu">
          انقر بزر الفأرة الأيمن هنا
        </div>
        <ohmyui-dropdown-menu #menu ariaLabel="إجراءات" [items]="rtlActions" />
      </div>
    `,
    styles: [STORY_STYLES],
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The context menu is a DropdownMenu: the same items, keys and roles. It opens at the pointer with the right button, below the focused element with Shift+F10 or the Menu key (then on its first item), and at the finger with a long press; Shift with the right button keeps the menu of the browser. Escape closes it and gives the focus back to the element that had it. Nothing tells a screen reader that an area has a context menu, so the area should be focusable, its actions should be reachable another way too (a button that opens the same menu, as in the rows of a list), and the menu should have a name with `ariaLabel`, since no button names it.',
      },
    },
  },
};
