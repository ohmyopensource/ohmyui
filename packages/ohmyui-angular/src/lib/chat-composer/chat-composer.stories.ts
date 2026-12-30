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
 * @file chat-composer.stories.ts
 * @description Storybook stories of ChatComposerComponent: a whole chat with
 * a thread, the reply and the edit, attachments uploaded by the story,
 * projected actions, the limit of characters, the disabled field, the
 * colors, the sizes and accessibility.
 */

import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LucideFaceSlightlySmiling } from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { ChatThreadComponent } from '../chat-thread/chat-thread';
import type { ChatThreadMessage } from '../chat-thread/chat-thread';
import { TypingIndicatorComponent } from '../typing-indicator/typing-indicator';
import { ChatComposerComponent } from './chat-composer';
import type {
  ChatComposerAttachment,
  ChatComposerMessage,
  ChatComposerSize,
  ChatComposerVariant,
} from './chat-composer';

const variants: ChatComposerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: ChatComposerSize[] = ['sm', 'md', 'lg'];

/** A conversation with a thread and a composer, as a page builds it. */
@Component({
  selector: 'ohmyui-story-whole-chat',
  standalone: true,
  imports: [
    ChatThreadComponent,
    ChatComposerComponent,
    TypingIndicatorComponent,
  ],
  template: `
    <div
      style="display: flex; flex-direction: column; gap: 8px; max-width: 560px; padding: 8px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px; background: var(--ohmyui-color-surface-subtle)"
    >
      <ohmyui-chat-thread
        height="340px"
        ariaLabel="Chat with Anna"
        [messages]="messages()"
      >
        <ohmyui-typing-indicator
          size="sm"
          [active]="answering()"
          [names]="['Anna']"
        />
      </ohmyui-chat-thread>
      <ohmyui-chat-composer
        [replyTo]="replyTo()"
        (sent)="send($event)"
        (cancelled)="replyTo.set(null)"
      />
    </div>
  `,
})
class WholeChatStoryComponent {
  readonly messages = signal<ChatThreadMessage[]>([
    {
      id: 1,
      author: 'Anna Bianchi',
      text: 'Are you coming to the study group tonight?',
      time: Date.now() - 6 * 60 * 1000,
    },
  ]);
  readonly answering = signal(false);
  readonly replyTo = signal<{ author: string; text: string } | null>({
    author: 'Anna Bianchi',
    text: 'Are you coming to the study group tonight?',
  });
  private next = 2;

  send(message: ChatComposerMessage): void {
    const id = this.next++;
    const reply = this.replyTo();
    this.replyTo.set(null);
    this.messages.update((list) => [
      ...list,
      {
        id,
        direction: 'outgoing',
        text: message.text,
        time: Date.now(),
        status: 'sent',
        reply: reply ? { ...reply, id: 1 } : null,
      },
    ]);
    this.answering.set(true);
    setTimeout(() => {
      this.answering.set(false);
      this.messages.update((list) => [
        ...list.map((m) =>
          m.id === id ? { ...m, status: 'read' as const } : m,
        ),
        {
          id: this.next++,
          author: 'Anna Bianchi',
          text: 'Great, see you at 8!',
          time: Date.now(),
        },
      ]);
    }, 1800);
  }
}

/** Attachments that the story uploads, as a page does. */
@Component({
  selector: 'ohmyui-story-uploads',
  standalone: true,
  imports: [ChatComposerComponent],
  template: `
    <div style="max-width: 560px">
      <ohmyui-chat-composer
        [attachments]="attachments()"
        (filesAdded)="upload($event)"
        (attachmentRemoved)="remove($event.index)"
        (sent)="attachments.set([])"
      />
    </div>
  `,
})
class UploadsStoryComponent {
  readonly attachments = signal<ChatComposerAttachment[]>([
    {
      name: 'graphs-lecture-12.pdf',
      type: 'application/pdf',
      size: 3150000,
      status: 'done',
    },
    {
      name: 'recording.mp4',
      type: 'video/mp4',
      status: 'error',
      error: 'Larger than 25 MB',
    },
  ]);

  upload(files: File[]): void {
    for (const file of files) {
      const entry: ChatComposerAttachment = {
        id: `${file.name}-${Date.now()}`,
        name: file.name,
        type: file.type,
        size: file.size,
        status: 'uploading',
        progress: 0,
      };
      this.attachments.update((list) => [...list, entry]);
      const timer = setInterval(() => {
        this.attachments.update((list) =>
          list.map((item) => {
            if (item.id !== entry.id) return item;
            const progress = Math.min((item.progress ?? 0) + 25, 100);
            return {
              ...item,
              progress,
              status: progress === 100 ? 'done' : 'uploading',
            };
          }),
        );
        const current = this.attachments().find((item) => item.id === entry.id);
        if (!current || current.status === 'done') clearInterval(timer);
      }, 400);
    }
  }

  remove(index: number): void {
    this.attachments.update((list) => list.filter((_, i) => i !== index));
  }
}

const meta: Meta<ChatComposerComponent> = {
  title: 'Components/ChatComposer',
  component: ChatComposerComponent,
  decorators: [
    moduleMetadata({
      imports: [
        ButtonComponent,
        WholeChatStoryComponent,
        UploadsStoryComponent,
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    sent: { action: 'sent' },
    valueChange: { action: 'valueChange' },
    filesAdded: { action: 'filesAdded' },
    attachmentRemoved: { action: 'attachmentRemoved' },
    cancelled: { action: 'cancelled' },
    typingChange: { action: 'typingChange' },
  },
  args: {
    value: '',
    placeholder: '',
    label: '',
    maxLength: null,
    maxRows: 6,
    attachable: true,
    accept: '',
    multiple: true,
    attachments: [],
    replyTo: null,
    editing: false,
    sendOnEnter: true,
    disabled: false,
    typingTimeout: 3000,
    variant: 'primary',
    size: 'md',
    sent: fn(),
    valueChange: fn(),
    filesAdded: fn(),
    attachmentRemoved: fn(),
    cancelled: fn(),
    typingChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-composer
          [value]="value"
          [placeholder]="placeholder"
          [label]="label"
          [maxLength]="maxLength"
          [maxRows]="maxRows"
          [attachable]="attachable"
          [accept]="accept"
          [multiple]="multiple"
          [attachments]="attachments"
          [replyTo]="replyTo"
          [editing]="editing"
          [sendOnEnter]="sendOnEnter"
          [disabled]="disabled"
          [typingTimeout]="typingTimeout"
          [variant]="variant"
          [size]="size"
          (sent)="sent($event)"
          (valueChange)="valueChange($event)"
          (filesAdded)="filesAdded($event)"
          (attachmentRemoved)="attachmentRemoved($event)"
          (cancelled)="cancelled($event)"
          (typingChange)="typingChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ChatComposerComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WholeChat: Story = {
  name: 'Content / Whole chat',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A page joins a ChatThread and a ChatComposer: the composer sends, the page adds the message to the thread, which goes to the end. Here the reply is open: send a message, or cancel the reply with Escape.',
      },
    },
  },
  render: () => ({ template: `<ohmyui-story-whole-chat />` }),
};

export const ReplyAndEdit: Story = {
  name: 'Content / Reply and edit',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `replyTo` a bar shows the message the user replies to; with `editing` it says that a message is being edited, and the button saves it. Escape or the button of the bar emit `cancelled`.',
      },
    },
  },
  render: () => ({
    props: {
      reply: {
        author: 'Anna Bianchi',
        text: 'Which room is the lab in this week? I cannot find it on the timetable.',
      },
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 560px">
        <ohmyui-chat-composer label="Reply" [replyTo]="reply" />
        <ohmyui-chat-composer label="Edit" value="The lab is in room B12." [editing]="true" />
      </div>
    `,
  }),
};

export const Attachments: Story = {
  name: 'Content / Attachments',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The paperclip, a paste or a drop of files emit `filesAdded`; the page uploads them and shows them in `attachments` with their progress or their error. The message cannot be sent while a file is uploading. Attach a file to see the upload.',
      },
    },
  },
  render: () => ({ template: `<ohmyui-story-uploads />` }),
};

export const WithActions: Story = {
  name: 'Content / With actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Elements with `ohmyuiChatComposerActions` sit next to the send button, for example a button that opens a choice of emoji.',
      },
    },
  },
  render: () => ({
    props: { smile: LucideFaceSlightlySmiling.icon },
    template: `
      <div style="max-width: 560px">
        <ohmyui-chat-composer>
          <span ohmyuiChatComposerActions>
            <ohmyui-button variant="ghost" size="sm" rounded="full" [iconOnly]="true" [icon]="smile" ariaLabel="Add an emoji" />
          </span>
        </ohmyui-chat-composer>
      </div>
    `,
  }),
};

/* States */
export const CharacterLimit: Story = {
  name: 'States / Character limit',
  parameters: {
    docs: {
      description: {
        story:
          'From 80% of `maxLength` a count shows the characters left; past the limit the count turns red, the field is invalid and the message cannot be sent.',
      },
    },
  },
  args: {
    maxLength: 60,
    value: 'I will be ten minutes late, start without me please!',
  },
};

export const MultipleLines: Story = {
  name: 'States / Multiple lines',
  parameters: {
    docs: {
      description: {
        story:
          'The field grows with the text up to `maxRows` lines, then scrolls. With `sendOnEnter` set to false Enter adds a line and Ctrl+Enter or Cmd+Enter sends.',
      },
    },
  },
  args: {
    sendOnEnter: false,
    maxRows: 4,
    value:
      'Summary of today:\n- graphs and shortest paths\n- exercises on page 14\n- next lecture moves to room B12\n- bring your laptop',
  },
};

export const Disabled: Story = {
  name: 'States / Disabled',
  args: { disabled: true, placeholder: 'Only teachers can write here' },
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 12px; max-width: 560px">
        @for (variant of variants; track variant) {
          <ohmyui-chat-composer [variant]="variant" [value]="'A message in ' + variant" [label]="'Message, ' + variant" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes },
    template: `
      <div style="display: grid; gap: 12px; max-width: 560px">
        @for (size of sizes; track size) {
          <ohmyui-chat-composer [size]="size" [label]="'Message, ' + size" />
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
          'A native `textarea` named "Message" and described by its keys ("Enter sends, Shift+Enter adds a new line") and by the characters left near the limit; past the limit it is invalid. The attach, send and remove buttons have names, the uploads are progress bars named by their file. Escape cancels the reply or the edit, and the focus goes back to the field after removing a file or closing the bar.',
      },
    },
  },
  args: {
    replyTo: { author: 'Marco Verdi', text: 'Can you send me the notes?' },
  },
};
