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
 * @file chat-thread.stories.tsx
 * @description Storybook stories of ChatThread: a conversation over two days, a
 * live conversation that receives, sends, writes and loads older messages, the
 * separator of the new messages, actions beside the bubbles, the empty and
 * loading thread, the colors and accessibility. The times are counted from the
 * moment Storybook opens.
 */

import { useRef, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FaceSlightlySmilingPlus, Reply } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiTypingIndicator } from '../typing-indicator/typing-indicator.js';
import {
  OhmyuiChatThread,
  type OhmyuiChatThreadMessage,
  type OhmyuiChatThreadReaction,
  type OhmyuiChatThreadVariant,
} from './chat-thread.js';

const variants: OhmyuiChatThreadVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const MINUTE = 60 * 1000;

/** An instant `minutes` before now. */
function ago(minutes: number): number {
  return Date.now() - minutes * MINUTE;
}

/** A conversation of a course group over yesterday and today. */
const conversation: OhmyuiChatThreadMessage[] = [
  {
    id: 1,
    author: 'Anna Bianchi',
    text: 'Does anyone have the notes of the lecture on graphs?',
    time: ago(26 * 60),
  },
  {
    id: 2,
    author: 'Marco Verdi',
    text: 'I do, I will upload them tonight.',
    time: ago(25 * 60),
  },
  {
    id: 3,
    direction: 'outgoing',
    text: 'Thanks Marco!',
    time: ago(25 * 60 - 1),
    status: 'read',
  },
  {
    id: 4,
    author: 'Marco Verdi',
    text: 'Here they are.',
    time: ago(40),
    attachments: [
      {
        name: 'graphs-lecture-12.pdf',
        type: 'application/pdf',
        size: 3150000,
      },
    ],
    reactions: [
      { emoji: '🙏', count: 2, reacted: true, label: 'Anna and you' },
    ],
  },
  {
    id: 5,
    author: 'Anna Bianchi',
    text: 'You are a hero.',
    time: ago(38),
  },
  {
    id: 6,
    author: 'Anna Bianchi',
    text: 'Is the exercise on shortest paths in there too?',
    time: ago(37),
  },
  {
    id: 7,
    direction: 'outgoing',
    text: 'Yes, page 14. Use Dijkstra from every node.',
    time: ago(30),
    status: 'read',
    reply: {
      author: 'Anna Bianchi',
      text: 'Is the exercise on shortest paths in there too?',
      id: 6,
    },
  },
  {
    id: 8,
    author: 'Giulia Neri',
    text: 'Can we meet at the library at 3 to go through it?',
    time: ago(12),
  },
  {
    id: 9,
    direction: 'outgoing',
    text: 'Sure, see you there.',
    time: ago(2),
    status: 'delivered',
  },
];

const incoming = [
  'Did you see the new exam dates?',
  'The lab moves to room B12.',
  'I am on my way.',
  'Who brings the projector?',
];

const frame: CSSProperties = {
  maxWidth: 560,
  border: '1px solid var(--ohmyui-color-border-default)',
  borderRadius: 16,
};

/** Applies a reaction of the user to a message, as an application does. */
function react(
  list: readonly OhmyuiChatThreadMessage[],
  { message, emoji, reacted }: OhmyuiChatThreadReaction,
): OhmyuiChatThreadMessage[] {
  const { reactions = [] } = message;
  const next = reactions.some((reaction) => reaction.emoji === emoji)
    ? reactions.map((reaction) =>
        reaction.emoji === emoji
          ? { ...reaction, reacted, count: reaction.count + (reacted ? 1 : -1) }
          : reaction,
      )
    : [...reactions, { emoji, count: 1, reacted }];
  return list.map((other) =>
    other.id === message.id
      ? { ...other, reactions: next.filter(({ count }) => count > 0) }
      : other,
  );
}

/** Six older messages of the same author two by two. */
function olderMessages(batch: number): OhmyuiChatThreadMessage[] {
  const start = 3 * 24 * 60 + batch * 60;
  return Array.from({ length: 6 }, (_, i) => ({
    id: `older-${batch}-${i}`,
    author: i % 2 ? 'Anna Bianchi' : 'Marco Verdi',
    text: `An older message (${batch}.${i + 1}).`,
    time: ago(start - i * 3),
  }));
}

/** A conversation that receives, sends, writes and loads older messages. */
function LiveChat() {
  const [messages, setMessages] = useState(conversation);
  const [batches, setBatches] = useState(0);
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const nextId = useRef(100);

  /** Adds a message at the end. */
  function add(message: Omit<OhmyuiChatThreadMessage, 'id' | 'time'>): void {
    const id = nextId.current;
    nextId.current += 1;
    setMessages((list) => [...list, { ...message, id, time: Date.now() }]);
  }

  /** Loads older messages, three times. */
  function loadOlder(): void {
    if (loading || batches >= 3) return;
    setLoading(true);
    setTimeout(() => {
      setMessages((list) => [...olderMessages(batches + 1), ...list]);
      setBatches(batches + 1);
      setLoading(false);
    }, 800);
  }

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 560 }}>
      <div
        style={{ ...frame, background: 'var(--ohmyui-color-surface-subtle)' }}
      >
        <OhmyuiChatThread
          height="380px"
          ariaLabel="Course group"
          messages={messages}
          loading={loading}
          onStartReached={loadOlder}
          onReactionToggled={(event) => setMessages(react(messages, event))}
          typing={
            <OhmyuiTypingIndicator
              size="sm"
              active={typing}
              names={['Giulia']}
            />
          }
        />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <span>
          <OhmyuiButton
            size="sm"
            label="Receive a message"
            onClicked={() => {
              setTyping(false);
              add({
                author: 'Giulia Neri',
                text: incoming[nextId.current % incoming.length],
              });
            }}
          />
        </span>
        <span>
          <OhmyuiButton
            size="sm"
            variant="outline"
            label="Send a message"
            onClicked={() =>
              add({ direction: 'outgoing', text: 'On it!', status: 'sent' })
            }
          />
        </span>
        <span>
          <OhmyuiButton
            size="sm"
            variant="ghost"
            label={typing ? 'Giulia stops writing' : 'Giulia writes'}
            onClicked={() => setTyping(!typing)}
          />
        </span>
      </div>
    </div>
  );
}

/** Buttons beside the bubble of a message. */
function renderActions({ id }: OhmyuiChatThreadMessage) {
  return (
    <>
      <span>
        <OhmyuiButton
          variant="ghost"
          size="xs"
          rounded="full"
          iconOnly
          icon={<Reply />}
          ariaLabel={`Reply to message ${id}`}
        />
      </span>
      <span>
        <OhmyuiButton
          variant="ghost"
          size="xs"
          rounded="full"
          iconOnly
          icon={<FaceSlightlySmilingPlus />}
          ariaLabel={`React to message ${id}`}
        />
      </span>
    </>
  );
}

const meta: Meta<typeof OhmyuiChatThread> = {
  title: 'Components/ChatThread',
  component: OhmyuiChatThread,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    typing: { control: false },
  },
  args: {
    messages: conversation,
    unreadFrom: null,
    groupWithin: 5,
    loading: false,
    height: '420px',
    showAvatars: true,
    variant: 'primary',
    size: 'md',
    emptyTitle: '',
    emptyDescription: '',
    ariaLabel: '',
    onStartReached: action('onStartReached'),
    onAtEndChange: action('onAtEndChange'),
    onReactionToggled: action('onReactionToggled'),
    onReplyClicked: action('onReplyClicked'),
    onAttachmentClicked: action('onAttachmentClicked'),
    onRetried: action('onRetried'),
  },
  render: (args) => (
    <div style={frame}>
      <OhmyuiChatThread {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Live: Story = {
  name: 'Content / Live conversation',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'At the end the thread follows the new messages; scroll up and receive a few: the place stays and the button at the bottom counts them. A message of the user always goes to the end. Near the start older messages load above without moving the view. The typing indicator sits under the log.',
      },
    },
  },
  render: () => <LiveChat />,
};
export const Actions: Story = {
  name: 'Content / Actions beside the bubbles',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`renderActions` adds actions beside each bubble, shown on hover and when the focus is inside the message; it receives the message, its place in the group and its index.',
      },
    },
  },
  render: () => (
    <div style={frame}>
      <OhmyuiChatThread
        height="420px"
        messages={conversation}
        renderActions={renderActions}
      />
    </div>
  ),
};

/* States */
export const NewMessages: Story = {
  name: 'States / New messages',
  parameters: {
    docs: {
      description: {
        story:
          'With `unreadFrom` a separator goes before the first message not read, and the thread opens there; the button at the bottom counts the messages below it.',
      },
    },
  },
  args: { unreadFrom: 5, height: '300px' },
};
export const Empty: Story = {
  name: 'States / Empty',
  args: { messages: [] },
};
export const Loading: Story = {
  name: 'States / Loading',
  parameters: {
    docs: {
      description: {
        story:
          'While `loading` the start shows a spinner, the log is busy and a live region says that earlier messages are loading.',
      },
    },
  },
  args: { loading: true },
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`variant` colors the outgoing bubbles, the separator of the new messages, the count of the button and the focus.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 16,
      }}
    >
      {(['secondary', 'success'] as const).map((variant) => (
        <div key={variant} style={{ ...frame, maxWidth: undefined }}>
          <OhmyuiChatThread
            height="320px"
            size="sm"
            variant={variant}
            messages={conversation}
            unreadFrom={8}
            ariaLabel={`Messages, ${variant}`}
          />
        </div>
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
          'A log (`role="log"`) named "Messages", which screen readers read as messages arrive, busy while older messages load. It takes the focus, so the arrows, Page Up, Page Down, Home and End scroll it. Each message reads its author, also in a group. The separators are text read in order. The button that goes to the end says how many messages are new, and gives the focus to the log.',
      },
    },
  },
};
