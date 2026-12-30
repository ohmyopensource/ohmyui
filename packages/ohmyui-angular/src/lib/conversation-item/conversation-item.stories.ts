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
 * @file conversation-item.stories.ts
 * @description Storybook stories of ConversationItemComponent: a list of
 * chats, an inbox with the list, a thread and a composer, the times as
 * they get older, the colors, the sizes and accessibility. The times are
 * counted from the moment the story opens.
 */

import { Component, computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import {
  provideRouter,
  withDisabledInitialNavigation,
  withHashLocation,
} from '@angular/router';
import { fn } from 'storybook/test';
import type { AvatarDotStatus } from '../avatar/avatar';
import { ChatComposerComponent } from '../chat-composer/chat-composer';
import type { ChatComposerMessage } from '../chat-composer/chat-composer';
import { ChatThreadComponent } from '../chat-thread/chat-thread';
import type { ChatThreadMessage } from '../chat-thread/chat-thread';
import { ConversationItemComponent } from './conversation-item';
import type {
  ConversationItemSize,
  ConversationItemVariant,
} from './conversation-item';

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

/** A conversation of the list. */
interface Chat {
  id: string;
  name: string;
  presence: AvatarDotStatus;
  preview: string;
  previewAuthor?: string;
  outgoing?: boolean;
  time: number;
  unread: number;
  muted?: boolean;
  typing?: boolean;
}

/** Conversations of a student. */
function chats(): Chat[] {
  const now = Date.now();
  return [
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
      presence: 'none',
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
      unread: 0,
      typing: true,
    },
    {
      id: 'lab',
      name: 'Lab group B',
      presence: 'none',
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
      unread: 0,
    },
  ];
}

/** An inbox: the list of chats, the open thread and the composer. */
@Component({
  selector: 'ohmyui-story-inbox',
  standalone: true,
  imports: [
    ConversationItemComponent,
    ChatThreadComponent,
    ChatComposerComponent,
  ],
  template: `
    <div
      style="display: grid; grid-template-columns: minmax(220px, 300px) minmax(0, 1fr); gap: 12px; max-width: 900px; padding: 8px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px; background: var(--ohmyui-color-surface-subtle)"
    >
      <nav aria-label="Chats">
        <ul
          role="list"
          style="display: grid; gap: 2px; margin: 0; padding: 0; list-style: none"
        >
          @for (chat of list(); track chat.id) {
            <li>
              <ohmyui-conversation-item
                [name]="chat.name"
                [presence]="chat.presence"
                [preview]="chat.preview"
                [previewAuthor]="chat.previewAuthor ?? ''"
                [outgoing]="!!chat.outgoing"
                [time]="chat.time"
                [unread]="chat.unread"
                [muted]="!!chat.muted"
                [typing]="!!chat.typing"
                [active]="chat.id === open()"
                (clicked)="choose(chat.id)"
              />
            </li>
          }
        </ul>
      </nav>
      <section
        style="display: flex; flex-direction: column; gap: 8px; min-width: 0"
      >
        <ohmyui-chat-thread
          height="320px"
          [ariaLabel]="'Chat with ' + title()"
          [messages]="messages()"
        />
        <ohmyui-chat-composer
          [label]="'Message to ' + title()"
          (sent)="send($event)"
        />
      </section>
    </div>
  `,
})
class InboxStoryComponent {
  readonly list = signal(chats());
  readonly open = signal('anna');
  readonly threads = signal<Record<string, ChatThreadMessage[]>>({});
  readonly title = computed(
    () => this.list().find((chat) => chat.id === this.open())?.name ?? '',
  );
  /** The last message of each conversation when the story opens. */
  private readonly firsts = new Map<string, ChatThreadMessage>(
    this.list().map((chat) => [
      chat.id,
      {
        id: `${chat.id}-0`,
        author: chat.outgoing ? undefined : (chat.previewAuthor ?? chat.name),
        direction: chat.outgoing ? 'outgoing' : 'incoming',
        text: chat.preview,
        time: chat.time,
        status: chat.outgoing ? 'read' : null,
      },
    ]),
  );
  readonly messages = computed(() => {
    const first = this.firsts.get(this.open());
    const sent = this.threads()[this.open()] ?? [];
    return first ? [first, ...sent] : sent;
  });
  private next = 1;

  choose(id: string): void {
    this.open.set(id);
    this.list.update((list) =>
      list.map((chat) => (chat.id === id ? { ...chat, unread: 0 } : chat)),
    );
  }

  send(message: ChatComposerMessage): void {
    const id = this.open();
    const time = Date.now();
    this.threads.update((threads) => ({
      ...threads,
      [id]: [
        ...(threads[id] ?? []),
        {
          id: `${id}-${this.next++}`,
          direction: 'outgoing',
          text: message.text,
          time,
          status: 'sent',
        },
      ],
    }));
    this.list.update((list) => [
      ...list
        .filter((chat) => chat.id === id)
        .map((chat) => ({
          ...chat,
          preview: message.text,
          previewAuthor: undefined,
          outgoing: true,
          typing: false,
          time,
        })),
      ...list.filter((chat) => chat.id !== id),
    ]);
  }
}

const meta: Meta<ConversationItemComponent> = {
  title: 'Components/ConversationItem',
  component: ConversationItemComponent,
  decorators: [
    applicationConfig({
      providers: [
        provideRouter(
          [{ path: '**', children: [] }],
          withHashLocation(),
          withDisabledInitialNavigation(),
        ),
      ],
    }),
    moduleMetadata({ imports: [InboxStoryComponent] }),
  ],
  argTypes: {
    presence: { control: 'select', options: presences },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    clicked: { action: 'clicked' },
  },
  args: {
    name: 'Anna Bianchi',
    avatar: '',
    presence: 'online',
    preview: 'See you at the library at 3!',
    previewAuthor: '',
    outgoing: false,
    time: Date.now() - 4 * MINUTE,
    unread: 2,
    muted: false,
    typing: false,
    active: false,
    href: '',
    external: false,
    variant: 'primary',
    size: 'md',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ul role="list" style="max-width: 360px; margin: 0; padding: 0; list-style: none">
        <li>
          <ohmyui-conversation-item
            [name]="name"
            [avatar]="avatar"
            [presence]="presence"
            [preview]="preview"
            [previewAuthor]="previewAuthor"
            [outgoing]="outgoing"
            [time]="time"
            [unread]="unread"
            [muted]="muted"
            [typing]="typing"
            [active]="active"
            [href]="href"
            [external]="external"
            [variant]="variant"
            [size]="size"
            (clicked)="clicked($event)"
          />
        </li>
      </ul>
    `,
  }),
};
export default meta;
type Story = StoryObj<ConversationItemComponent>;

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
  render: () => ({
    props: { list: chats() },
    template: `
      <ul role="list" style="display: grid; gap: 2px; max-width: 360px; margin: 0; padding: 0; list-style: none">
        @for (chat of list; track chat.id) {
          <li>
            <ohmyui-conversation-item
              [name]="chat.name"
              [presence]="chat.presence"
              [preview]="chat.preview"
              [previewAuthor]="chat.previewAuthor ?? ''"
              [outgoing]="!!chat.outgoing"
              [time]="chat.time"
              [unread]="chat.unread"
              [muted]="!!chat.muted"
              [typing]="!!chat.typing"
              [active]="$index === 0"
            />
          </li>
        }
      </ul>
    `,
  }),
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
  render: () => ({ template: `<ohmyui-story-inbox />` }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, time: Date.now() - 4 * MINUTE },
    template: `
      <ul role="list" style="display: grid; gap: 2px; max-width: 360px; margin: 0; padding: 0; list-style: none">
        @for (variant of variants; track variant) {
          <li>
            <ohmyui-conversation-item [variant]="variant" [name]="'Anna, ' + variant" preview="See you at 3!" [time]="time" [unread]="3" [active]="$index === 0" />
          </li>
        }
      </ul>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes, time: Date.now() - 4 * MINUTE },
    template: `
      <ul role="list" style="display: grid; gap: 2px; max-width: 360px; margin: 0; padding: 0; list-style: none">
        @for (size of sizes; track size) {
          <li>
            <ohmyui-conversation-item [size]="size" [name]="'Anna, ' + size" presence="online" preview="See you at 3!" [time]="time" [unread]="1" />
          </li>
        }
      </ul>
    `,
  }),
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
