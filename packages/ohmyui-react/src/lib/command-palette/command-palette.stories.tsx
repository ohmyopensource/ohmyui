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
 * @file command-palette.stories.tsx
 * @description Storybook stories of CommandPalette: the playground with a
 * button and the shortcut, the open palette, the colors, the sizes, the recent
 * commands, the pages of commands, a search done elsewhere, the loading and
 * empty palette and accessibility.
 */

import { useRef, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  FileText,
  GraduationCap,
  Languages,
  LayoutDashboard,
  LogOut,
  MessageSquarePlus,
  Monitor,
  Moon,
  Palette,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiKbd } from '../kbd/kbd.js';
import {
  OhmyuiCommandPalette,
  type OhmyuiCommandPaletteItem,
  type OhmyuiCommandPaletteProps,
  type OhmyuiCommandPaletteSelection,
  type OhmyuiCommandPaletteSize,
  type OhmyuiCommandPaletteVariant,
} from './command-palette.js';
import { useOhmyuiHotkeyKeys } from './hotkey-keys.js';

const variants: OhmyuiCommandPaletteVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiCommandPaletteSize[] = ['sm', 'md', 'lg'];

const commands: OhmyuiCommandPaletteItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Pages',
    icon: <LayoutDashboard />,
    shortcut: 'Alt+1',
  },
  {
    id: 'courses',
    label: 'Courses',
    group: 'Pages',
    icon: <BookOpen />,
    keywords: ['lessons', 'subjects'],
    shortcut: 'Alt+2',
  },
  {
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    icon: <GraduationCap />,
    description: 'Booked and passed exams',
    keywords: ['tests', 'grades'],
    shortcut: 'Alt+3',
  },
  {
    id: 'calendar',
    label: 'Calendar',
    group: 'Pages',
    icon: <Calendar />,
    keywords: ['timetable', 'schedule'],
  },
  {
    id: 'new-message',
    label: 'New message',
    group: 'Actions',
    icon: <MessageSquarePlus />,
    keywords: ['chat', 'write'],
    shortcut: 'Ctrl+M',
  },
  {
    id: 'upload',
    label: 'Upload a file',
    group: 'Actions',
    icon: <Upload />,
    shortcut: 'Ctrl+U',
  },
  {
    id: 'book-exam',
    label: 'Book an exam',
    group: 'Actions',
    icon: <ClipboardList />,
    description: 'Choose the course and the date',
  },
  {
    id: 'export-grades',
    label: 'Export grades',
    group: 'Actions',
    icon: <FileText />,
    description: 'Available at the end of the term',
    disabled: true,
  },
  {
    id: 'theme',
    label: 'Change theme',
    group: 'Settings',
    icon: <Palette />,
    keywords: ['appearance', 'mode'],
    placeholder: 'Choose a theme…',
    children: [
      { id: 'theme-light', label: 'Light', icon: <Sun /> },
      { id: 'theme-dark', label: 'Dark', icon: <Moon /> },
      {
        id: 'theme-system',
        label: 'System',
        icon: <Monitor />,
        description: 'Follow the device',
      },
    ],
  },
  {
    id: 'language',
    label: 'Change language',
    group: 'Settings',
    icon: <Languages />,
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
    icon: <Bell />,
  },
  { id: 'profile', label: 'Profile', group: 'Account', icon: <User /> },
  { id: 'sign-out', label: 'Sign out', group: 'Account', icon: <LogOut /> },
];

/** Students that a server would search. */
const students = [
  'Anna Bianchi',
  'Giulia Neri',
  'Luca Gialli',
  'Marco Verdi',
  'Sara Rossi',
];

const row: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 12 };
const column: CSSProperties = {
  display: 'grid',
  gap: 16,
  justifyItems: 'start',
};
const searchBox: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 24,
  minWidth: 260,
  padding: '8px 10px 8px 14px',
  border: '1px solid var(--ohmyui-color-border-control)',
  borderRadius: 'var(--ohmyui-radius-md)',
  background: 'var(--ohmyui-color-surface-default)',
  color: 'var(--ohmyui-color-text-subtle)',
  font: 'inherit',
  cursor: 'pointer',
};

/** A palette that opens from a search box with the keys of the shortcut. */
function SearchPalette({ hotkey, ...props }: OhmyuiCommandPaletteProps) {
  const keys = useOhmyuiHotkeyKeys(hotkey);
  return (
    <OhmyuiCommandPalette
      {...props}
      hotkey={hotkey}
      trigger={
        <button type="button" style={searchBox}>
          <span>Search…</span>
          <OhmyuiKbd size="xs" keys={keys} />
        </button>
      }
    />
  );
}

/** A palette that shows the last command chosen. */
function PlaygroundExample({
  onSelected,
  ...props
}: OhmyuiCommandPaletteProps) {
  const [chosen, setChosen] = useState('none');
  return (
    <div style={column}>
      <SearchPalette
        {...props}
        onSelected={(selection) => {
          setChosen(selection.item.label);
          onSelected?.(selection);
        }}
      />
      <code>{`chosen: ${chosen}`}</code>
    </div>
  );
}

/** Keeps the keys of the chosen commands, the last one first. */
function RecentExample() {
  const [recent, setRecent] = useState(['calendar']);

  /** Moves the key of the chosen command to the top. */
  function remember({ item }: OhmyuiCommandPaletteSelection): void {
    const key = item.id ?? item.label;
    setRecent([key, ...recent.filter((other) => other !== key)].slice(0, 5));
  }

  return (
    <div style={column}>
      <SearchPalette
        commands={commands}
        recent={recent}
        onSelected={remember}
      />
      <code>{`recent: ${recent.join(', ')}`}</code>
    </div>
  );
}

/** Finds the students as a server does, after a while. */
function ServerExample() {
  const [found, setFound] = useState(students);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  /** Asks for the students whose name has the text. */
  function search(text: string): void {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => {
      const term = text.trim().toLowerCase();
      setFound(students.filter((name) => name.toLowerCase().includes(term)));
      setLoading(false);
    }, 600);
  }

  return (
    <OhmyuiCommandPalette
      trigger={<OhmyuiButton label="Find a student" />}
      hotkey={null}
      filter="none"
      placeholder="Name of the student…"
      ariaLabel="Students"
      commands={
        loading ? [] : found.map((label) => ({ label, icon: <User /> }))
      }
      loading={loading}
      onSearchChange={search}
      onSelected={action('onSelected')}
    />
  );
}

const meta: Meta<typeof OhmyuiCommandPalette> = {
  title: 'Components/CommandPalette',
  component: OhmyuiCommandPalette,
  parameters: {
    docs: { story: { inline: false, iframeHeight: 640 } },
  },
  argTypes: {
    trigger: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    filter: { control: 'select', options: ['contains', 'none'] },
    hotkey: { control: 'text' },
    visible: { control: false },
    defaultVisible: { control: false },
    commands: { control: false },
  },
  args: {
    commands,
    recent: ['exams', 'theme-dark'],
    recentLimit: 5,
    filter: 'contains',
    loading: false,
    hotkey: 'mod+k',
    placeholder: '',
    ariaLabel: '',
    closeOnSelect: true,
    showHints: true,
    variant: 'primary',
    size: 'md',
    onSelected: action('onSelected'),
    onSearchChange: action('onSearchChange'),
    onVisibleChange: action('onVisibleChange'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => <PlaygroundExample {...args} />,
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Press Ctrl+K, or Cmd+K on a Mac, anywhere in the page, or press the button. Type to find a command: "dark" finds "Change theme / Dark", "grades" finds "Exams" by its keywords. `useOhmyuiHotkeyKeys` gives the keys shown in the button.',
      },
    },
  },
};

export const Open: Story = {
  name: 'Default / Open',
  args: { defaultVisible: true },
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
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <OhmyuiCommandPalette
          key={variant}
          trigger={<OhmyuiButton variant="outline" label={variant} />}
          commands={commands}
          hotkey={null}
          variant={variant}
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
          'At most 480, 640 or 800 pixels wide, with the text, the rows and the icons in three sizes; on narrow screens the palette takes the width of the screen.',
      },
    },
  },
  render: () => (
    <div style={row}>
      {sizes.map((size) => (
        <OhmyuiCommandPalette
          key={size}
          trigger={<OhmyuiButton variant="outline" label={`Size ${size}`} />}
          commands={commands}
          hotkey={null}
          size={size}
        />
      ))}
    </div>
  ),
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
  render: () => <RecentExample />,
};

export const Pages: Story = {
  name: 'Behavior / Pages of commands',
  args: { defaultVisible: true, recent: [] },
  parameters: {
    docs: {
      description: {
        story:
          'A command with `children`, such as "Change theme", shows an arrow and opens a page with its commands, and its `placeholder` in the field. Escape, Backspace in the empty field or the button of the page go back. From the first page, typing also finds the commands of the pages, with the page before their name.',
      },
    },
  },
};

export const FilteredElsewhere: Story = {
  name: 'Behavior / Filtered elsewhere',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `filter="none"` the application finds the commands itself, for example on a server, after `onSearchChange`, and sets `loading` while they arrive. The palette passes an empty text when it closes, so the next time it opens with all of them.',
      },
    },
  },
  render: () => <ServerExample />,
};

/* States */
export const Loading: Story = {
  name: 'States / Loading',
  args: { defaultVisible: true, commands: [], recent: [], loading: true },
  parameters: {
    docs: {
      description: {
        story:
          '`loading` shows a row while the commands arrive and marks the list as busy.',
      },
    },
  },
};

export const Empty: Story = {
  name: 'States / No commands',
  args: { defaultVisible: true, commands: [], recent: [] },
};

/* Accessibility */
export const Accessibility: Story = {
  args: { defaultVisible: true },
  parameters: {
    docs: {
      description: {
        story:
          'A native modal dialog named "Command palette": the rest of the page is inert while it is open, and the focus goes back where it was when it closes. The `trigger` has `aria-haspopup="dialog"`, `aria-expanded` and the shortcut in `aria-keyshortcuts`. The field is a combobox that controls the list of commands with `aria-activedescendant`, so the focus stays in the field while the arrows move through the commands; the groups are named groups, a disabled command has `aria-disabled` and the arrows skip it, and a command that opens a page says "more commands". A live region says how many commands match once the user stops typing, and the page that opens. Enter chooses, Escape goes back a page or closes, Backspace in the empty field goes back. The keys at the bottom are only shown, and hidden on touch screens.',
      },
    },
  },
};
