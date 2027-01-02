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
 * @file chat-message.stories.tsx
 * @description Storybook stories of ChatMessage: a conversation with grouped
 * messages, a reply with attachments, reactions and actions, the states of
 * delivery and the failure, the edited, deleted and highlighted messages, the
 * colors, the sizes and accessibility. The images are drawn as SVG data
 * addresses, so the stories work offline.
 */

import { Fragment, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FaceSlightlySmilingPlus, Reply } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiReactions,
  type OhmyuiReaction,
} from '../reactions/reactions.js';
import {
  OhmyuiChatMessage,
  type OhmyuiChatAttachment,
  type OhmyuiChatMessageDirection,
  type OhmyuiChatMessageGroupPosition,
  type OhmyuiChatMessageSize,
  type OhmyuiChatMessageStatus,
  type OhmyuiChatMessageVariant,
} from './chat-message.js';

const variants: OhmyuiChatMessageVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiChatMessageSize[] = ['sm', 'md', 'lg'];
const directions: OhmyuiChatMessageDirection[] = ['incoming', 'outgoing'];
const positions: OhmyuiChatMessageGroupPosition[] = [
  'single',
  'first',
  'middle',
  'last',
];
const statuses: OhmyuiChatMessageStatus[] = [
  'sending',
  'sent',
  'delivered',
  'read',
  'failed',
];

/** An instant some minutes before now, in ISO 8601. */
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

/** A drawn picture as an SVG data address. */
function picture(sky: string, hill: string, sun: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='${sky}'/><circle cx='430' cy='110' r='48' fill='${sun}'/><path d='M0 400 L180 190 L330 320 L450 230 L600 400 Z' fill='${hill}'/></svg>`;
  return `data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}`;
}

const attachments: OhmyuiChatAttachment[] = [
  {
    name: 'whiteboard.png',
    type: 'image/png',
    url: picture('#cfe3ef', '#5ba8d4', '#f2c14e'),
    alt: 'Photo of the whiteboard with the exercise',
  },
  {
    name: 'exercise-3.pdf',
    type: 'application/pdf',
    size: 2480000,
    url: '#exercise-3',
  },
];
const reactions: OhmyuiReaction[] = [
  { emoji: '👍', count: 3, label: 'Luca, Marco and Giulia' },
  { emoji: '🎉', count: 1, reacted: true, label: 'You' },
];

const thread: CSSProperties = { maxWidth: 560 };

const meta: Meta<typeof OhmyuiChatMessage> = {
  title: 'Components/ChatMessage',
  component: OhmyuiChatMessage,
  argTypes: {
    direction: { control: 'select', options: directions },
    groupPosition: { control: 'select', options: positions },
    status: { control: 'select', options: [null, ...statuses] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    time: { control: 'text' },
    reactions: { control: false },
    actions: { control: false },
    children: { control: false },
  },
  args: {
    text: 'The lab moves to room B12 tomorrow.\nBring your laptop!',
    direction: 'incoming',
    author: 'Anna Bianchi',
    avatar: '',
    showAvatar: true,
    time: minutesAgo(5),
    status: null,
    edited: false,
    deleted: false,
    reply: null,
    attachments: [],
    groupPosition: 'single',
    highlighted: false,
    variant: 'primary',
    size: 'md',
    onRetried: action('onRetried'),
    onReplyClicked: action('onReplyClicked'),
    onAttachmentClicked: action('onAttachmentClicked'),
  },
  render: (args) => (
    <div style={thread}>
      <OhmyuiChatMessage {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Conversation: Story = {
  name: 'Content / Conversation',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Messages of the same author in a row form a group (`groupPosition`): the name is on the first, the avatar on the last, and the bubbles join on the side of the author. Screen readers still read the name of every message.',
      },
    },
  },
  render: () => (
    <div style={thread}>
      <OhmyuiChatMessage
        author="Anna Bianchi"
        groupPosition="first"
        text="Hi! Did you finish the exercise on graphs?"
        time={minutesAgo(14)}
      />
      <OhmyuiChatMessage
        author="Anna Bianchi"
        groupPosition="middle"
        text="I am stuck on the second part."
        time={minutesAgo(14)}
      />
      <OhmyuiChatMessage
        author="Anna Bianchi"
        groupPosition="last"
        text="The one with the shortest paths."
        time={minutesAgo(13)}
      />
      <OhmyuiChatMessage
        direction="outgoing"
        groupPosition="first"
        status="read"
        text="Yes, use Dijkstra from every node."
        time={minutesAgo(10)}
      />
      <OhmyuiChatMessage
        direction="outgoing"
        groupPosition="last"
        status="delivered"
        text="I can send you my notes after lunch 🙂"
        time={minutesAgo(9)}
      />
      <OhmyuiChatMessage
        author="Marco Verdi"
        text="Can I have them too?"
        time={minutesAgo(2)}
      />
    </div>
  ),
};
export const ReplyAndAttachments: Story = {
  name: 'Content / Reply and attachments',
  parameters: {
    docs: {
      description: {
        story:
          'A quote with an `id` is a button that calls `onReplyClicked`, so the application can jump to the quoted message. Images show a preview and other files their icon, name and size; attachments with `url` are links that open in a new tab, and `onAttachmentClicked` lets the application open them in a Lightbox instead.',
      },
    },
  },
  args: {
    text: 'Here is the board and the text of the exercise.',
    reply: {
      author: 'Marco Verdi',
      text: 'Can someone share the exercise from this morning? I missed the first hour of the lecture.',
      id: 'm-42',
    },
    attachments,
  },
};
export const ReactionsAndActions: Story = {
  name: 'Content / Reactions and actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`reactions` go under the bubble; `actions` go beside it and show on hover and when the focus is inside the message.',
      },
    },
  },
  render: () => (
    <div style={thread}>
      <OhmyuiChatMessage
        author="Anna Bianchi"
        text="The exam results are online!"
        time={minutesAgo(3)}
        reactions={<OhmyuiReactions size="sm" reactions={reactions} />}
        actions={
          <span style={{ display: 'flex', gap: 2 }}>
            <span>
              <OhmyuiButton
                variant="ghost"
                size="xs"
                rounded="full"
                iconOnly
                icon={<Reply />}
                ariaLabel="Reply"
              />
            </span>
            <span>
              <OhmyuiButton
                variant="ghost"
                size="xs"
                rounded="full"
                iconOnly
                icon={<FaceSlightlySmilingPlus />}
                ariaLabel="React"
              />
            </span>
          </span>
        }
      />
    </div>
  ),
};

/* States */
export const Delivery: Story = {
  name: 'States / Delivery',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Outgoing messages show their state with an icon that screen readers read as a word: sending, sent, delivered, read (in the color). A failed message says so under the bubble with a button that calls `onRetried`.',
      },
    },
  },
  render: () => (
    <div style={thread}>
      {statuses.map((status) => (
        <OhmyuiChatMessage
          key={status}
          direction="outgoing"
          status={status}
          text={`This message is ${status}.`}
          time={minutesAgo(1)}
        />
      ))}
    </div>
  ),
};
export const EditedAndDeleted: Story = {
  name: 'States / Edited and deleted',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'An edited message says so next to the time. A deleted message keeps only a note and the time, in a dashed bubble.',
      },
    },
  },
  render: () => (
    <div style={thread}>
      <OhmyuiChatMessage
        author="Anna Bianchi"
        text="The lecture starts at 10:15, not at 10."
        edited
        time={minutesAgo(20)}
      />
      <OhmyuiChatMessage author="Marco Verdi" deleted time={minutesAgo(20)} />
      <OhmyuiChatMessage
        direction="outgoing"
        deleted
        status="read"
        time={minutesAgo(20)}
      />
    </div>
  ),
};
export const Highlighted: Story = {
  name: 'States / Highlighted',
  parameters: {
    docs: {
      description: {
        story:
          'A ring of the color marks the message the user jumped to, for example from a quote.',
      },
    },
  },
  args: { highlighted: true },
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`variant` colors the outgoing bubbles, the quotes, the read state and the focus.',
      },
    },
  },
  render: () => (
    <div style={thread}>
      {variants.map((variant) => (
        <OhmyuiChatMessage
          key={variant}
          direction="outgoing"
          status="read"
          variant={variant}
          text={`An outgoing message in ${variant}.`}
          time={minutesAgo(1)}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={thread}>
      {sizes.map((size) => (
        <Fragment key={size}>
          <OhmyuiChatMessage
            author="Anna Bianchi"
            size={size}
            text={`A message in size ${size}.`}
            time={minutesAgo(1)}
          />
          <OhmyuiChatMessage
            direction="outgoing"
            status="sent"
            size={size}
            text={`A reply in size ${size}.`}
            time={minutesAgo(1)}
          />
        </Fragment>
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
          'Screen readers read each message in order: the author ("You" for outgoing messages, and also when the name is hidden in a group), the quote introduced by "In reply to", the attachments, the text, "edited", the time and the state as a word. The avatar is hidden, as the name is already read. The time is a `time` element with the instant and, on hover, the full date. Links to attachments say that they open in a new tab.',
      },
    },
  },
  args: {
    reply: { author: 'Marco Verdi', text: 'Which room?', id: 7 },
    edited: true,
  },
};
