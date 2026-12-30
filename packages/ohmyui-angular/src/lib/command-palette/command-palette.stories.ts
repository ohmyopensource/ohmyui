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
 * @file command-palette.stories.ts
 * @description Storybook stories of CommandPaletteComponent: the playground
 * with a button and the shortcut, the open palette, the colors, the sizes,
 * the recent commands, the pages of commands, the loading and empty
 * palette and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  LucideBell,
  LucideBookOpen,
  LucideCalendar,
  LucideClipboardList,
  LucideFileText,
  LucideGraduationCap,
  LucideLanguages,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideMessageSquarePlus,
  LucideMonitor,
  LucideMoon,
  LucidePalette,
  LucideSun,
  LucideUpload,
  LucideUser,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { CommandPaletteComponent } from './command-palette';
import type {
  CommandPaletteItem,
  CommandPaletteSelection,
  CommandPaletteVariant,
} from './command-palette';
import { CommandPaletteTriggerDirective } from './command-palette-trigger';
import { KbdComponent } from '../kbd/kbd';

const TRIGGER_STYLES = `
  .story-search {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    min-width: 260px;
    padding: 8px 10px 8px 14px;
    border: 1px solid var(--ohmyui-color-border-control);
    border-radius: var(--ohmyui-radius-md);
    background: var(--ohmyui-color-surface-default);
    color: var(--ohmyui-color-text-subtle);
    font: inherit;
    cursor: pointer;
  }
  .story-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
`;

const variants: CommandPaletteVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const commands: CommandPaletteItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Pages',
    icon: LucideLayoutDashboard.icon,
    shortcut: 'Alt+1',
  },
  {
    id: 'courses',
    label: 'Courses',
    group: 'Pages',
    icon: LucideBookOpen.icon,
    keywords: ['lessons', 'subjects'],
    shortcut: 'Alt+2',
  },
  {
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    icon: LucideGraduationCap.icon,
    description: 'Booked and passed exams',
    keywords: ['tests', 'grades'],
    shortcut: 'Alt+3',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    group: 'Pages',
    icon: LucideCalendar.icon,
    keywords: ['timetable', 'schedule'],
  },
  {
    id: 'new-message',
    label: 'New message',
    group: 'Actions',
    icon: LucideMessageSquarePlus.icon,
    keywords: ['chat', 'write'],
    shortcut: 'Ctrl+M',
  },
  {
    id: 'upload',
    label: 'Upload a file',
    group: 'Actions',
    icon: LucideUpload.icon,
    shortcut: 'Ctrl+U',
  },
  {
    id: 'book-exam',
    label: 'Book an exam',
    group: 'Actions',
    icon: LucideClipboardList.icon,
    description: 'Choose the course and the date',
  },
  {
    id: 'export-grades',
    label: 'Export grades',
    group: 'Actions',
    icon: LucideFileText.icon,
    description: 'Available at the end of the term',
    disabled: true,
  },
  {
    id: 'theme',
    label: 'Change theme',
    group: 'Settings',
    icon: LucidePalette.icon,
    keywords: ['appearance', 'mode'],
    placeholder: 'Choose a theme…',
    children: [
      { id: 'theme-light', label: 'Light', icon: LucideSun.icon },
      { id: 'theme-dark', label: 'Dark', icon: LucideMoon.icon },
      {
        id: 'theme-system',
        label: 'System',
        icon: LucideMonitor.icon,
        description: 'Follow the device',
      },
    ],
  },
  {
    id: 'language',
    label: 'Change language',
    group: 'Settings',
    icon: LucideLanguages.icon,
    placeholder: 'Choose a language…',
    children: [
      { id: 'language-en', label: 'English' },
      { id: 'language-it', label: 'Italiano' },
    ],
  },
  {
    id: 'notifications',
    label: 'Notification settings',
    group: 'Settings',
    icon: LucideBell.icon,
  },
  { id: 'profile', label: 'Profile', group: 'Account', icon: LucideUser.icon },
  {
    id: 'sign-out',
    label: 'Sign out',
    group: 'Account',
    icon: LucideLogOut.icon,
  },
];

/** Recent commands with the chosen one first, at most five. */
function remember(
  recent: string[],
  selection: CommandPaletteSelection,
): string[] {
  const key = selection.item.id ?? selection.item.label;
  return [key, ...recent.filter((entry) => entry !== key)].slice(0, 5);
}

const meta: Meta<CommandPaletteComponent> = {
  title: 'Components/CommandPalette',
  component: CommandPaletteComponent,
  decorators: [
    moduleMetadata({
      imports: [CommandPaletteTriggerDirective, KbdComponent],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    filter: { control: 'select', options: ['contains', 'none'] },
    hotkey: { control: 'text' },
    placeholder: { control: 'text' },
    ariaLabel: { control: 'text' },
    visible: { control: 'boolean' },
    loading: { control: 'boolean' },
    closeOnSelect: { control: 'boolean' },
    showHints: { control: 'boolean' },
    recentLimit: { control: 'number' },
    commands: { control: 'object' },
    recent: { control: 'object' },
    selected: { action: 'selected' },
    searchChange: { action: 'searchChange' },
    visibleChange: { action: 'visibleChange' },
  },
  args: {
    commands,
    recent: ['exams', 'theme-dark'],
    recentLimit: 5,
    filter: 'contains',
    loading: false,
    hotkey: 'mod+k',
    visible: false,
    placeholder: '',
    ariaLabel: '',
    closeOnSelect: true,
    showHints: true,
    variant: 'primary',
    size: 'md',
    selected: fn(),
    searchChange: fn(),
    visibleChange: fn(),
  },
  render: (args) => ({
    props: { ...args, chosen: '' },
    styles: [TRIGGER_STYLES],
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <button
          type="button"
          class="story-search"
          [ohmyuiCommandPaletteTrigger]="palette"
        >
          <span>Search…</span>
          <ohmyui-kbd size="xs" [keys]="palette.hotkeyKeys" />
        </button>
        <code>chosen: {{ chosen || 'none' }}</code>
      </div>
      <ohmyui-command-palette
        #palette
        [commands]="commands" [recent]="recent" [recentLimit]="recentLimit"
        [filter]="filter" [loading]="loading" [hotkey]="hotkey"
        [visible]="visible" [placeholder]="placeholder"
        [ariaLabel]="ariaLabel" [closeOnSelect]="closeOnSelect"
        [showHints]="showHints" [variant]="variant" [size]="size"
        (selected)="chosen = $event.item.label; selected($event)"
        (searchChange)="searchChange($event)"
        (visibleChange)="visibleChange($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<CommandPaletteComponent>;

/* Playground */
export const Playground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Press Ctrl+K, or Cmd+K on a Mac, anywhere in the page, or press the button. Type to find a command: "dark" finds "Change theme / Dark", "grades" finds "Exams" by its keywords.',
      },
    },
  },
};

export const Open: Story = {
  name: 'Default / Open',
  args: { visible: true },
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color shows on the highlighted command, with its bar and its icon, on the line under the field and on the button of a page.',
      },
    },
  },
  render: () => ({
    props: { variants, commands },
    styles: [TRIGGER_STYLES],
    template: `
      <div class="story-row">
        @for (variant of variants; track variant) {
          <span>
            <button
              type="button"
              class="story-search"
              [ohmyuiCommandPaletteTrigger]="palette"
            >
              {{ variant }}
            </button>
            <ohmyui-command-palette
              #palette
              [commands]="commands"
              [hotkey]="null"
              [variant]="variant"
            />
          </span>
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'At most 480, 640 or 800 pixels wide, with the text, the rows and the icons in three sizes; on narrow screens the palette takes the width of the screen.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], commands },
    styles: [TRIGGER_STYLES],
    template: `
      <div class="story-row">
        @for (size of sizes; track size) {
          <span>
            <button
              type="button"
              class="story-search"
              [ohmyuiCommandPaletteTrigger]="palette"
            >
              Size {{ size }}
            </button>
            <ohmyui-command-palette
              #palette
              [commands]="commands"
              [hotkey]="null"
              [size]="size"
            />
          </span>
        }
      </div>
    `,
  }),
};

/* Behavior */
export const Recent: Story = {
  name: 'Behavior / Recent commands',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The application keeps the keys of the chosen commands in `recent`, the most recent first; with an empty field the palette shows them first, also the commands of a page, with the page before their name. Here each choice moves to the top.',
      },
    },
  },
  render: () => ({
    props: { commands, recent: ['calendar'], remember },
    styles: [TRIGGER_STYLES],
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <button
          type="button"
          class="story-search"
          [ohmyuiCommandPaletteTrigger]="palette"
        >
          <span>Search…</span>
          <ohmyui-kbd size="xs" [keys]="palette.hotkeyKeys" />
        </button>
        <code>recent: {{ recent.join(', ') }}</code>
      </div>
      <ohmyui-command-palette
        #palette
        [commands]="commands"
        [recent]="recent"
        (selected)="recent = remember(recent, $event)"
      />
    `,
  }),
};

export const Pages: Story = {
  name: 'Behavior / Pages of commands',
  args: { visible: true, recent: [] },
  parameters: {
    docs: {
      description: {
        story:
          'A command with `children`, such as "Change theme", shows an arrow and opens a page with its commands, and its `placeholder` in the field. Escape, Backspace in the empty field or the button of the page go back. From the first page, typing also finds the commands of the pages, with the page before their name.',
      },
    },
  },
};

/* States */
export const Loading: Story = {
  name: 'States / Loading',
  args: { visible: true, commands: [], recent: [], loading: true },
  parameters: {
    docs: {
      description: {
        story:
          'With `filter="none"` the application filters the commands itself, for example on a server, after `searchChange`; `loading` shows a row while they arrive and marks the list as busy.',
      },
    },
  },
};

export const Empty: Story = {
  name: 'States / No commands',
  args: { visible: true, commands: [], recent: [] },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Command palette dialog',
  args: { visible: true },
  parameters: {
    docs: {
      description: {
        story:
          'The palette is a native modal dialog named "Command palette": the rest of the page is inert while it is open, and the focus goes back where it was when it closes. The button with `[ohmyuiCommandPaletteTrigger]` has `aria-haspopup="dialog"`, `aria-expanded` and the shortcut in `aria-keyshortcuts`. The field is a combobox that controls the list of commands with `aria-activedescendant`, so the focus stays in the field while the arrows move through the commands; the groups are named groups, a disabled command has `aria-disabled` and the arrows skip it, and a command that opens a page says "more commands". A live region says how many commands match once the user stops typing, and the page that opens. Enter chooses, Escape goes back a page or closes, Backspace in the empty field goes back. The keys at the bottom are only shown, and hidden on touch screens.',
      },
    },
  },
};
