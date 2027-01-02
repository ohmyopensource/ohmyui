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
 * @file chat-composer.stories.tsx
 * @description Storybook stories of ChatComposer: a whole chat with a thread,
 * the reply and the edit, attachments uploaded by the story, actions, the limit
 * of characters, the disabled field, the colors, the sizes and accessibility.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FaceSlightlySmiling } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import type { OhmyuiChatMessageReply } from '../chat-message/chat-message.js';
import {
  OhmyuiChatThread,
  type OhmyuiChatThreadMessage,
} from '../chat-thread/chat-thread.js';
import { OhmyuiTypingIndicator } from '../typing-indicator/typing-indicator.js';
import {
  OhmyuiChatComposer,
  type OhmyuiChatComposerAttachment,
  type OhmyuiChatComposerMessage,
  type OhmyuiChatComposerSize,
  type OhmyuiChatComposerVariant,
} from './chat-composer.js';

const variants: OhmyuiChatComposerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiChatComposerSize[] = ['sm', 'md', 'lg'];

const width: CSSProperties = { maxWidth: 560 };
const column: CSSProperties = { ...width, display: 'grid', gap: 12 };

const question: OhmyuiChatThreadMessage = {
  id: 1,
  author: 'Anna Bianchi',
  text: 'Are you coming to the study group tonight?',
  time: Date.now() - 6 * 60 * 1000,
};

/** A conversation with a thread and a composer, as an application builds it. */
function WholeChat() {
  const [messages, setMessages] = useState([question]);
  const [answering, setAnswering] = useState(false);
  const [replyTo, setReplyTo] = useState<OhmyuiChatMessageReply | null>({
    author: 'Anna Bianchi',
    text: 'Are you coming to the study group tonight?',
    id: 1,
  });

  /** Adds the message to the thread, and an answer after a while. */
  function send({ text }: OhmyuiChatComposerMessage): void {
    const id = `sent-${Date.now()}`;
    setMessages((list) => [
      ...list,
      {
        id,
        direction: 'outgoing',
        text,
        time: Date.now(),
        status: 'sent',
        reply: replyTo,
      },
    ]);
    setReplyTo(null);
    setAnswering(true);
    setTimeout(() => {
      setAnswering(false);
      setMessages((list) => [
        ...list.map((message) =>
          message.id === id ? { ...message, status: 'read' as const } : message,
        ),
        {
          id: `answer-${id}`,
          author: 'Anna Bianchi',
          text: 'Great, see you at 8!',
          time: Date.now(),
        },
      ]);
    }, 1800);
  }

  return (
    <div
      style={{
        ...width,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: 8,
        border: '1px solid var(--ohmyui-color-border-default)',
        borderRadius: 16,
        background: 'var(--ohmyui-color-surface-subtle)',
      }}
    >
      <OhmyuiChatThread
        height="340px"
        ariaLabel="Chat with Anna"
        messages={messages}
        typing={
          <OhmyuiTypingIndicator
            size="sm"
            active={answering}
            names={['Anna']}
          />
        }
      />
      <OhmyuiChatComposer
        replyTo={replyTo}
        onSent={send}
        onCancelled={() => setReplyTo(null)}
      />
    </div>
  );
}

/** Attachments that the story uploads, as an application does. */
function Uploads() {
  const [attachments, setAttachments] = useState<
    OhmyuiChatComposerAttachment[]
  >([
    {
      id: 'notes',
      name: 'graphs-lecture-12.pdf',
      type: 'application/pdf',
      size: 3150000,
      status: 'done',
    },
    {
      id: 'recording',
      name: 'recording.mp4',
      type: 'video/mp4',
      status: 'error',
      error: 'Larger than 25 MB',
    },
  ]);

  /** Moves the upload of a file on, up to its end. */
  function advance(id: string, progress: number): void {
    const status: OhmyuiChatComposerAttachment['status'] =
      progress < 100 ? 'uploading' : 'done';
    setAttachments((list) =>
      list.map((item) =>
        item.id === id ? { ...item, progress, status } : item,
      ),
    );
    if (progress < 100) setTimeout(() => advance(id, progress + 25), 400);
  }

  /** Adds the files and starts their upload. */
  function upload(files: File[]): void {
    const added = files.map((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      name: file.name,
      type: file.type,
      size: file.size,
      status: 'uploading' as const,
      progress: 0,
    }));
    setAttachments((list) => [...list, ...added]);
    for (const { id } of added) setTimeout(() => advance(id, 25), 400);
  }

  return (
    <div style={width}>
      <OhmyuiChatComposer
        attachments={attachments}
        onFilesAdded={upload}
        onAttachmentRemoved={({ index }) =>
          setAttachments((list) => list.filter((_, i) => i !== index))
        }
        onSent={() => setAttachments([])}
      />
    </div>
  );
}

const meta: Meta<typeof OhmyuiChatComposer> = {
  title: 'Components/ChatComposer',
  component: OhmyuiChatComposer,
  argTypes: {
    value: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    actions: { control: false },
  },
  args: {
    defaultValue: '',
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
    onSent: action('onSent'),
    onValueChange: action('onValueChange'),
    onFilesAdded: action('onFilesAdded'),
    onAttachmentRemoved: action('onAttachmentRemoved'),
    onCancelled: action('onCancelled'),
    onTypingChange: action('onTypingChange'),
  },
  render: (args) => (
    <div style={width}>
      <OhmyuiChatComposer {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithThread: Story = {
  name: 'Content / Whole chat',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'An application joins a ChatThread and a ChatComposer: the composer sends, the application adds the message to the thread, which goes to the end. Here the reply is open: send a message, or cancel the reply with Escape.',
      },
    },
  },
  render: () => <WholeChat />,
};
export const ReplyAndEdit: Story = {
  name: 'Content / Reply and edit',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `replyTo` a bar shows the message the user replies to; with `editing` it says that a message is being edited, and the button saves it. Escape or the button of the bar call `onCancelled`.',
      },
    },
  },
  render: () => (
    <div style={{ ...column, gap: 16 }}>
      <OhmyuiChatComposer
        label="Reply"
        replyTo={{
          author: 'Anna Bianchi',
          text: 'Which room is the lab in this week? I cannot find it on the timetable.',
        }}
      />
      <OhmyuiChatComposer
        label="Edit"
        defaultValue="The lab is in room B12."
        editing
      />
    </div>
  ),
};
export const Attachments: Story = {
  name: 'Content / Attachments',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The paperclip, a paste or a drop of files call `onFilesAdded`; the application uploads them and shows them in `attachments` with their progress or their error. The message cannot be sent while a file is uploading. Attach a file to see the upload.',
      },
    },
  },
  render: () => <Uploads />,
};
export const WithActions: Story = {
  name: 'Content / With actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`actions` sit next to the send button, for example a button that opens a choice of emoji.',
      },
    },
  },
  render: () => (
    <div style={width}>
      <OhmyuiChatComposer
        actions={
          <OhmyuiButton
            variant="ghost"
            size="sm"
            rounded="full"
            iconOnly
            icon={<FaceSlightlySmiling />}
            ariaLabel="Add an emoji"
          />
        }
      />
    </div>
  ),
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
    defaultValue: 'I will be ten minutes late, start without me please!',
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
    defaultValue:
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
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiChatComposer
          key={variant}
          variant={variant}
          defaultValue={`A message in ${variant}`}
          label={`Message, ${variant}`}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiChatComposer key={size} size={size} label={`Message, ${size}`} />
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
          'A native `textarea` named "Message" and described by its keys ("Enter sends, Shift+Enter adds a new line") and by the characters left near the limit; past the limit it is invalid. The attach, send and remove buttons have names, the uploads are progress bars named by their file. Escape cancels the reply or the edit, and the focus goes back to the field after sending with the button, removing a file or closing the bar.',
      },
    },
  },
  args: {
    replyTo: { author: 'Marco Verdi', text: 'Can you send me the notes?' },
  },
};
