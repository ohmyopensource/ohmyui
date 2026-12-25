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
 * @file conversation-item.stories.tsx
 * @description Storybook stories of ConversationItem: a list of chats, an inbox
 * with the list, a thread and a composer, the colors, the sizes and
 * accessibility. The times are counted from the moment Storybook opens.
 */

import { useRef, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import type { AvatarDotStatus } from '../avatar/avatar.js';
import {
  ChatComposer,
  type ChatComposerMessage,
} from '../chat-composer/chat-composer.js';
import {
  ChatThread,
  type ChatThreadMessage,
} from '../chat-thread/chat-thread.js';
import {
  ConversationItem,
  type ConversationItemProps,
  type ConversationItemSize,
  type ConversationItemVariant,
} from './conversation-item.js';

const variants: ConversationItemVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: ConversationItemSize[] = ['sm', 'md', 'lg'];
const presences: AvatarDotStatus[] = [
  'none',
  'online',
  'offline',
  'busy',
  'away',
];

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const now = Date.now();

/** A conversation of the list. */
interface Chat extends ConversationItemProps {
  id: string;
  name: string;
  preview: string;
  time: number;
}

/** Conversations of a student. */
const chats: Chat[] = [
  {
    id: 'anna',
    name: 'Anna Bianchi',
    presence: 'online',
    preview: 'See you at the library at 3!',
    time: now - 4 * MINUTE,
    unread: 2,
  },
  {
    id: 'course',
    name: 'Algorithms 2026',
    preview: 'The exam results are online.',
    previewAuthor: 'Prof. Rossi',
    time: now - 50 * MINUTE,
    unread: 14,
  },
  {
    id: 'marco',
    name: 'Marco Verdi',
    presence: 'away',
    preview: 'Thanks for the notes!',
    outgoing: true,
    time: now - DAY,
    typing: true,
  },
  {
    id: 'lab',
    name: 'Lab group B',
    preview: 'Who brings the projector?',
    previewAuthor: 'Giulia',
    time: now - 3 * DAY,
    unread: 5,
    muted: true,
  },
  {
    id: 'tutor',
    name: 'Tutor office',
    presence: 'busy',
    preview: 'Your appointment is confirmed.',
    time: now - 40 * DAY,
  },
];

const list: CSSProperties = {
  display: 'grid',
  gap: 2,
  maxWidth: 360,
  margin: 0,
  padding: 0,
  listStyle: 'none',
};

/** The last message of a conversation when the story opens. */
function lastMessage(chat: Chat): ChatThreadMessage {
  return {
    id: `${chat.id}-0`,
    author: chat.outgoing ? undefined : (chat.previewAuthor ?? chat.name),
    direction: chat.outgoing ? 'outgoing' : 'incoming',
    text: chat.preview,
    time: chat.time,
    status: chat.outgoing ? 'read' : null,
  };
}

/** An inbox: the list of chats, the open thread and the composer. */
function InboxExample() {
  const [items, setItems] = useState(chats);
  const [open, setOpen] = useState('anna');
  const [threads, setThreads] = useState<Record<string, ChatThreadMessage[]>>(
    () =>
      Object.fromEntries(chats.map((chat) => [chat.id, [lastMessage(chat)]])),
  );
  const nextId = useRef(1);
  const title = items.find(({ id }) => id === open)?.name ?? '';

  /** Opens a conversation and clears its count. */
  function choose(id: string): void {
    setOpen(id);
    setItems(
      items.map((item) => (item.id === id ? { ...item, unread: 0 } : item)),
    );
  }

  /** Adds the message to the thread and moves the conversation to the top. */
  function send({ text }: ChatComposerMessage): void {
    const time = Date.now();
    const id = `${open}-${nextId.current}`;
    nextId.current += 1;
    setThreads({
      ...threads,
      [open]: [
        ...threads[open],
        { id, direction: 'outgoing', text, time, status: 'sent' },
      ],
    });
    const sent = { preview: text, outgoing: true, typing: false, time };
    setItems([
      ...items
        .filter((item) => item.id === open)
        .map((item) => ({ ...item, ...sent })),
      ...items.filter((item) => item.id !== open),
    ]);
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(220px, 300px) minmax(0, 1fr)',
        gap: 12,
        maxWidth: 900,
        padding: 8,
        border: '1px solid var(--ohmyui-color-border-default)',
        borderRadius: 16,
        background: 'var(--ohmyui-color-surface-subtle)',
      }}
    >
      <nav aria-label="Chats">
        <ul style={list}>
          {items.map(({ id, ...item }) => (
            <li key={id}>
              <ConversationItem
                {...item}
                active={id === open}
                onClicked={() => choose(id)}
              />
            </li>
          ))}
        </ul>
      </nav>
      <section
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          minWidth: 0,
        }}
      >
        <ChatThread
          height="320px"
          ariaLabel={`Chat with ${title}`}
          messages={threads[open]}
        />
        <ChatComposer key={open} label={`Message to ${title}`} onSent={send} />
      </section>
    </div>
  );
}

const meta: Meta<typeof ConversationItem> = {
  title: 'Components/ConversationItem',
  component: ConversationItem,
  argTypes: {
    presence: { control: 'select', options: presences },
    time: { control: 'date' },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    name: 'Anna Bianchi',
    avatar: '',
    presence: 'online',
    preview: 'See you at the library at 3!',
    previewAuthor: '',
    outgoing: false,
    time: now - 4 * MINUTE,
    unread: 2,
    muted: false,
    typing: false,
    active: false,
    href: '',
    external: false,
    variant: 'primary',
    size: 'md',
    onClicked: action('onClicked'),
  },
  render: (args) => (
    <ul style={list}>
      <li>
        <ConversationItem {...args} />
      </li>
    </ul>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const ListOfChats: Story = {
  name: 'Content / List of chats',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Unread conversations have a bold name, a colored time and a count; the last message shows its author in a group, or "You"; who is writing replaces it; a muted conversation has a grey count. Times get shorter as they get older: the hour today, "Yesterday", the weekday, then the date.',
      },
    },
  },
  render: () => (
    <ul style={list}>
      {chats.map(({ id, ...chat }, index) => (
        <li key={id}>
          <ConversationItem {...chat} active={index === 0} />
        </li>
      ))}
    </ul>
  ),
};
export const Inbox: Story = {
  name: 'Content / Inbox',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A list of ConversationItems in a navigation landmark, next to a ChatThread and a ChatComposer: a click opens a conversation and clears its count; a message sent moves the conversation to the top.',
      },
    },
  },
  render: () => <InboxExample />,
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <ul style={list}>
      {variants.map((variant, index) => (
        <li key={variant}>
          <ConversationItem
            variant={variant}
            name={`Anna, ${variant}`}
            preview="See you at 3!"
            time={now - 4 * MINUTE}
            unread={3}
            active={index === 0}
          />
        </li>
      ))}
    </ul>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <ul style={list}>
      {sizes.map((size) => (
        <li key={size}>
          <ConversationItem
            size={size}
            name={`Anna, ${size}`}
            presence="online"
            preview="See you at 3!"
            time={now - 4 * MINUTE}
            unread={1}
          />
        </li>
      ))}
    </ul>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A button, or a link with `href`, read as one text: the name, the presence, the time, the author and the last message, "muted" and the unread messages ("2 unread messages"). The avatar is hidden, as the name is read. The open conversation has `aria-current`. Put the rows in a list, inside a navigation landmark when they open conversations.',
      },
    },
  },
  args: { muted: true },
};
