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
 * @file stepper.stories.ts
 * @description Storybook stories of StepperComponent: orientations, label
 * positions, colors, sizes, descriptions and icons, optional steps and
 * errors, a linear form, many steps in a narrow space, own buttons, a
 * right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import {
  LucideCreditCard,
  LucidePackage,
  LucideShoppingCart,
  LucideTruck,
} from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { InputComponent } from '../input/input';
import { StepComponent } from './step';
import { StepperComponent } from './stepper';
import type { StepperVariant } from './stepper';

const variants: StepperVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const icons = {
  cart: LucideShoppingCart.icon,
  shipping: LucideTruck.icon,
  payment: LucideCreditCard.icon,
  package: LucidePackage.icon,
};

const text = 'margin: 0; color: var(--ohmyui-color-text-muted)';

const meta: Meta<StepperComponent> = {
  title: 'Components/Stepper',
  component: StepperComponent,
  decorators: [
    moduleMetadata({
      imports: [StepComponent, InputComponent, ButtonComponent],
    }),
  ],
  argTypes: {
    activeIndex: { control: 'number' },
    linear: { control: 'boolean' },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    labelPosition: { control: 'select', options: ['end', 'bottom'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    showNavigation: { control: 'boolean' },
    backLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    finishLabel: { control: 'text' },
    ariaLabel: { control: 'text' },
    finished: { action: 'finished' },
    blocked: { action: 'blocked' },
  },
  args: {
    activeIndex: 0,
    linear: false,
    orientation: 'horizontal',
    labelPosition: 'end',
    variant: 'primary',
    size: 'md',
    showNavigation: true,
    backLabel: '',
    nextLabel: '',
    finishLabel: '',
    ariaLabel: '',
    finished: fn(),
    blocked: fn(),
  },
  render: (args) => {
    // Keep the active step of the controls in step with the stepper.
    const [, updateArgs] = useArgs();
    return {
      props: {
        ...args,
        text,
        activeIndexChange: (index: number) =>
          updateArgs({ activeIndex: index }),
      },
      template: `
        <ohmyui-stepper
          [activeIndex]="activeIndex" [linear]="linear"
          [orientation]="orientation" [labelPosition]="labelPosition"
          [variant]="variant" [size]="size" [showNavigation]="showNavigation"
          [backLabel]="backLabel" [nextLabel]="nextLabel"
          [finishLabel]="finishLabel" [ariaLabel]="ariaLabel"
          (activeIndexChange)="activeIndexChange($event)"
          (finished)="finished($event)" (blocked)="blocked($event)"
        >
          <ohmyui-step label="Account" description="Email and password">
            <div style="display: grid; gap: 12px; max-width: 420px">
              <ohmyui-input label="Email" type="email" placeholder="name@example.com" />
              <ohmyui-input label="Password" type="password" />
            </div>
          </ohmyui-step>
          <ohmyui-step label="Profile" description="Name and course">
            <div style="display: grid; gap: 12px; max-width: 420px">
              <ohmyui-input label="Full name" />
              <ohmyui-input label="Course" />
            </div>
          </ohmyui-step>
          <ohmyui-step label="Notifications" [optional]="true">
            <p [style]="text">Choose how to hear about new grades and messages. You can skip this step and change it later.</p>
          </ohmyui-step>
          <ohmyui-step label="Review">
            <p [style]="text">Check the data and finish to create the account.</p>
          </ohmyui-step>
        </ohmyui-stepper>
      `,
    };
  },
};
export default meta;
type Story = StoryObj<StepperComponent>;

/* Playground */
export const Playground: Story = {};

/* Orientations */
export const Vertical: Story = {
  name: 'Orientations / Vertical',
  parameters: {
    docs: {
      description: {
        story:
          'In a vertical stepper the content opens under the active step, and the line runs along the content to the next step. It suits narrow columns and long processes.',
      },
    },
  },
  args: { orientation: 'vertical', activeIndex: 1 },
};

/* Label positions */
export const LabelPositions: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`end` puts the label beside the circle; `bottom` puts it below, in columns of the same width.',
      },
    },
  },
  render: () => ({
    props: { text },
    template: `
      <div style="display: grid; gap: 40px">
        @for (position of ['end', 'bottom']; track position) {
          <ohmyui-stepper [labelPosition]="position" [activeIndex]="2" [showNavigation]="false">
            <ohmyui-step label="Cart"><p [style]="text">Cart</p></ohmyui-step>
            <ohmyui-step label="Shipping" description="Address and courier"><p [style]="text">Shipping</p></ohmyui-step>
            <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
            <ohmyui-step label="Confirmation"><p [style]="text">Confirmation</p></ohmyui-step>
          </ohmyui-stepper>
        }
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
          'The color fills the completed steps and their lines, the active circle and the button that goes forward, and draws the focus ring.',
      },
    },
  },
  render: () => ({
    props: { variants, text },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(420px, 1fr)); gap: 32px">
        @for (variant of variants; track variant) {
          <ohmyui-stepper [ariaLabel]="variant + ' steps'" [variant]="variant" labelPosition="bottom" [activeIndex]="2" [showNavigation]="false">
            <ohmyui-step label="Cart"><p [style]="text">Cart</p></ohmyui-step>
            <ohmyui-step label="Shipping"><p [style]="text">Shipping</p></ohmyui-step>
            <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
            <ohmyui-step label="Done"><p [style]="text">Done</p></ohmyui-step>
          </ohmyui-stepper>
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'], text },
    template: `
      <div style="display: grid; gap: 32px">
        @for (size of sizes; track size) {
          <ohmyui-stepper [ariaLabel]="'Size ' + size" [size]="size" [activeIndex]="1">
            <ohmyui-step label="Cart"><p [style]="text">Size {{ size }}</p></ohmyui-step>
            <ohmyui-step label="Shipping" description="Address and courier"><p [style]="text">Size {{ size }}</p></ohmyui-step>
            <ohmyui-step label="Payment"><p [style]="text">Size {{ size }}</p></ohmyui-step>
          </ohmyui-stepper>
        }
      </div>
    `,
  }),
};

/* Content */
export const Icons: Story = {
  name: 'Content / Descriptions and icons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A `description` adds a second line under the label. An `icon` takes the place of the number; completed steps still show the check.',
      },
    },
  },
  render: () => ({
    props: { icons, text },
    template: `
      <ohmyui-stepper labelPosition="bottom" [activeIndex]="1" variant="tertiary">
        <ohmyui-step label="Cart" description="3 items" [icon]="icons.cart">
          <p [style]="text">Your cart.</p>
        </ohmyui-step>
        <ohmyui-step label="Shipping" description="Delivery in 2 days" [icon]="icons.shipping">
          <p [style]="text">Choose the address and the courier.</p>
        </ohmyui-step>
        <ohmyui-step label="Payment" description="Card or transfer" [icon]="icons.payment">
          <p [style]="text">Pay with a card or a bank transfer.</p>
        </ohmyui-step>
        <ohmyui-step label="Delivery" description="Track the parcel" [icon]="icons.package">
          <p [style]="text">Follow the parcel to your door.</p>
        </ohmyui-step>
      </ohmyui-stepper>
    `,
  }),
};

export const States: Story = {
  name: 'Content / Optional steps and errors',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`optional` marks a step that can be skipped. `errorMessage` marks a step with the error icon and shows the message in place of the description. `completed` decides the check: by default a step is completed once the user moves past it.',
      },
    },
  },
  render: () => ({
    props: { text },
    template: `
      <ohmyui-stepper [activeIndex]="3" [showNavigation]="false">
        <ohmyui-step label="Personal data"><p [style]="text">Personal data</p></ohmyui-step>
        <ohmyui-step label="Documents" errorMessage="The ID card has expired"><p [style]="text">Documents</p></ohmyui-step>
        <ohmyui-step label="Scholarship" [optional]="true" [completed]="false"><p [style]="text">Scholarship</p></ohmyui-step>
        <ohmyui-step label="Exams"><p [style]="text">Choose the exams of the first year.</p></ohmyui-step>
        <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
      </ohmyui-stepper>
    `,
  }),
};

export const Linear: Story = {
  name: 'Content / Linear form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `linear` a step opens only when the steps before it are completed. Here `completed` follows the validity of each step: "Next" on an invalid step emits `blocked`, which the page uses to show the errors. The values stay when the user goes back.',
      },
    },
  },
  render: () => ({
    props: {
      text,
      email: '',
      name: '',
      tried: [false, false],
      done: false,
      validEmail: (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    },
    template: `
      <ohmyui-stepper [linear]="true" (blocked)="tried[$event] = true; tried = [...tried]" (finished)="done = true">
        <ohmyui-step label="Email" [completed]="validEmail(email)"
          [errorMessage]="tried[0] && !validEmail(email) ? 'Enter a valid email' : ''">
          <div style="max-width: 420px">
            <ohmyui-input label="Email" type="email" placeholder="name@example.com"
              [errorMessage]="tried[0] && !validEmail(email) ? 'Enter an address like name@example.com' : ''"
              (inputChange)="email = $event" />
          </div>
        </ohmyui-step>
        <ohmyui-step label="Name" [completed]="name.trim().length > 1"
          [errorMessage]="tried[1] && name.trim().length < 2 ? 'Enter your name' : ''">
          <div style="max-width: 420px">
            <ohmyui-input label="Full name"
              [errorMessage]="tried[1] && name.trim().length < 2 ? 'The name needs at least 2 letters' : ''"
              (inputChange)="name = $event" />
          </div>
        </ohmyui-step>
        <ohmyui-step label="Confirm">
          @if (done) {
            <p [style]="text">Account created for {{ name }} ({{ email }}).</p>
          } @else {
            <p [style]="text">Finish to create the account for {{ name }} ({{ email }}).</p>
          }
        </ohmyui-step>
      </ohmyui-stepper>
    `,
  }),
};

export const Narrow: Story = {
  name: 'Content / Narrow space',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'When the steps do not fit in one row, the stepper shows only the circles, with the position and the label of the active step under them. The labels stay for screen readers. It measures its own width, so it works in a narrow column of a wide page too.',
      },
    },
  },
  render: () => ({
    props: { text },
    template: `
      <div style="display: grid; gap: 40px">
        <div style="max-width: 360px">
          <ohmyui-stepper ariaLabel="Enrollment steps, narrow" [activeIndex]="2">
            <ohmyui-step label="Personal data"><p [style]="text">Personal data</p></ohmyui-step>
            <ohmyui-step label="Documents"><p [style]="text">Documents</p></ohmyui-step>
            <ohmyui-step label="Exams"><p [style]="text">Choose the exams of the first year.</p></ohmyui-step>
            <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
            <ohmyui-step label="Confirmation"><p [style]="text">Confirmation</p></ohmyui-step>
          </ohmyui-stepper>
        </div>
        <div style="max-width: 360px">
          <ohmyui-stepper ariaLabel="Enrollment steps, narrow, labels below" labelPosition="bottom" [activeIndex]="2">
            <ohmyui-step label="Personal data"><p [style]="text">Personal data</p></ohmyui-step>
            <ohmyui-step label="Documents"><p [style]="text">Documents</p></ohmyui-step>
            <ohmyui-step label="Exams"><p [style]="text">Choose the exams of the first year.</p></ohmyui-step>
            <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
            <ohmyui-step label="Confirmation"><p [style]="text">Confirmation</p></ohmyui-step>
          </ohmyui-stepper>
        </div>
      </div>
    `,
  }),
};

export const OwnButtons: Story = {
  name: 'Content / Own buttons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `showNavigation` set to `false` the page places its own buttons and calls `previous()`, `next()`, `goTo()`, `finish()` and `reset()` on the stepper.',
      },
    },
  },
  render: () => ({
    props: { text },
    template: `
      <ohmyui-stepper #stepper [showNavigation]="false" variant="secondary">
        <ohmyui-step label="Upload"><p [style]="text">Upload the thesis as a PDF.</p></ohmyui-step>
        <ohmyui-step label="Check"><p [style]="text">The office checks the file.</p></ohmyui-step>
        <ohmyui-step label="Publish"><p [style]="text">The thesis is published in the archive.</p></ohmyui-step>
      </ohmyui-stepper>
      <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 24px">
        <span style="display: flex"><ohmyui-button variant="ghost" label="Previous" (clicked)="stepper.previous()" /></span>
        <span style="display: flex"><ohmyui-button variant="ghost" label="Start again" (clicked)="stepper.reset()" /></span>
        <span style="display: flex"><ohmyui-button variant="secondary" label="Next" (clicked)="stepper.next()" /></span>
      </div>
    `,
  }),
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In a right-to-left page the steps start on the right and the buttons swap sides.',
      },
    },
  },
  render: () => ({
    props: { text },
    template: `
      <div dir="rtl" style="display: grid; gap: 40px">
        <ohmyui-stepper ariaLabel="Right to left steps" [activeIndex]="1">
          <ohmyui-step label="Cart"><p [style]="text">Cart</p></ohmyui-step>
          <ohmyui-step label="Shipping" description="OhMyUI! courier"><p [style]="text">Shipping</p></ohmyui-step>
          <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
        </ohmyui-stepper>
        <ohmyui-stepper ariaLabel="Right to left vertical steps" orientation="vertical" [activeIndex]="1">
          <ohmyui-step label="Cart"><p [style]="text">Cart</p></ohmyui-step>
          <ohmyui-step label="Shipping"><p [style]="text">Shipping</p></ohmyui-step>
          <ohmyui-step label="Payment"><p [style]="text">Payment</p></ohmyui-step>
        </ohmyui-stepper>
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
          'The steps are an ordered list named "Steps" (or `ariaLabel`), so screen readers say how many there are. The active step is text with `aria-current="step"`; a step that can be opened is a button, and its name ends with its state ("Completed", "Error"). The number in the circle is hidden, because the list already gives the position. The content of each step is a group named "Step 2 of 4: Profile": after a move made with a button or a step, the focus goes there, so screen readers read where the user is and the Tab key continues inside the new step.',
      },
    },
  },
  args: { activeIndex: 1, linear: true },
};
