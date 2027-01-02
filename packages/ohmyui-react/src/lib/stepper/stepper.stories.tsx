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
 * @file stepper.stories.tsx
 * @description Storybook stories of Stepper: orientations, label positions,
 * colors, sizes, descriptions and icons, optional steps and errors, a linear
 * form, many steps in a narrow space, own buttons, a right-to-left page and
 * accessibility.
 */

import { useState, type CSSProperties, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { CreditCard, Package, ShoppingCart, Truck } from 'lucide-react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiInput } from '../input/input.js';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiStepper,
  type OhmyuiStepItem,
  type OhmyuiStepperLabelPosition,
  type OhmyuiStepperSize,
  type OhmyuiStepperVariant,
} from './stepper.js';

const variants: OhmyuiStepperVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiStepperSize[] = ['xs', 'sm', 'md', 'lg'];
const labelPositions: OhmyuiStepperLabelPosition[] = ['end', 'bottom'];

/** Column of the steppers of a story. */
const column: CSSProperties = { display: 'grid', gap: 40 };

/** Text of the content of a step. */
function note(text: string): ReactNode {
  return (
    <OhmyuiText as="p" color="muted">
      {text}
    </OhmyuiText>
  );
}

/** Steps with only a label, which is also their content. */
function plainSteps(...labels: string[]): OhmyuiStepItem[] {
  return labels.map((label) => ({ label, content: note(label) }));
}

const order = plainSteps('Cart', 'Shipping', 'Payment', 'Confirmation');
const enrollment = plainSteps(
  'Personal data',
  'Documents',
  'Exams',
  'Payment',
  'Confirmation',
);
const account: OhmyuiStepItem[] = [
  {
    label: 'Account',
    description: 'Email and password',
    content: (
      <div style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
        <OhmyuiInput
          label="Email"
          type="email"
          placeholder="name@example.com"
        />
        <OhmyuiInput label="Password" type="password" />
      </div>
    ),
  },
  {
    label: 'Profile',
    description: 'Name and course',
    content: (
      <div style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
        <OhmyuiInput label="Full name" />
        <OhmyuiInput label="Course" />
      </div>
    ),
  },
  {
    label: 'Notifications',
    optional: true,
    content: note(
      'Choose how to hear about new grades and messages. You can skip this step and change it later.',
    ),
  },
  {
    label: 'Review',
    content: note('Check the data and finish to create the account.'),
  },
];

/** Linear stepper whose steps are completed when their field is valid. */
function LinearForm() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [blocked, setBlocked] = useState<readonly number[]>([]);
  const [done, setDone] = useState(false);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validName = name.trim().length > 1;
  const emailError = blocked.includes(0) && !validEmail;
  const nameError = blocked.includes(1) && !validName;
  return (
    <OhmyuiStepper
      linear
      onBlocked={(index) => setBlocked([...blocked, index])}
      onFinished={() => setDone(true)}
      steps={[
        {
          label: 'Email',
          completed: validEmail,
          errorMessage: emailError ? 'Enter a valid email' : '',
          content: (
            <div style={{ maxWidth: 420 }}>
              <OhmyuiInput
                label="Email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onInputChange={setEmail}
                errorMessage={
                  emailError ? 'Enter an address like name@example.com' : ''
                }
              />
            </div>
          ),
        },
        {
          label: 'Name',
          completed: validName,
          errorMessage: nameError ? 'Enter your name' : '',
          content: (
            <div style={{ maxWidth: 420 }}>
              <OhmyuiInput
                label="Full name"
                value={name}
                onInputChange={setName}
                errorMessage={
                  nameError ? 'The name needs at least 2 letters' : ''
                }
              />
            </div>
          ),
        },
        {
          label: 'Confirm',
          content: note(
            done
              ? `Account created for ${name} (${email}).`
              : `Finish to create the account for ${name} (${email}).`,
          ),
        },
      ]}
    />
  );
}

/** Stepper moved by the buttons of the application. */
function OwnButtonsStepper() {
  const [active, setActive] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const steps: OhmyuiStepItem[] = [
    { label: 'Upload', content: note('Upload the thesis as a PDF.') },
    { label: 'Check', content: note('The office checks the file.') },
    {
      label: 'Publish',
      content: note('The thesis is published in the archive.'),
    },
  ];
  return (
    <>
      <OhmyuiStepper
        key={attempt}
        steps={steps}
        variant="secondary"
        showNavigation={false}
        activeIndex={active}
        onActiveIndexChange={setActive}
      />
      <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
        <OhmyuiButton
          variant="ghost"
          label="Previous"
          onClicked={() => setActive(Math.max(active - 1, 0))}
        />
        <OhmyuiButton
          variant="ghost"
          label="Start again"
          onClicked={() => {
            setActive(0);
            setAttempt(attempt + 1);
          }}
        />
        <OhmyuiButton
          variant="secondary"
          label="Next"
          onClicked={() => setActive(Math.min(active + 1, steps.length - 1))}
        />
      </div>
    </>
  );
}

const meta: Meta<typeof OhmyuiStepper> = {
  title: 'Components/Stepper',
  component: OhmyuiStepper,
  argTypes: {
    steps: { control: false },
    activeIndex: { control: false },
    defaultActiveIndex: { control: false },
    linear: { control: 'boolean' },
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    labelPosition: { control: 'select', options: labelPositions },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    showNavigation: { control: 'boolean' },
    backLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    finishLabel: { control: 'text' },
    ariaLabel: { control: 'text' },
  },
  args: {
    steps: account,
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
    onActiveIndexChange: action('onActiveIndexChange'),
    onFinished: action('onFinished'),
    onBlocked: action('onBlocked'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  args: { orientation: 'vertical', defaultActiveIndex: 1 },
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
  render: () => (
    <div style={column}>
      {labelPositions.map((position) => (
        <OhmyuiStepper
          key={position}
          ariaLabel={`Steps, labels at the ${position}`}
          steps={order}
          labelPosition={position}
          defaultActiveIndex={2}
          showNavigation={false}
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(420px, 1fr))',
        gap: 32,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiStepper
          key={variant}
          ariaLabel={`Steps, ${variant}`}
          steps={order}
          variant={variant}
          labelPosition="bottom"
          defaultActiveIndex={2}
          showNavigation={false}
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
        <OhmyuiStepper
          key={size}
          ariaLabel={`Steps, size ${size}`}
          steps={order}
          size={size}
          defaultActiveIndex={1}
        />
      ))}
    </div>
  ),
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
  render: () => (
    <OhmyuiStepper
      labelPosition="bottom"
      variant="tertiary"
      defaultActiveIndex={1}
      steps={[
        {
          label: 'Cart',
          description: '3 items',
          icon: <ShoppingCart />,
          content: note('Your cart.'),
        },
        {
          label: 'Shipping',
          description: 'Delivery in 2 days',
          icon: <Truck />,
          content: note('Choose the address and the courier.'),
        },
        {
          label: 'Payment',
          description: 'Card or transfer',
          icon: <CreditCard />,
          content: note('Pay with a card or a bank transfer.'),
        },
        {
          label: 'Delivery',
          description: 'Track the parcel',
          icon: <Package />,
          content: note('Follow the parcel to your door.'),
        },
      ]}
    />
  ),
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
  render: () => (
    <OhmyuiStepper
      defaultActiveIndex={3}
      showNavigation={false}
      steps={[
        { label: 'Personal data', content: note('Personal data') },
        {
          label: 'Documents',
          errorMessage: 'The ID card has expired',
          content: note('Documents'),
        },
        {
          label: 'Scholarship',
          optional: true,
          completed: false,
          content: note('Scholarship'),
        },
        {
          label: 'Exams',
          content: note('Choose the exams of the first year.'),
        },
        { label: 'Payment', content: note('Payment') },
      ]}
    />
  ),
};
export const Linear: Story = {
  name: 'Content / Linear form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `linear` a step opens only when the steps before it are completed. Here `completed` follows the validity of each step: "Next" on an invalid step calls `onBlocked`, which the application uses to show the errors. The values stay when the user goes back.',
      },
    },
  },
  render: () => <LinearForm />,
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
  render: () => (
    <div style={{ ...column, maxWidth: 360 }}>
      {labelPositions.map((position) => (
        <OhmyuiStepper
          key={position}
          ariaLabel={`Enrollment, labels at the ${position}`}
          steps={enrollment}
          labelPosition={position}
          defaultActiveIndex={2}
        />
      ))}
    </div>
  ),
};
export const OwnButtons: Story = {
  name: 'Content / Own buttons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `showNavigation` set to `false` the application places its own buttons and moves the stepper with `activeIndex`. A new `key` starts the stepper again, without the completed steps.',
      },
    },
  },
  render: () => <OwnButtonsStepper />,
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
  render: () => (
    <div dir="rtl" style={column}>
      <OhmyuiStepper
        ariaLabel="Horizontal steps"
        steps={order}
        defaultActiveIndex={1}
      />
      <OhmyuiStepper
        ariaLabel="Vertical steps"
        steps={order}
        orientation="vertical"
        defaultActiveIndex={1}
      />
    </div>
  ),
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
  args: { defaultActiveIndex: 1, linear: true },
};
