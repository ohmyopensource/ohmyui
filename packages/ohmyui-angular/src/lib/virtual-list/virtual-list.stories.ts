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
 * @file virtual-list.stories.ts
 * @description Storybook stories of VirtualListComponent: 10,000 rows,
 * rows of different heights, a chat that stays at the end and loads older
 * messages, rows that load at the end, scrolling to a row, empty state,
 * colors, a right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { Component, signal } from '@angular/core';
import { fn } from 'storybook/test';
import { AvatarComponent } from '../avatar/avatar';
import { ButtonComponent } from '../button/button';
import { VirtualItemDirective } from './virtual-item';
import { VirtualListComponent } from './virtual-list';
import type { VirtualListVariant } from './virtual-list';

interface Student {
  id: number;
  name: string;
  course: string;
}

interface Message {
  id: number;
  author: string;
  text: string;
  mine: boolean;
}

const variants: VirtualListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const names = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Katherine Johnson',
  'Dennis Ritchie',
  'Barbara Liskov',
];
const coursesList = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Software Engineering',
];
const sentences = [
  'Did you see the new timetable?',
  'Yes, the lab moved to room 4.',
  'Can you share the notes of the last lesson? I missed the part about the scheduler and the examples of the exercises.',
  'Sure.',
  'The exam is on Thursday at 9. Bring your student card, a pen and the printed form: without the form the professor cannot record the grade.',
  'Thanks!',
  'Anyone for the study group tomorrow afternoon?',
];

const students = (count: number, from = 0): Student[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    name: `${names[(from + i) % names.length]} ${from + i + 1}`,
    course: coursesList[(from + i) % coursesList.length],
  }));

const messages = (count: number, from = 0): Message[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    author: names[Math.abs(from + i) % 3],
    text: sentences[Math.abs(from + i) % sentences.length],
    mine: Math.abs(from + i) % 3 === 0,
  }));

const rowStyle =
  'display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-bottom: 1px solid var(--ohmyui-color-border-default)';

/** A chat that stays at the end and loads older messages. */
@Component({
  selector: 'ohmyui-story-virtual-chat',
  standalone: true,
  imports: [VirtualListComponent, VirtualItemDirective, ButtonComponent],
  template: `
    <div style="display: grid; gap: 12px; max-width: 520px">
      <ohmyui-virtual-list
        #list
        ariaLabel="Messages"
        height="360px"
        [items]="items()"
        [itemSize]="64"
        [stickToEnd]="true"
        [framed]="true"
        (startReached)="loadOlder()"
      >
        <ng-template ohmyuiVirtualItem let-message>
          <div
            [style.display]="'flex'"
            [style.justify-content]="message.mine ? 'flex-end' : 'flex-start'"
            style="padding: 6px 12px"
          >
            <div
              [style.background]="
                message.mine
                  ? 'var(--ohmyui-color-primary-strong)'
                  : 'var(--ohmyui-color-surface-subtle)'
              "
              [style.color]="
                message.mine ? 'var(--ohmyui-color-primary-on-strong)' : null
              "
              style="max-width: 75%; padding: 8px 12px; border-radius: 10px"
            >
              <strong style="display: block; font-size: 13px">{{
                message.author
              }}</strong>
              {{ message.text }}
            </div>
          </div>
        </ng-template>
      </ohmyui-virtual-list>
      <div style="display: flex; gap: 8px">
        <ohmyui-button size="sm" label="Send a message" (clicked)="send()" />
        <ohmyui-button
          size="sm"
          variant="outline"
          label="Back to the end"
          (clicked)="list.scrollToEnd('smooth')"
        />
      </div>
      <p style="margin: 0; font-size: 13px">{{ status() }}</p>
    </div>
  `,
})
class VirtualChatStoryComponent {
  readonly items = signal(messages(40));
  readonly status = signal('Scroll up to load older messages.');
  private oldest = 0;
  private newest = 40;
  private loadingOlder = false;

  loadOlder(): void {
    if (this.loadingOlder || this.oldest <= -200) return;
    this.loadingOlder = true;
    this.status.set('Loading older messages…');
    setTimeout(() => {
      this.oldest -= 20;
      this.items.update((items) => [...messages(20, this.oldest), ...items]);
      this.status.set(`${this.items().length} messages loaded.`);
      this.loadingOlder = false;
    }, 600);
  }

  send(): void {
    this.items.update((items) => [
      ...items,
      {
        id: this.newest++,
        author: names[0],
        text: sentences[this.newest % sentences.length],
        mine: true,
      },
    ]);
  }
}

/** Rows that load when the end comes into view. */
@Component({
  selector: 'ohmyui-story-virtual-infinite',
  standalone: true,
  imports: [VirtualListComponent, VirtualItemDirective],
  template: `
    <div style="max-width: 520px">
      <ohmyui-virtual-list
        ariaLabel="Students"
        height="360px"
        [items]="items()"
        [loading]="loading()"
        [framed]="true"
        (endReached)="loadMore()"
      >
        <ng-template ohmyuiVirtualItem let-student>
          <div style="${rowStyle}">
            <strong style="flex: 1">{{ student.name }}</strong>
            <span>{{ student.course }}</span>
          </div>
        </ng-template>
      </ohmyui-virtual-list>
    </div>
  `,
})
class VirtualInfiniteStoryComponent {
  readonly items = signal(students(30));
  readonly loading = signal(false);

  loadMore(): void {
    if (this.loading() || this.items().length >= 300) return;
    this.loading.set(true);
    setTimeout(() => {
      this.items.update((items) => [...items, ...students(30, items.length)]);
      this.loading.set(false);
    }, 800);
  }
}

const meta: Meta<VirtualListComponent<Student>> = {
  title: 'Components/VirtualList',
  component: VirtualListComponent,
  decorators: [
    moduleMetadata({
      imports: [
        AvatarComponent,
        ButtonComponent,
        VirtualItemDirective,
        VirtualChatStoryComponent,
        VirtualInfiniteStoryComponent,
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    rangeChange: { action: 'rangeChange' },
    startReached: { action: 'startReached' },
    endReached: { action: 'endReached' },
  },
  args: {
    items: students(10000),
    itemKey: 'id',
    itemSize: 64,
    height: '360px',
    overscan: 4,
    threshold: 5,
    stickToEnd: false,
    loading: false,
    emptyTitle: '',
    emptyDescription: '',
    variant: 'primary',
    framed: true,
    itemTemplate: null,
    ariaLabel: 'Students',
    rangeChange: fn(),
    startReached: fn(),
    endReached: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 520px">
        <ohmyui-virtual-list
          [items]="items"
          [itemKey]="itemKey"
          [itemSize]="itemSize"
          [height]="height"
          [overscan]="overscan"
          [threshold]="threshold"
          [stickToEnd]="stickToEnd"
          [loading]="loading"
          [emptyTitle]="emptyTitle"
          [emptyDescription]="emptyDescription"
          [variant]="variant"
          [framed]="framed"
          [ariaLabel]="ariaLabel"
          (rangeChange)="rangeChange($event)"
          (startReached)="startReached()"
          (endReached)="endReached()"
        >
          <ng-template ohmyuiVirtualItem let-student let-index="index">
            <div style="${rowStyle}">
              <ohmyui-avatar size="sm" [name]="student.name" />
              <span style="flex: 1; min-width: 0">
                <strong style="display: block">{{ student.name }}</strong>
                <span style="font-size: 13px">{{ student.course }}</span>
              </span>
              <span style="font-size: 13px">#{{ index + 1 }}</span>
            </div>
          </ng-template>
        </ohmyui-virtual-list>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<VirtualListComponent<Student>>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Heights: Story = {
  name: 'Content / Rows of different heights',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Each row is measured as it is drawn, so rows can have any height; `itemSize` only counts until the first rows are measured, then the rows not measured yet take their average. Rows above the view that change height do not move the rows in view.',
      },
    },
  },
  render: () => ({
    props: { items: messages(5000) },
    template: `
      <div style="max-width: 520px">
        <ohmyui-virtual-list ariaLabel="Messages" height="360px" [items]="items" [itemSize]="64" [framed]="true">
          <ng-template ohmyuiVirtualItem let-message let-index="index">
            <div style="${rowStyle}; align-items: flex-start">
              <strong style="flex: none; width: 3.5em">#{{ index + 1 }}</strong>
              <span>{{ message.text }}</span>
            </div>
          </ng-template>
        </ohmyui-virtual-list>
      </div>
    `,
  }),
};

export const Chat: Story = {
  name: 'Content / Chat',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `stickToEnd` the list starts at the end and stays there when messages arrive, unless the user scrolled up. `startReached` loads older messages, which are added above without moving the messages in view. `scrollToEnd()` goes back to the last message.',
      },
    },
  },
  render: () => ({
    template: `<ohmyui-story-virtual-chat />`,
  }),
};

export const Infinite: Story = {
  name: 'Content / Loading more',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`endReached` is emitted when the end comes within `threshold` rows of the view, once for each number of rows; with `loading` a row with a spinner follows the last one and screen readers hear "Loading more items".',
      },
    },
  },
  render: () => ({
    template: `<ohmyui-story-virtual-infinite />`,
  }),
};

export const ScrollTo: Story = {
  name: 'Content / Scroll to a row',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`scrollToIndex(index, align, behavior)` scrolls to a row, at the `start`, `center` or `end` of the view, or with the least scrolling (`auto`); `scrollToEnd()` to the last one.',
      },
    },
  },
  render: () => ({
    props: { items: students(10000) },
    template: `
      <div style="display: grid; gap: 12px; max-width: 520px">
        <div style="display: flex; flex-wrap: wrap; gap: 8px">
          <ohmyui-button size="sm" variant="outline" label="Row 1" (clicked)="list.scrollToIndex(0, 'start')" />
          <ohmyui-button size="sm" variant="outline" label="Row 5,000 in the middle" (clicked)="list.scrollToIndex(4999, 'center')" />
          <ohmyui-button size="sm" variant="outline" label="Last row" (clicked)="list.scrollToEnd()" />
        </div>
        <ohmyui-virtual-list #list ariaLabel="Students" height="320px" [items]="items" [framed]="true">
          <ng-template ohmyuiVirtualItem let-student let-index="index">
            <div style="${rowStyle}">
              <strong style="flex: 1">{{ student.name }}</strong>
              <span>#{{ index + 1 }}</span>
            </div>
          </ng-template>
        </ohmyui-virtual-list>
      </div>
    `,
  }),
};

export const Empty: Story = {
  name: 'Content / Empty',
  parameters: {
    docs: {
      description: {
        story:
          'Without items an empty state takes the place of the list, with `emptyTitle`, `emptyDescription`, `emptyIcon` and the actions projected with `ohmyuiVirtualListEmptyActions`.',
      },
    },
  },
  args: {
    items: [],
    emptyTitle: 'No students',
    emptyDescription: 'Students appear here after they enroll.',
  },
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { items: students(1000) },
    template: `
      <div dir="rtl" style="max-width: 520px">
        <ohmyui-virtual-list ariaLabel="Students" height="280px" [items]="items" [framed]="true">
          <ng-template ohmyuiVirtualItem let-student>
            <div style="${rowStyle}">
              <ohmyui-avatar size="sm" [name]="student.name" />
              <strong style="flex: 1">{{ student.name }}</strong>
            </div>
          </ng-template>
        </ohmyui-virtual-list>
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color is the one of the focus of the list, of the spinner of the rows that load and of the empty state.',
      },
    },
  },
  render: () => ({
    props: { variants, items: students(3) },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-virtual-list
            height="220px"
            [ariaLabel]="variant"
            [variant]="variant"
            [items]="items"
            [loading]="true"
            [framed]="true"
          >
            <ng-template ohmyuiVirtualItem let-student>
              <div style="${rowStyle}">{{ student.name }}</div>
            </ng-template>
          </ohmyui-virtual-list>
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
          'The list is a `role="list"` named by `ariaLabel`; each row drawn is a `listitem` with `aria-posinset` and `aria-setsize`, so screen readers say "item 4,821 of 10,000" even if only a few rows exist. The list takes the focus to scroll with the keyboard; a row with the focus stays drawn when it leaves the view. While `loading` the list is `aria-busy` and a live region says "Loading more items".',
      },
    },
  },
};
