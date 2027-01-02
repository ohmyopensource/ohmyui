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
 * @file popover.stories.tsx
 * @description Storybook stories of Popover: the popover opened from a
 * button, the sides, the widths, a popover without a title, a form that closes
 * the popover, and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiInput } from '../input/input.js';
import {
  OhmyuiPopover,
  type OhmyuiPopoverSide,
  type OhmyuiPopoverSize,
} from './popover.js';

const sides: OhmyuiPopoverSide[] = ['top', 'bottom', 'left', 'right'];
const sizes: OhmyuiPopoverSize[] = ['sm', 'md', 'lg'];

/** Row of triggers with room for the popovers around it. */
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 24,
  padding: '160px 16px',
};

/** Popover with a form, closed by the application when the name is saved. */
function RenamePopover() {
  const [name, setName] = useState('ohmyui');
  const [visible, setVisible] = useState(false);
  return (
    <OhmyuiPopover
      trigger={<OhmyuiButton label={`Rename ${name}`} />}
      title="Rename the project"
      size="lg"
      align="start"
      visible={visible}
      onVisibleChange={setVisible}
    >
      <form
        style={{ display: 'grid', gap: 12 }}
        action={(data) => {
          setName(String(data.get('name')));
          setVisible(false);
        }}
      >
        <OhmyuiInput label="Name" name="name" defaultValue={name} required />
        <span>
          <OhmyuiButton type="submit" label="Save" size="sm" />
        </span>
      </form>
    </OhmyuiPopover>
  );
}

const meta: Meta<typeof OhmyuiPopover> = {
  title: 'Components/Popover',
  component: OhmyuiPopover,
  argTypes: {
    title: { control: 'text' },
    side: { control: 'select', options: sides },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    size: { control: 'select', options: sizes },
    closable: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    closeLabel: { control: 'text' },
    trigger: { control: false },
    children: { control: 'text' },
  },
  args: {
    trigger: <OhmyuiButton label="Share" />,
    title: 'Share the project',
    side: 'bottom',
    align: 'center',
    size: 'md',
    closable: true,
    ariaLabel: '',
    closeLabel: '',
    children:
      'Anyone with the link can see the components and the documentation.',
    onVisibleChange: action('onVisibleChange'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={row}>
      <OhmyuiPopover {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Sides */
export const Sides: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {sides.map((side) => (
        <OhmyuiPopover
          key={side}
          trigger={<OhmyuiButton label={side} variant="outline" />}
          title={side}
          side={side}
          size="sm"
        >
          It opens on the other side when there is no room here.
        </OhmyuiPopover>
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {sizes.map((size) => (
        <OhmyuiPopover
          key={size}
          trigger={<OhmyuiButton label={`Size ${size}`} variant="outline" />}
          title={`Size ${size}`}
          size={size}
        >
          The popover is 240, 320 or 400 pixels wide, and never wider than the
          page.
        </OhmyuiPopover>
      ))}
    </div>
  ),
};

/* Content */
export const WithoutTitle: Story = {
  name: 'Content / Without a title',
  args: { title: '', ariaLabel: 'Sharing details' },
};
export const WithForm: Story = {
  name: 'Content / Form',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `visible` and `onVisibleChange` the state is in the application, which closes the popover when the form is sent. The focus goes back to the trigger.',
      },
    },
  },
  render: () => (
    <div style={{ ...row, padding: '40px 16px 280px' }}>
      <RenamePopover />
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Non-modal dialog',
  args: { title: 'Keyboard shortcuts' },
  parameters: {
    docs: {
      description: {
        story:
          'The control of the trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. The popover is a non-modal dialog (`role="dialog"`) named by its title, or by `ariaLabel` or "Details" in the current language. When it opens the focus moves to the first control of its content, or else to the close button or to the popover itself; Escape and the close button close it and give the focus back to the trigger. A click outside or the focus leaving the popover close it too. The popover follows its trigger in the page, so Tab goes from the trigger into it. It opens in the top layer of the page, above every other element, and moves to the opposite side when there is no room. With reduced motion it only fades in.',
      },
    },
  },
};
