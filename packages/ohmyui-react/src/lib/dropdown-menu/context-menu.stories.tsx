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
 * @file context-menu.stories.tsx
 * @description Storybook stories of ContextMenu: an area, the rows of a list
 * with a button for the same actions, one menu for the rows of a table, a
 * right-to-left page and accessibility.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  Copy,
  Download,
  EllipsisVertical,
  FolderOpen,
  Pencil,
  Share2,
  Trash,
} from 'lucide-react';
import { Button } from '../button/button.js';
import { Card } from '../card/card.js';
import { Text } from '../text/text.js';
import { ContextMenu } from './context-menu.js';
import {
  DropdownMenu,
  type DropdownMenuItem,
  type DropdownMenuSelectEvent,
  type DropdownMenuSize,
  type DropdownMenuVariant,
} from './dropdown-menu.js';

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
const sizes: DropdownMenuSize[] = ['xs', 'sm', 'md', 'lg'];

const fileActions: DropdownMenuItem[] = [
  { id: 'open', label: 'Open', icon: <FolderOpen />, shortcut: 'Enter' },
  { id: 'rename', label: 'Rename', icon: <Pencil />, shortcut: 'F2' },
  { id: 'duplicate', label: 'Duplicate', icon: <Copy /> },
  { id: 'download', label: 'Download', icon: <Download /> },
  {
    id: 'share',
    label: 'Share',
    icon: <Share2 />,
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy-link', label: 'Copy link' },
    ],
  },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', icon: <Trash />, danger: true },
];
const rtlActions: DropdownMenuItem[] = [
  { id: 'open', label: 'فتح', icon: <FolderOpen /> },
  { id: 'rename', label: 'إعادة تسمية', icon: <Pencil /> },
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
const files = [
  { name: 'report.pdf', size: '2.4 MB' },
  { name: 'budget.xlsx', size: '86 KB' },
  { name: 'photo.png', size: '1.1 MB' },
];

/** Row of a file. */
const row: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '4px 0',
};
/** Cell of the table. */
const cell: CSSProperties = { padding: '4px 24px 4px 0', textAlign: 'start' };

/** Files with a context menu and a button that opens the same actions. */
function FileRows() {
  const [last, setLast] = useState('');
  return (
    <div style={{ maxWidth: 420 }}>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {files.map(({ name, size }) => {
          const choose = ({ item }: DropdownMenuSelectEvent) =>
            setLast(`${item.label}: ${name}`);
          return (
            <li key={name}>
              <ContextMenu
                items={fileActions}
                ariaLabel={`Actions for ${name}`}
                onSelected={choose}
              >
                <div style={row}>
                  <Text as="span" style={{ flex: 1 }}>
                    {name}
                  </Text>
                  <Text as="small" color="muted">
                    {size}
                  </Text>
                  <DropdownMenu
                    trigger={
                      <Button
                        variant="ghost"
                        size="sm"
                        iconOnly
                        icon={<EllipsisVertical />}
                        ariaLabel={`More actions for ${name}`}
                      />
                    }
                    align="end"
                    items={fileActions}
                    onSelected={choose}
                  />
                </div>
              </ContextMenu>
            </li>
          );
        })}
      </ul>
      <Text as="p" color="muted" role="status">
        {last}
      </Text>
    </div>
  );
}

/** Table of files with one menu around it, which knows its row. */
function FileTable() {
  const [file, setFile] = useState('');
  const [last, setLast] = useState('');
  return (
    <>
      <ContextMenu
        items={fileActions.map((item) => ({ ...item, disabled: !file }))}
        ariaLabel={file ? `Actions for ${file}` : 'File actions'}
        onOpened={(target) =>
          setFile(target.closest('tr')?.getAttribute('data-file') ?? '')
        }
        onSelected={({ item }) => setLast(`${item.label}: ${file}`)}
      >
        <table style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={cell} scope="col">
                <Text as="span">Name</Text>
              </th>
              <th style={cell} scope="col">
                <Text as="span">Size</Text>
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map(({ name, size }) => (
              <tr key={name} data-file={name}>
                <td style={cell}>
                  <Button
                    variant="flat"
                    size="sm"
                    label={name}
                    onClicked={() => setLast(`Open: ${name}`)}
                  />
                </td>
                <td style={cell}>
                  <Text as="span" color="muted">
                    {size}
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ContextMenu>
      <Text as="p" color="muted" role="status">
        {last}
      </Text>
    </>
  );
}

const meta: Meta<typeof ContextMenu> = {
  title: 'Components/ContextMenu',
  component: ContextMenu,
  argTypes: {
    items: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    ariaLabel: { control: 'text' },
    disabled: { control: 'boolean' },
    children: { control: false },
  },
  args: {
    items: fileActions,
    variant: 'primary',
    size: 'md',
    ariaLabel: 'File actions',
    disabled: false,
    onSelected: ({ item, checked }) => action('onSelected')(item.id, checked),
    onOpened: () => action('onOpened')(),
    onClosed: action('onClosed'),
    children: (
      <Card clickable padding="lg" variant="neutral">
        <Text as="p" align="center">
          Right-click here, press Shift+F10 when the card has the focus, or
          press and hold it on a touch screen.
        </Text>
      </Card>
    ),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Rows: Story = {
  name: 'Content / Rows of a list',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each row has its own menu, and its `onSelected` knows the file. A button of the row opens the same actions with a DropdownMenu, so they are visible and reachable without knowing about the right click.',
      },
    },
  },
  render: () => <FileRows />,
};
export const Table: Story = {
  name: 'Content / Rows of a table',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The rows of a table cannot sit inside another element: here one menu goes around the table, and `onOpened` gives the element under the pointer, or the one that has the focus, from which the application finds the row.',
      },
    },
  },
  render: () => <FileTable />,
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
  render: () => (
    <div dir="rtl" lang="ar">
      <ContextMenu items={rtlActions} ariaLabel="إجراءات">
        <Card clickable padding="lg" variant="neutral">
          <Text as="p" align="center">
            انقر بزر الفأرة الأيمن هنا
          </Text>
        </Card>
      </ContextMenu>
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The context menu is the menu of DropdownMenu: the same items, keys and roles. It opens at the pointer with the right button, below the focused element with Shift+F10 or the Menu key (then on its first item), and at the finger with a long press; Shift with the right button keeps the menu of the browser. Escape closes it and gives the focus back to the element that had it. Nothing tells a screen reader that an area has a context menu, so the area should hold an element that takes the focus, its actions should be reachable another way too (a button that opens the same menu, as in the rows of a list), and the menu needs a name with `ariaLabel`, since no button names it.',
      },
    },
  },
};
