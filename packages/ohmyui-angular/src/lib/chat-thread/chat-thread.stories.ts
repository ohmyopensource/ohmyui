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
 * @file chat-thread.stories.ts
 * @description Storybook stories of ChatThreadComponent: a conversation over
 * two days, a live conversation that receives, sends, writes and loads
 * older messages, the separator of the new messages, actions beside the
 * bubbles, the empty and loading thread, the colors and accessibility. The
 * times are counted from the moment the story opens.
 */

import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LucideReply, LucideFaceSlightlySmilingPlus } from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { TypingIndicatorComponent } from '../typing-indicator/typing-indicator';
import { ChatThreadComponent } from './chat-thread';
import type {
  ChatThreadMessage,
  ChatThreadReaction,
  ChatThreadVariant,
} from './chat-thread';

const variants: ChatThreadVariant[] = [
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
function conversation(): ChatThreadMessage[] {
  return [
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
}

/** Applies a reaction of the user to a message, as the page does. */
function react(
  list: readonly ChatThreadMessage[],
  event: ChatThreadReaction,
): ChatThreadMessage[] {
  return list.map((message) => {
    if (message.id !== event.message.id) return message;
    const reactions = [...(message.reactions ?? [])];
    const index = reactions.findIndex((r) => r.emoji === event.emoji);
    if (index === -1) {
      reactions.push({ emoji: event.emoji, count: 1, reacted: true });
    } else {
      const count = reactions[index].count + (event.reacted ? 1 : -1);
      reactions[index] = { ...reactions[index], count, reacted: event.reacted };
    }
    return { ...message, reactions: reactions.filter((r) => r.count > 0) };
  });
}

const incoming = [
  'Did you see the new exam dates?',
  'The lab moves to room B12.',
  'I am on my way.',
  'Who brings the projector?',
];

/** A conversation that receives, sends, writes and loads older messages. */
@Component({
  selector: 'ohmyui-story-live-chat',
  standalone: true,
  imports: [ChatThreadComponent, TypingIndicatorComponent, ButtonComponent],
  template: `
    <div style="display: grid; gap: 12px; max-width: 560px">
      <div
        style="border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px; background: var(--ohmyui-color-surface-subtle)"
      >
        <ohmyui-chat-thread
          height="380px"
          ariaLabel="Course group"
          [messages]="messages()"
          [loading]="loading()"
          (startReached)="loadOlder()"
          (reactionToggled)="messages.set(react(messages(), $event))"
        >
          <ohmyui-typing-indicator
            size="sm"
            [active]="typing()"
            [names]="['Giulia']"
          />
        </ohmyui-chat-thread>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">
        <span
          ><ohmyui-button
            size="sm"
            label="Receive a message"
            (clicked)="receive()"
        /></span>
        <span
          ><ohmyui-button
            size="sm"
            variant="outline"
            label="Send a message"
            (clicked)="send()"
        /></span>
        <span
          ><ohmyui-button
            size="sm"
            variant="ghost"
            [label]="typing() ? 'Giulia stops writing' : 'Giulia writes'"
            (clicked)="typing.set(!typing())"
        /></span>
      </div>
    </div>
  `,
})
class LiveChatStoryComponent {
  readonly messages = signal(conversation());
  readonly loading = signal(false);
  readonly typing = signal(false);
  readonly react = react;
  private next = 100;
  private older = 0;

  receive(): void {
    this.typing.set(false);
    this.messages.update((list) => [
      ...list,
      {
        id: this.next++,
        author: 'Giulia Neri',
        text: incoming[this.next % incoming.length],
        time: Date.now(),
      },
    ]);
  }

  send(): void {
    this.messages.update((list) => [
      ...list,
      {
        id: this.next++,
        direction: 'outgoing',
        text: 'On it!',
        time: Date.now(),
        status: 'sent',
      },
    ]);
  }

  loadOlder(): void {
    if (this.loading() || this.older >= 3) return;
    this.loading.set(true);
    setTimeout(() => {
      this.older++;
      const start = 3 * 24 * 60 + this.older * 60;
      const batch: ChatThreadMessage[] = Array.from({ length: 6 }, (_, i) => ({
        id: -this.older * 10 - i,
        author: i % 2 ? 'Anna Bianchi' : 'Marco Verdi',
        text: `An older message (${this.older}.${i + 1}).`,
        time: ago(start - i * 3),
      }));
      this.messages.update((list) => [...batch, ...list]);
      this.loading.set(false);
    }, 800);
  }
}

const meta: Meta<ChatThreadComponent> = {
  title: 'Components/ChatThread',
  component: ChatThreadComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ButtonComponent,
        TypingIndicatorComponent,
        LiveChatStoryComponent,
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    startReached: { action: 'startReached' },
    atEndChange: { action: 'atEndChange' },
    reactionToggled: { action: 'reactionToggled' },
    replyClicked: { action: 'replyClicked' },
    attachmentClicked: { action: 'attachmentClicked' },
    retried: { action: 'retried' },
  },
  args: {
    messages: conversation(),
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
    startReached: fn(),
    atEndChange: fn(),
    reactionToggled: fn(),
    replyClicked: fn(),
    attachmentClicked: fn(),
    retried: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px">
        <ohmyui-chat-thread
          [messages]="messages"
          [unreadFrom]="unreadFrom"
          [groupWithin]="groupWithin"
          [loading]="loading"
          [height]="height"
          [showAvatars]="showAvatars"
          [variant]="variant"
          [size]="size"
          [emptyTitle]="emptyTitle"
          [emptyDescription]="emptyDescription"
          [ariaLabel]="ariaLabel"
          (startReached)="startReached($event)"
          (atEndChange)="atEndChange($event)"
          (reactionToggled)="reactionToggled($event)"
          (replyClicked)="replyClicked($event)"
          (attachmentClicked)="attachmentClicked($event)"
          (retried)="retried($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ChatThreadComponent>;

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
  render: () => ({ template: `<ohmyui-story-live-chat />` }),
};

export const Actions: Story = {
  name: 'Content / Actions beside the bubbles',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`actionsTemplate` adds actions beside each bubble, shown on hover and when the focus is inside the message; its context has the message, its place in the group and its index.',
      },
    },
  },
  render: () => ({
    props: {
      messages: conversation(),
      replyIcon: LucideReply.icon,
      reactIcon: LucideFaceSlightlySmilingPlus.icon,
    },
    template: `
      <div style="max-width: 560px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px">
        <ohmyui-chat-thread height="420px" [messages]="messages" [actionsTemplate]="actions" />
        <ng-template #actions let-message>
          <span><ohmyui-button variant="ghost" size="xs" rounded="full" [iconOnly]="true" [icon]="replyIcon" [ariaLabel]="'Reply to message ' + message.id" /></span>
          <span><ohmyui-button variant="ghost" size="xs" rounded="full" [iconOnly]="true" [icon]="reactIcon" [ariaLabel]="'React to message ' + message.id" /></span>
        </ng-template>
      </div>
    `,
  }),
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
  render: () => ({
    props: { messages: conversation(), shown: ['secondary', 'success'] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px">
        @for (variant of shown; track variant) {
          <div style="border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px">
            <ohmyui-chat-thread height="320px" size="sm" [variant]="variant" [messages]="messages" [unreadFrom]="8" [ariaLabel]="'Messages, ' + variant" />
          </div>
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
          'A log (`role="log"`) named "Messages", which screen readers read as messages arrive, busy while older messages load. It takes the focus, so the arrows, Page Up, Page Down, Home and End scroll it. Each message reads its author, also in a group. The separators are text read in order. The button that goes to the end says how many messages are new, and gives the focus to the log.',
      },
    },
  },
};
