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
 * @file chat-message.stories.ts
 * @description Storybook stories of ChatMessageComponent: a conversation
 * with grouped messages, a reply with attachments, reactions and actions,
 * the states of delivery and the failure, the edited, deleted and
 * highlighted messages, the colors, the sizes and accessibility. The images
 * are drawn as SVG data addresses, so the stories work offline.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LucideReply, LucideFaceSlightlySmilingPlus } from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { ReactionsComponent } from '../reactions/reactions';
import { ChatMessageComponent } from './chat-message';
import type {
  ChatAttachment,
  ChatMessageDirection,
  ChatMessageGroupPosition,
  ChatMessageSize,
  ChatMessageStatus,
  ChatMessageVariant,
} from './chat-message';

const variants: ChatMessageVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: ChatMessageSize[] = ['sm', 'md', 'lg'];
const directions: ChatMessageDirection[] = ['incoming', 'outgoing'];
const positions: ChatMessageGroupPosition[] = [
  'single',
  'first',
  'middle',
  'last',
];
const statuses: ChatMessageStatus[] = [
  'sending',
  'sent',
  'delivered',
  'read',
  'failed',
];

/** An instant at `minutes` from now, in ISO 8601. */
function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

/** A drawn picture as an SVG data address. */
function picture(sky: string, hill: string, sun: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='${sky}'/><circle cx='430' cy='110' r='48' fill='${sun}'/><path d='M0 400 L180 190 L330 320 L450 230 L600 400 Z' fill='${hill}'/></svg>`;
  return `data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}`;
}

const attachments: ChatAttachment[] = [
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

const meta: Meta<ChatMessageComponent> = {
  title: 'Components/ChatMessage',
  component: ChatMessageComponent,
  argTypes: {
    direction: { control: 'select', options: directions },
    groupPosition: { control: 'select', options: positions },
    status: { control: 'select', options: [null, ...statuses] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    retried: { action: 'retried' },
    replyClicked: { action: 'replyClicked' },
    attachmentClicked: { action: 'attachmentClicked' },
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
    retried: fn(),
    replyClicked: fn(),
    attachmentClicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-message
          [text]="text"
          [direction]="direction"
          [author]="author"
          [avatar]="avatar"
          [showAvatar]="showAvatar"
          [time]="time"
          [status]="status"
          [edited]="edited"
          [deleted]="deleted"
          [reply]="reply"
          [attachments]="attachments"
          [groupPosition]="groupPosition"
          [highlighted]="highlighted"
          [variant]="variant"
          [size]="size"
          (retried)="retried($event)"
          (replyClicked)="replyClicked($event)"
          (attachmentClicked)="attachmentClicked($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ChatMessageComponent>;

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
  render: () => ({
    props: { time: minutesAgo },
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-message author="Anna Bianchi" groupPosition="first" text="Hi! Did you finish the exercise on graphs?" [time]="time(14)" />
        <ohmyui-chat-message author="Anna Bianchi" groupPosition="middle" text="I am stuck on the second part." [time]="time(14)" />
        <ohmyui-chat-message author="Anna Bianchi" groupPosition="last" text="The one with the shortest paths." [time]="time(13)" />
        <ohmyui-chat-message direction="outgoing" groupPosition="first" status="read" text="Yes, use Dijkstra from every node." [time]="time(10)" />
        <ohmyui-chat-message direction="outgoing" groupPosition="last" status="delivered" text="I can send you my notes after lunch 🙂" [time]="time(9)" />
        <ohmyui-chat-message author="Marco Verdi" text="Can I have them too?" [time]="time(2)" />
      </div>
    `,
  }),
};

export const ReplyAndAttachments: Story = {
  name: 'Content / Reply and attachments',
  parameters: {
    docs: {
      description: {
        story:
          'A quote with an `id` is a button that emits `replyClicked`, so the page can jump to the quoted message. Images show a preview and other files their icon, name and size; attachments with `url` are links that open in a new tab, and `attachmentClicked` lets the page open them in a Lightbox instead.',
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
  decorators: [
    moduleMetadata({ imports: [ReactionsComponent, ButtonComponent] }),
  ],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Reactions (`ohmyui-reactions`) go under the bubble; elements with `ohmyuiChatMessageActions` go beside it and show on hover and when the focus is inside the message.',
      },
    },
  },
  render: () => ({
    props: {
      time: minutesAgo(3),
      replyIcon: LucideReply.icon,
      reactIcon: LucideFaceSlightlySmilingPlus.icon,
      reactions: [
        { emoji: '👍', count: 3, label: 'Luca, Marco and Giulia' },
        { emoji: '🎉', count: 1, reacted: true, label: 'You' },
      ],
    },
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-message author="Anna Bianchi" text="The exam results are online!" [time]="time">
          <span ohmyuiChatMessageActions style="display: flex; gap: 2px">
            <span><ohmyui-button variant="ghost" size="xs" rounded="full" [iconOnly]="true" [icon]="replyIcon" ariaLabel="Reply" /></span>
            <span><ohmyui-button variant="ghost" size="xs" rounded="full" [iconOnly]="true" [icon]="reactIcon" ariaLabel="React" /></span>
          </span>
          <ohmyui-reactions size="sm" [reactions]="reactions" />
        </ohmyui-chat-message>
      </div>
    `,
  }),
};

/* States */
export const Delivery: Story = {
  name: 'States / Delivery',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Outgoing messages show their state with an icon that screen readers read as a word: sending, sent, delivered, read (in the color). A failed message says so under the bubble with a button that emits `retried`.',
      },
    },
  },
  render: () => ({
    props: { statuses, time: minutesAgo(1) },
    template: `
      <div style="max-width: 560px">
        @for (status of statuses; track status) {
          <ohmyui-chat-message direction="outgoing" [status]="status" [text]="'This message is ' + status + '.'" [time]="time" />
        }
      </div>
    `,
  }),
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
  render: () => ({
    props: { time: minutesAgo(20) },
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-message author="Anna Bianchi" text="The lecture starts at 10:15, not at 10." [edited]="true" [time]="time" />
        <ohmyui-chat-message author="Marco Verdi" [deleted]="true" [time]="time" />
        <ohmyui-chat-message direction="outgoing" [deleted]="true" status="read" [time]="time" />
      </div>
    `,
  }),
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
  render: () => ({
    props: { variants, time: minutesAgo(1) },
    template: `
      <div style="max-width: 560px">
        @for (variant of variants; track variant) {
          <ohmyui-chat-message direction="outgoing" status="read" [variant]="variant" [text]="'An outgoing message in ' + variant + '.'" [time]="time" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes, time: minutesAgo(1) },
    template: `
      <div style="max-width: 560px">
        @for (size of sizes; track size) {
          <ohmyui-chat-message author="Anna Bianchi" [size]="size" [text]="'A message in size ' + size + '.'" [time]="time" />
          <ohmyui-chat-message direction="outgoing" status="sent" [size]="size" [text]="'A reply in size ' + size + '.'" [time]="time" />
        }
      </div>
    `,
  }),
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
