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
 * @file dropdown-menu.stories.tsx
 * @description Storybook stories of DropdownMenu: colors, sizes, sides, groups
 * with checkbox and radio items, submenus, links, a menu for each row of a
 * list, a right-to-left page and accessibility.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  Archive,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  LogOut,
  Pencil,
  Settings,
  Share2,
  Trash,
  User,
} from 'lucide-react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiDropdownMenu,
  type OhmyuiDropdownMenuItem,
  type OhmyuiDropdownMenuSelectEvent,
  type OhmyuiDropdownMenuSide,
  type OhmyuiDropdownMenuSize,
  type OhmyuiDropdownMenuVariant,
} from './dropdown-menu.js';

const variants: OhmyuiDropdownMenuVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiDropdownMenuSize[] = ['xs', 'sm', 'md', 'lg'];
const sides: OhmyuiDropdownMenuSide[] = ['top', 'bottom', 'left', 'right'];

/** Row of triggers. */
const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 12 };

const actions: OhmyuiDropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: <Pencil />, shortcut: 'Ctrl+E' },
  { id: 'duplicate', label: 'Duplicate', icon: <Copy />, shortcut: 'Ctrl+D' },
  { id: 'archive', label: 'Archive', icon: <Archive />, disabled: true },
  {
    id: 'share',
    label: 'Share',
    icon: <Share2 />,
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy-link', label: 'Copy link' },
      {
        id: 'export',
        label: 'Export',
        icon: <Download />,
        children: [
          { id: 'pdf', label: 'PDF' },
          { id: 'csv', label: 'CSV' },
          { id: 'json', label: 'JSON' },
        ],
      },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: <Trash />, danger: true },
];
const short: OhmyuiDropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: <Pencil /> },
  { id: 'duplicate', label: 'Duplicate', icon: <Copy /> },
  { id: 'share', label: 'Share', icon: <Share2 /> },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: <Trash />, danger: true },
];
const view: OhmyuiDropdownMenuItem[] = [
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
const account: OhmyuiDropdownMenuItem[] = [
  { type: 'label', label: 'luca@ohmyopensource.org' },
  { id: 'profile', label: 'Profile', icon: <User />, href: '/profile' },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings />,
    href: '/settings?tab=account#security',
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: <ExternalLink />,
    href: 'https://github.com/ohmyopensource',
    external: true,
  },
  { type: 'separator' },
  { id: 'logout', label: 'Log out', icon: <LogOut /> },
];
const rtl: OhmyuiDropdownMenuItem[] = [
  { id: 'edit', label: 'تحرير', icon: <Pencil /> },
  { id: 'copy', label: 'نسخ', icon: <Copy /> },
  {
    id: 'share',
    label: 'مشاركة',
    icon: <Share2 />,
    children: [
      { id: 'email', label: 'البريد الإلكتروني' },
      { id: 'link', label: 'نسخ الرابط' },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'حذف', icon: <Trash />, danger: true },
];

/** Logs the chosen item, without its icon. */
function logSelected({ item, checked }: OhmyuiDropdownMenuSelectEvent): void {
  action('onSelected')(item.id, checked);
}

/** List of files, each with its menu. */
function FileRows() {
  const [files, setFiles] = useState(['Report.pdf', 'Notes.md', 'Budget.xlsx']);
  return (
    <ul style={{ display: 'grid', gap: 8, maxWidth: 320, padding: 0 }}>
      {files.map((file) => (
        <li
          key={file}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <OhmyuiText as="span">{file}</OhmyuiText>
          <OhmyuiDropdownMenu
            trigger={
              <OhmyuiButton
                variant="ghost"
                size="sm"
                iconOnly
                icon={<Ellipsis />}
                ariaLabel={`Actions for ${file}`}
              />
            }
            align="end"
            items={[
              { id: 'download', label: 'Download', icon: <Download /> },
              { type: 'separator' },
              { id: 'delete', label: 'Delete', icon: <Trash />, danger: true },
            ]}
            onSelected={({ item }) => {
              if (item.id !== 'delete') return;
              setFiles(files.filter((other) => other !== file));
            }}
          />
        </li>
      ))}
    </ul>
  );
}

const meta: Meta<typeof OhmyuiDropdownMenu> = {
  title: 'Components/DropdownMenu',
  component: OhmyuiDropdownMenu,
  decorators: [
    (Story) => (
      <OhmyuiRouterProvider navigate={action('navigate')}>
        <Story />
      </OhmyuiRouterProvider>
    ),
  ],
  argTypes: {
    trigger: { control: false },
    items: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    side: { control: 'select', options: sides },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    ariaLabel: { control: 'text' },
  },
  args: {
    trigger: <OhmyuiButton label="Actions" variant="outline" />,
    items: actions,
    variant: 'primary',
    size: 'md',
    side: 'bottom',
    align: 'start',
    ariaLabel: '',
    onVisibleChange: action('onVisibleChange'),
    onSelected: logSelected,
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <OhmyuiDropdownMenu
          key={variant}
          trigger={<OhmyuiButton label={variant} variant="outline" />}
          variant={variant}
          items={actions}
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div style={row}>
      {sizes.map((size) => (
        <OhmyuiDropdownMenu
          key={size}
          trigger={<OhmyuiButton label={`Size ${size}`} variant="outline" />}
          size={size}
          items={actions}
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div style={{ ...row, justifyContent: 'center', padding: '240px 24px' }}>
      {sides.map((side) => (
        <OhmyuiDropdownMenu
          key={side}
          trigger={<OhmyuiButton label={side} variant="outline" />}
          side={side}
          items={short}
        />
      ))}
      <OhmyuiDropdownMenu
        trigger={<OhmyuiButton label="bottom, end" variant="outline" />}
        align="end"
        items={short}
      />
    </div>
  ),
};

/* Content */
export const Choices: Story = {
  name: 'Content / Groups and choices',
  parameters: {
    docs: {
      description: {
        story:
          'A `label` names the items that follow it, up to the next separator. Checkbox items turn on and off; radio items check one of their set, the items of the group or those with the same `group` name. A click or Space keeps the menu open, Enter closes it. The menu keeps the state, which starts from `checked`, and passes it to `onSelected`.',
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
          'Items with `href` are links: paths of the application, opened with the router of OhmyuiRouterProvider, or URLs of other sites with `external`. They open from the keyboard too, and in a new tab with the usual keys of the browser.',
      },
    },
  },
  args: { items: account, align: 'end' },
};
export const Rows: Story = {
  name: 'Content / Rows of a list',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each row has its own menu, and its `onSelected` knows the row. The name of the button says which one it acts on.',
      },
    },
  },
  render: () => <FileRows />,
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
  render: () => (
    <div dir="rtl" lang="ar">
      <OhmyuiDropdownMenu
        trigger={<OhmyuiButton label="إجراءات" variant="outline" />}
        items={rtl}
      />
    </div>
  ),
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
