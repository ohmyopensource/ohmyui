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
 * @file checkbox-group.spec.tsx
 * @description Unit tests of CheckboxGroup: the fieldset in the host element,
 * the legend, the checkboxes inside it, the disabled state through the
 * fieldset, the error message and the description.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiCheckbox } from './checkbox.js';
import {
  OhmyuiCheckboxGroup,
  type OhmyuiCheckboxGroupProps,
} from './checkbox-group.js';

/** Renders a group with two checkboxes. */
function renderGroup(props: OhmyuiCheckboxGroupProps = {}) {
  const { container } = render(
    <OhmyuiCheckboxGroup label="Notifiche" {...props}>
      <OhmyuiCheckbox label="Email" />
      <OhmyuiCheckbox label="SMS" />
    </OhmyuiCheckboxGroup>,
  );
  return {
    container,
    fieldset: container.querySelector(
      'ohmyui-checkbox-group > fieldset',
    ) as HTMLFieldSetElement,
  };
}

describe('CheckboxGroup', () => {
  afterEach(() => cleanup());

  it('should render a native fieldset in the host element', () => {
    const { fieldset } = renderGroup();
    expect(fieldset.className).toBe('ohmyui-checkbox-group');
  });

  it('should render the legend with the group label', () => {
    const { fieldset } = renderGroup();
    expect(fieldset.querySelector('legend')?.textContent).toBe('Notifiche');
  });

  it('should render every checkbox inside it', () => {
    const { fieldset } = renderGroup();
    expect(fieldset.querySelectorAll('ohmyui-checkbox').length).toBe(2);
  });

  it('should disable every checkbox input through the native fieldset', () => {
    const { fieldset } = renderGroup({ disabled: true });
    const inputs = fieldset.querySelectorAll('input');
    expect(inputs.length).toBe(2);
    // `disabled` only reflects the attribute of the input; a disabled
    // fieldset around it shows through the :disabled state.
    inputs.forEach((input) => expect(input.matches(':disabled')).toBe(true));
  });

  it('should lay out the checkboxes in a row when horizontal', () => {
    const { fieldset } = renderGroup({ orientation: 'horizontal' });
    expect(
      fieldset.classList.contains('ohmyui-checkbox-group--horizontal'),
    ).toBe(true);
  });

  it('should render the error message with role alert when in error state', () => {
    const { fieldset } = renderGroup({
      error: true,
      errorMessage: 'Seleziona almeno una opzione.',
    });
    expect(fieldset.querySelector('[role="alert"]')?.textContent).toBe(
      'Seleziona almeno una opzione.',
    );
    expect(fieldset.classList.contains('ohmyui-checkbox-group--error')).toBe(
      true,
    );
  });

  it('should describe the group with the description and the error message', () => {
    const { fieldset } = renderGroup({
      description: 'Scegli come ricevere gli avvisi.',
      error: true,
      errorMessage: 'Seleziona almeno una opzione.',
    });
    const ids = (fieldset.getAttribute('aria-describedby') ?? '').split(' ');
    expect(
      ids.map((id) =>
        fieldset.querySelector(`[id="${id}"]`)?.textContent?.trim(),
      ),
    ).toEqual([
      'Scegli come ricevere gli avvisi.',
      'Seleziona almeno una opzione.',
    ]);
  });
});
