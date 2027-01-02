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
 * @file virtual-list.stories.tsx
 * @description Storybook stories of VirtualList: 10,000 rows, rows of different
 * heights, a chat that stays at the end and loads older messages, rows that
 * load at the end, scrolling to a row, empty state, a right-to-left page,
 * colors and accessibility.
 */

import { useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiAvatar } from '../avatar/avatar.js';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiVirtualList,
  type OhmyuiVirtualListHandle,
  type OhmyuiVirtualListVariant,
} from './virtual-list.js';

interface Student {
  id: number;
  name: string;
  course: string;
}

interface Message {
  id: number;
  author: string;
  text: string;
  mine: boolean;
}

const variants: OhmyuiVirtualListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const names = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Katherine Johnson',
  'Dennis Ritchie',
  'Barbara Liskov',
];
const courses = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Software Engineering',
];
const sentences = [
  'Did you see the new timetable?',
  'Yes, the lab moved to room 4.',
  'Can you share the notes of the last lesson? I missed the part about the scheduler and the examples of the exercises.',
  'Sure.',
  'The exam is on Thursday at 9. Bring your student card, a pen and the printed form: without the form the professor cannot record the grade.',
  'Thanks!',
  'Anyone for the study group tomorrow afternoon?',
];

/** Students from a number on. */
const students = (count: number, from = 0): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    name: `${names[(from + i) % names.length]} ${from + i + 1}`,
    course: courses[(from + i) % courses.length],
  }));

/** Messages from a number on, below zero for the older ones. */
const messages = (count: number, from = 0): Message[] =>
  Array.from({ length: count }, (_, i) => {
    const number = Math.abs(from + i);
    return {
      id: from + i,
      author: names[number % 3],
      text: sentences[number % sentences.length],
      mine: number % 3 === 0,
    };
  });

const manyStudents = students(10000);
const manyMessages = messages(5000);
const fewStudents = students(3);

const rowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '10px 16px',
  borderBottom: '1px solid var(--ohmyui-color-border-default)',
};

/** Row with the name of a student and a text at the end. */
const studentRow = (name: string, end: ReactNode) => (
  <div style={rowStyle}>
    <strong style={{ flex: 1 }}>{name}</strong>
    <span>{end}</span>
  </div>
);

/** Bubble of a message, at the end of the row for the ones of the user. */
function renderMessage({ author, text, mine }: Message) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: mine ? 'flex-end' : 'flex-start',
        padding: '6px 12px',
      }}
    >
      <div
        style={{
          maxWidth: '75%',
          padding: '8px 12px',
          borderRadius: 10,
          background: mine
            ? 'var(--ohmyui-color-primary-strong)'
            : 'var(--ohmyui-color-surface-subtle)',
          color: mine ? 'var(--ohmyui-color-primary-on-strong)' : undefined,
        }}
      >
        <strong style={{ display: 'block', fontSize: 13 }}>{author}</strong>
        {text}
      </div>
    </div>
  );
}

/** A chat that stays at the end and loads older messages. */
function ChatExample() {
  const list = useRef<OhmyuiVirtualListHandle>(null);
  const [items, setItems] = useState(() => messages(40));
  const [loadsOlder, setLoadsOlder] = useState(false);

  /** Adds twenty older messages above, after a while. */
  function loadOlder(): void {
    if (loadsOlder || items[0].id <= -200) return;
    setLoadsOlder(true);
    setTimeout(() => {
      setItems((current) => [...messages(20, current[0].id - 20), ...current]);
      setLoadsOlder(false);
    }, 600);
  }

  /** Adds a message of the user. */
  function send(): void {
    setItems((current) => {
      const id = current[current.length - 1].id + 1;
      const text = sentences[id % sentences.length];
      return [...current, { id, author: names[0], text, mine: true }];
    });
  }

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
      <OhmyuiVirtualList
        handleRef={list}
        ariaLabel="Messages"
        height="360px"
        items={items}
        itemSize={64}
        stickToEnd
        framed
        renderItem={renderMessage}
        onStartReached={loadOlder}
      />
      <div style={{ display: 'flex', gap: 8 }}>
        <OhmyuiButton size="sm" label="Send a message" onClicked={send} />
        <OhmyuiButton
          size="sm"
          variant="outline"
          label="Back to the end"
          onClicked={() => list.current?.scrollToEnd('smooth')}
        />
      </div>
      <OhmyuiText as="p" variant="body-sm" color="muted">
        {loadsOlder
          ? 'Loading older messages…'
          : `${items.length} messages. Scroll up to load older ones.`}
      </OhmyuiText>
    </div>
  );
}

/** Rows that load when the end comes into view. */
function InfiniteExample() {
  const [items, setItems] = useState(() => students(30));
  const [loading, setLoading] = useState(false);

  /** Adds thirty students, after a while. */
  function loadMore(): void {
    if (loading || items.length >= 300) return;
    setLoading(true);
    setTimeout(() => {
      setItems((current) => [...current, ...students(30, current.length)]);
      setLoading(false);
    }, 800);
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <OhmyuiVirtualList
        ariaLabel="Students"
        height="360px"
        items={items}
        loading={loading}
        framed
        renderItem={({ name, course }) => studentRow(name, course)}
        onEndReached={loadMore}
      />
    </div>
  );
}

/** Buttons that scroll to a row. */
function ScrollToExample() {
  const list = useRef<OhmyuiVirtualListHandle>(null);
  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <OhmyuiButton
          size="sm"
          variant="outline"
          label="Row 1"
          onClicked={() => list.current?.scrollToIndex(0, 'start')}
        />
        <OhmyuiButton
          size="sm"
          variant="outline"
          label="Row 5,000 in the middle"
          onClicked={() => list.current?.scrollToIndex(4999, 'center')}
        />
        <OhmyuiButton
          size="sm"
          variant="outline"
          label="Last row"
          onClicked={() => list.current?.scrollToEnd()}
        />
      </div>
      <OhmyuiVirtualList
        handleRef={list}
        ariaLabel="Students"
        height="320px"
        items={manyStudents}
        framed
        renderItem={({ name }, index) => studentRow(name, `#${index + 1}`)}
      />
    </div>
  );
}

const meta: Meta<typeof OhmyuiVirtualList<Student>> = {
  title: 'Components/VirtualList',
  component: OhmyuiVirtualList,
  argTypes: {
    items: { control: false },
    itemKey: { control: false },
    renderItem: { control: false },
    emptyIcon: { control: false },
    emptyActions: { control: false },
    handleRef: { control: false },
    variant: { control: 'select', options: variants },
  },
  args: {
    items: manyStudents,
    itemSize: 64,
    height: '360px',
    overscan: 4,
    threshold: 5,
    stickToEnd: false,
    loading: false,
    emptyTitle: '',
    emptyDescription: '',
    variant: 'primary',
    framed: true,
    ariaLabel: 'Students',
    renderItem: ({ name, course }, index) => (
      <div style={rowStyle}>
        <OhmyuiAvatar size="sm" name={name} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <strong style={{ display: 'block' }}>{name}</strong>
          <span style={{ fontSize: 13 }}>{course}</span>
        </span>
        <span style={{ fontSize: 13 }}>#{index + 1}</span>
      </div>
    ),
    onRangeChange: action('onRangeChange'),
    onStartReached: action('onStartReached'),
    onEndReached: action('onEndReached'),
  },
  render: (args) => (
    <div style={{ maxWidth: 520 }}>
      <OhmyuiVirtualList {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Heights: Story = {
  name: 'Content / Rows of different heights',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each row is measured as it is drawn, so rows can have any height; `itemSize` only counts until the first rows are measured, then the rows not measured yet take their average. Rows above the view that change height do not move the rows in view.',
      },
    },
  },
  render: () => (
    <div style={{ maxWidth: 520 }}>
      <OhmyuiVirtualList
        ariaLabel="Messages"
        height="360px"
        items={manyMessages}
        itemSize={64}
        framed
        renderItem={({ text }, index) => (
          <div style={{ ...rowStyle, alignItems: 'flex-start' }}>
            <strong style={{ flex: 'none', width: '3.5em' }}>
              #{index + 1}
            </strong>
            <span>{text}</span>
          </div>
        )}
      />
    </div>
  ),
};
export const Chat: Story = {
  name: 'Content / Chat',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `stickToEnd` the list starts at the end and stays there when messages arrive, unless the user scrolled up. `onStartReached` loads older messages, which are added above without moving the messages in view. `scrollToEnd()` of `handleRef` goes back to the last message.',
      },
    },
  },
  render: () => <ChatExample />,
};
export const Infinite: Story = {
  name: 'Content / Loading more',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`onEndReached` is called when the end comes within `threshold` rows of the view, once for each number of rows; with `loading` a row with a spinner follows the last one and screen readers hear "Loading more items".',
      },
    },
  },
  render: () => <InfiniteExample />,
};
export const ScrollTo: Story = {
  name: 'Content / Scroll to a row',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`handleRef` gives the functions that scroll: `scrollToIndex(index, align, behavior)` goes to a row, at the `start`, `center` or `end` of the view, or with the least scrolling (`auto`); `scrollToEnd(behavior)` to the last one.',
      },
    },
  },
  render: () => <ScrollToExample />,
};
export const Empty: Story = {
  name: 'Content / Empty',
  parameters: {
    docs: {
      description: {
        story:
          'Without items an empty state takes the place of the list, with `emptyTitle`, `emptyDescription`, `emptyIcon` and `emptyActions`.',
      },
    },
  },
  args: {
    items: [],
    emptyTitle: 'No students',
    emptyDescription: 'Students appear here after they enroll.',
    emptyActions: <OhmyuiButton size="sm" label="Enroll a student" />,
  },
};
export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" style={{ maxWidth: 520 }}>
      <OhmyuiVirtualList
        ariaLabel="Students"
        height="280px"
        items={manyStudents}
        framed
        renderItem={({ name, course }) => studentRow(name, course)}
      />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color is the one of the focus of the list, of the spinner of the rows that load and of the empty state.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: 24,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiVirtualList
          key={variant}
          height="220px"
          ariaLabel={variant}
          variant={variant}
          items={fewStudents}
          loading
          framed
          renderItem={({ name }) => <div style={rowStyle}>{name}</div>}
        />
      ))}
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The list is a `role="list"` named by `ariaLabel`; each row drawn is a `listitem` with `aria-posinset` and `aria-setsize`, so screen readers say "item 4,821 of 10,000" even if only a few rows exist. The list takes the focus to scroll with the keyboard; a row with the focus stays drawn when it leaves the view. While `loading` the list is `aria-busy` and a live region says "Loading more items".',
      },
    },
  },
};
