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
 * @file file-upload.stories.tsx
 * @description Storybook stories of FileUpload: the playground, the colors,
 * the sizes, the states of the files, limits, a simulated upload, a form and
 * the accessibility notes.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiFileUpload,
  type OhmyuiFileUploadItem,
  type OhmyuiFileUploadSize,
  type OhmyuiFileUploadVariant,
} from './file-upload.js';

/** A file of a name, a type and a size in bytes, for the stories. */
function sample(name: string, type: string, size: number): File {
  return new File([new Uint8Array(size)], name, { type });
}

const report = sample('Quarterly report.pdf', 'application/pdf', 1_840_000);
const photo = sample('Team photo.jpg', 'image/jpeg', 3_200_000);
const budget = sample('Budget 2027.xlsx', 'application/vnd.ms-excel', 96_000);
const demo = sample('Product demo.mp4', 'video/mp4', 48_000_000);
const contract = sample('Contract.pdf', 'application/pdf', 420_000);

/** Files in each state of an upload. */
const uploads: OhmyuiFileUploadItem[] = [
  { file: report },
  { file: photo, status: 'uploading', progress: 64 },
  { file: budget, status: 'done' },
  {
    file: demo,
    status: 'error',
    error: 'The server did not answer. Try again.',
  },
];

const variants: OhmyuiFileUploadVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const sizes: OhmyuiFileUploadSize[] = ['sm', 'md', 'lg'];

/** Column of file uploads. */
const column: CSSProperties = { display: 'grid', gap: 24, maxWidth: 480 };

/** Largest file that the simulated server accepts. */
const SERVER_LIMIT = 5_000_000;

/** Uploads the added files to a simulated server, with their progress. */
function ServerUpload() {
  const [items, setItems] = useState<OhmyuiFileUploadItem[]>([]);
  const timers = useRef(new Map<File, ReturnType<typeof setInterval>>());
  useEffect(() => {
    const running = timers.current;
    return () => running.forEach((timer) => clearInterval(timer));
  }, []);

  /** Changes the item of a file. */
  function patch(file: File, change: Partial<OhmyuiFileUploadItem>): void {
    setItems((list) =>
      list.map((item) => (item.file === file ? { ...item, ...change } : item)),
    );
  }

  /** Stops the upload of a file. */
  function stop(file: File): void {
    clearInterval(timers.current.get(file));
    timers.current.delete(file);
  }

  /** Starts the upload of the files. */
  function upload(files: File[]): void {
    for (const file of files) {
      patch(file, { status: 'uploading', progress: 0 });
      let progress = 0;
      const timer = setInterval(() => {
        progress = Math.min(100, progress + 6 + Math.round(Math.random() * 10));
        if (file.size > SERVER_LIMIT && progress >= 60) {
          stop(file);
          patch(file, {
            status: 'error',
            error: 'The file is larger than 5 MB.',
          });
        } else if (progress === 100) {
          stop(file);
          patch(file, { status: 'done' });
        } else {
          patch(file, { progress });
        }
      }, 250);
      timers.current.set(file, timer);
    }
  }

  return (
    <div style={column}>
      <OhmyuiFileUpload
        label="Documents"
        hint="Any file. The simulated server stops the files over 5 MB."
        multiple
        value={items}
        onValueChange={setItems}
        onAdded={upload}
        onRemoved={(item) => stop(item.file)}
      />
    </div>
  );
}

/** Form that sends a file, with the message of the browser without one. */
function ResumeForm() {
  const [sent, setSent] = useState('nothing yet');
  return (
    <form
      style={column}
      action={(data) => {
        const files = data
          .getAll('resume')
          .filter((entry) => entry instanceof File);
        setSent(files.map((file) => file.name).join(', '));
      }}
    >
      <OhmyuiFileUpload label="Resume" name="resume" accept=".pdf" required />
      <span>
        <OhmyuiButton type="submit" label="Send" size="sm" />
      </span>
      <code>sent: {sent}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiFileUpload> = {
  title: 'Components/FileUpload',
  component: OhmyuiFileUpload,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    accept: { control: 'text' },
    multiple: { control: 'boolean' },
    maxSize: { control: 'number' },
    maxFiles: { control: 'number' },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  args: {
    label: 'Profile picture',
    ariaLabel: '',
    hint: 'PNG or JPG, up to 2 MB.',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    size: 'md',
    accept: '.png,.jpg,.jpeg',
    multiple: false,
    maxSize: 2_000_000,
    maxFiles: null,
    disabled: false,
    required: false,
    onValueChange: action('onValueChange'),
    onAdded: action('onAdded'),
    onRemoved: action('onRemoved'),
    onRejected: action('onRejected'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiFileUpload {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color shows on the icon tiles and on the border of the drop area while files are dragged over it.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiFileUpload
          key={variant}
          size="sm"
          label={variant}
          variant={variant}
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
        <OhmyuiFileUpload
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={[{ file: contract }]}
        />
      ))}
    </div>
  ),
};

/* States */
export const States: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each file shows its size and the state of its upload: chosen, uploading with a progress bar, uploaded, or failed with the message of the page. The page sets `status`, `progress` and `error` on the items of `value`.',
      },
    },
  },
  render: () => (
    <div style={column}>
      <OhmyuiFileUpload label="Uploads" multiple defaultValue={uploads} />
      <OhmyuiFileUpload label="Error" errorMessage="Add at least one file." />
      <OhmyuiFileUpload
        label="Success"
        successMessage="All the files are uploaded."
        defaultValue={[uploads[2]]}
      />
      <OhmyuiFileUpload label="Disabled" disabled defaultValue={[uploads[2]]} />
    </div>
  ),
};

/* Behavior */
export const Multiple: Story = {
  name: 'Behavior / More files with limits',
  args: {
    label: 'Photos',
    hint: 'Up to 3 images, 2 MB each.',
    accept: 'image/*',
    multiple: true,
    maxFiles: 3,
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `multiple` the files add up in the list. A file of a type that `accept` does not list, larger than `maxSize` or over `maxFiles` is not added: the component says why under the drop area and `onRejected` receives it. Without `multiple` a new file replaces the chosen one, and `onRemoved` receives the old one.',
      },
    },
  },
};
export const UploadProgress: Story = {
  name: 'Behavior / Simulated upload',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The component does not upload: the page uploads the files that `onAdded` receives and updates the items of `value` with `status`, `progress` and `error`. Here a simulated server uploads every file, and stops the files over 5 MB at 60%. `onRemoved` lets the page stop an upload.',
      },
    },
  },
  render: () => <ServerUpload />,
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `name` the form sends the files with its other fields, so an `action` of React reads them from its `FormData`. With `required` the browser asks for a file before it sends the form.',
      },
    },
  },
  render: () => <ResumeForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Drop area and list',
  args: { multiple: true, accept: '', maxSize: null },
  parameters: {
    docs: {
      description: {
        story:
          'Dragging needs a mouse, so the drop area always has a button that opens the file picker of the system, in the Tab order; a click anywhere on the area opens it too. The component is a group named by its label and described by its message. A polite status region reads the files added and removed, and an alert reads why a file was not added. Each file of the list has a remove button named by the file ("Remove Team photo.jpg"); after a removal the focus goes to the next remove button, or back to the choose button. A file that is uploading has a progress bar named by the file. The icon of a file shows its type, and turns into a check or an alert icon when the upload ends.',
      },
    },
  },
};
