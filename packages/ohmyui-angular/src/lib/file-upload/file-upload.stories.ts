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
 * @file file-upload.stories.ts
 * @description Storybook stories of FileUploadComponent: the playground,
 * the colors, the sizes, the states of the uploads, more files with limits,
 * a simulated upload, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { Component, OnDestroy, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { FileUploadComponent } from './file-upload';
import type { FileUploadItem, FileUploadVariant } from './file-upload';

/** A file of a name, a type and a size in bytes, for the stories. */
function sample(name: string, type: string, size: number): File {
  return new File([new Uint8Array(size)], name, { type });
}

/** Files in each state of an upload. */
function uploads(): FileUploadItem[] {
  return [
    { file: sample('Quarterly report.pdf', 'application/pdf', 1_840_000) },
    {
      file: sample('Team photo.jpg', 'image/jpeg', 3_200_000),
      status: 'uploading',
      progress: 64,
    },
    {
      file: sample('Budget 2027.xlsx', 'application/vnd.ms-excel', 96_000),
      status: 'done',
    },
    {
      file: sample('Product demo.mp4', 'video/mp4', 48_000_000),
      status: 'error',
      error: 'The server did not answer. Try again.',
    },
  ];
}

const variants: FileUploadVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

/** Largest file that the simulated server accepts. */
const SERVER_LIMIT = 5_000_000;

/** Uploads the added files to a simulated server, with their progress. */
@Component({
  selector: 'ohmyui-file-upload-server-story',
  standalone: true,
  imports: [FileUploadComponent],
  template: `
    <div style="max-width: 480px">
      <ohmyui-file-upload
        label="Documents"
        hint="Any file. The simulated server stops the files over 5 MB."
        [multiple]="true"
        [value]="items()"
        (valueChange)="items.set($event)"
        (added)="upload($event)"
        (removed)="stop($event.file)"
      />
    </div>
  `,
})
class FileUploadServerStoryComponent implements OnDestroy {
  readonly items = signal<FileUploadItem[]>([]);
  private readonly timers = new Map<File, ReturnType<typeof setInterval>>();

  upload(files: File[]): void {
    for (const file of files) {
      this.patch(file, { status: 'uploading', progress: 0 });
      let progress = 0;
      const timer = setInterval(() => {
        progress = Math.min(100, progress + 6 + Math.round(Math.random() * 10));
        if (file.size > SERVER_LIMIT && progress >= 60) {
          this.stop(file);
          this.patch(file, {
            status: 'error',
            error: 'The file is larger than 5 MB.',
          });
        } else if (progress === 100) {
          this.stop(file);
          this.patch(file, { status: 'done' });
        } else {
          this.patch(file, { progress });
        }
      }, 250);
      this.timers.set(file, timer);
    }
  }

  stop(file: File): void {
    clearInterval(this.timers.get(file));
    this.timers.delete(file);
  }

  ngOnDestroy(): void {
    this.timers.forEach((timer) => clearInterval(timer));
  }

  private patch(file: File, change: Partial<FileUploadItem>): void {
    this.items.update((items) =>
      items.map((item) => (item.file === file ? { ...item, ...change } : item)),
    );
  }
}

const meta: Meta<FileUploadComponent> = {
  title: 'Components/FileUpload',
  component: FileUploadComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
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
    value: { control: false },
    valueChange: { action: 'valueChange' },
    added: { action: 'added' },
    removed: { action: 'removed' },
    rejected: { action: 'rejected' },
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
    value: [],
    valueChange: fn(),
    added: fn(),
    removed: fn(),
    rejected: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 480px">
        <ohmyui-file-upload
          [label]="label" [ariaLabel]="ariaLabel" [hint]="hint"
          [errorMessage]="errorMessage" [successMessage]="successMessage"
          [variant]="variant" [size]="size" [accept]="accept"
          [multiple]="multiple" [maxSize]="maxSize" [maxFiles]="maxFiles"
          [disabled]="disabled" [required]="required" [value]="value"
          (valueChange)="value = $event; valueChange($event)"
          (added)="added($event)" (removed)="removed($event)"
          (rejected)="rejected($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<FileUploadComponent>;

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
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px">
        @for (variant of variants; track variant) {
          <ohmyui-file-upload size="sm" [label]="variant" [variant]="variant" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      sizes: ['sm', 'md', 'lg'],
      value: [{ file: sample('Contract.pdf', 'application/pdf', 420_000) }],
    },
    template: `
      <div style="display: grid; gap: 24px; max-width: 480px">
        @for (size of sizes; track size) {
          <ohmyui-file-upload [label]="'Size ' + size" [size]="size" [value]="value" />
        }
      </div>
    `,
  }),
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
  render: () => ({
    props: { value: uploads(), done: [uploads()[2]] },
    template: `
      <div style="display: grid; gap: 24px; max-width: 480px">
        <ohmyui-file-upload label="Uploads" [multiple]="true" [value]="value" />
        <ohmyui-file-upload label="Error" errorMessage="Add at least one file." />
        <ohmyui-file-upload label="Success" successMessage="All the files are uploaded." [value]="done" />
        <ohmyui-file-upload label="Disabled" [disabled]="true" [value]="done" />
      </div>
    `,
  }),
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
          'With `multiple` the files add up in the list. A file of a type that `accept` does not list, larger than `maxSize` or over `maxFiles` is not added: the component says why under the drop area and `rejected` emits it. Without `multiple` a new file replaces the chosen one, and `removed` emits the old one.',
      },
    },
  },
};

export const Upload: Story = {
  name: 'Behavior / Simulated upload',
  decorators: [moduleMetadata({ imports: [FileUploadServerStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The component does not upload: the page uploads the files that `added` emits and updates the items of `value` with `status`, `progress` and `error`. Here a simulated server uploads every file, and stops the files over 5 MB at 60%. `removed` lets the page stop an upload.',
      },
    },
  },
  render: () => ({
    template: `<ohmyui-file-upload-server-story />`,
  }),
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<FileUploadItem[]>([], [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 480px">
        <ohmyui-file-upload
          label="Resume"
          accept=".pdf"
          [required]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Add your resume as a PDF.' : ''"
        />
        <code>files: {{ control.value?.length ?? 0 }}</code>
      </div>
    `,
  }),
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
