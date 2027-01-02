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
 * @file color-picker.tsx
 * @description ColorPicker (`ohmyui-color-picker`): a text field for a color
 * with a swatch of it and a button that opens a dialog below the field, with
 * the color area, the hue and opacity sliders, the eye dropper of the browser
 * and suggested colors. The color can also be typed in hex, `rgb()` or
 * `hsl()` form. It has a label, messages and a clear button, in seven colors,
 * three appearances and five sizes, controlled or keeping its own value. It
 * renders the same HTML as ColorPickerComponent of the Angular library.
 */

'use client';

import { useRef, useState } from 'react';
import { Palette } from 'lucide-react';
import {
  COLOR_EXAMPLES,
  EMPTY_COLOR,
  chosenColor,
  colorSwatches,
  dialogColor,
  formatColor,
  hsvToRgb,
  interpolate,
  typedColor,
  type ColorFormat,
  type ColorSwatch,
  type HsvaColor,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import {
  PickerField,
  type PickerAppearance,
  type PickerProps,
  type PickerSize,
  type PickerStatus,
  type PickerVariant,
} from '../picker/picker-field.js';
import { classNames } from '../utils/class-names.js';
import { ColorPanel, focusColorArea } from './color-panel.js';

/** Form of the written color: `#3b82f6`, `rgb(59, 130, 246)` or `hsl(…)`. */
export type OhmyuiColorPickerFormat = ColorFormat;
/** Value of a color picker: a CSS color in the chosen form, or null. */
export type OhmyuiColorPickerValue = string | null;
/** A suggested color: a CSS color, or a color with a name. */
export type OhmyuiColorPickerSwatch = ColorSwatch;
/** Color of the focused field and of the focus rings. */
export type OhmyuiColorPickerVariant = PickerVariant;
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiColorPickerAppearance = PickerAppearance;
/** Size of a color picker. */
export type OhmyuiColorPickerSize = PickerSize;
/** Validation state of a color picker, set by its messages. */
export type OhmyuiColorPickerStatus = PickerStatus;

/** Props of ColorPicker. */
export interface OhmyuiColorPickerProps extends PickerProps {
  /**
   * Chosen color as a CSS color, or `null` when none is chosen, set by the
   * application together with `onValueChange`. Leave it out to let the color
   * picker keep its value.
   */
  value?: OhmyuiColorPickerValue;
  /**
   * Color chosen at the start when `value` is left out. The reset of the form
   * brings the color picker back to it.
   */
  defaultValue?: OhmyuiColorPickerValue;
  /** Form of the written color and of the value. */
  format?: OhmyuiColorPickerFormat;
  /** Whether the color has an opacity, with its slider. */
  alpha?: boolean;
  /** Suggested colors, shown below the sliders. */
  swatches?: readonly OhmyuiColorPickerSwatch[];
  /** Whether a button picks a color from the screen, where it can. */
  eyeDropper?: boolean;
  /**
   * Key of the color in the form data, written in `format`. Nothing is sent
   * without a value.
   */
  name?: string;
  /** Called with the color when the user changes it, or `null`. */
  onValueChange?: (value: OhmyuiColorPickerValue) => void;
}

/** Suggested colors of a color picker without them. */
const NO_SWATCHES: readonly OhmyuiColorPickerSwatch[] = [];

/**
 * Text field for a color with a swatch of it and a button that opens a dialog
 * with the color area, where the pointer or the arrows change the saturation
 * and the brightness, the hue slider, the opacity slider with `alpha`, a
 * button that picks a color from the screen where the browser has an eye
 * dropper, and the suggested `swatches`. Every change sets the value at once;
 * Enter closes the dialog and Escape closes it and gives back the color it had
 * when it opened. The color can also be typed in hex, `rgb()` or `hsl()` form;
 * Enter or leaving the field reads it, and the value is written in `format`.
 * An empty color picker is `null`. It fills the width of its container.
 */
export function OhmyuiColorPicker({
  value,
  defaultValue = null,
  format = 'hex',
  alpha = false,
  swatches = NO_SWATCHES,
  eyeDropper = true,
  name = '',
  onValueChange,
  ...field
}: OhmyuiColorPickerProps) {
  const { placeholder, disabled = false } = field;
  const texts = useOhmyuiI18n().messages.colorPicker;
  const [current, setOwnValue] = useFieldValue<OhmyuiColorPickerValue>(
    value,
    defaultValue,
  );
  /** Value that the picker had when the dialog opened. */
  const openedWith = useRef<OhmyuiColorPickerValue>(null);
  /** Last color of the dialog, with the value written from it. */
  const [last, setLast] = useState<{
    color: HsvaColor;
    value: OhmyuiColorPickerValue;
  }>({ color: EMPTY_COLOR, value: null });

  const chosen = chosenColor(current, alpha);
  // The value rounds the color: while it is the one written from the dialog,
  // the dialog keeps the exact color, or the arrows could not move it.
  const isExact =
    chosen !== null && current === last.value && (alpha || last.color.a === 1);
  const shown = isExact ? last.color : dialogColor(chosen, last.color);
  const formatted = chosen ? formatColor(chosen, format, alpha, shown.h) : '';

  /** Sets the value and passes it to the application when it changes. */
  function change(next: OhmyuiColorPickerValue): void {
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /** Takes a typed color. */
  function read(text: string): void {
    const typed = typedColor(text, format, alpha, shown.h);
    if (typed || !text) change(typed);
  }

  return (
    <PickerField
      {...field}
      block="ohmyui-color-picker"
      icon={<Palette aria-hidden="true" />}
      placeholder={placeholder || COLOR_EXAMPLES[format]}
      names={{
        choose: texts.choose,
        toggle: formatted
          ? interpolate(texts.change, { color: formatted })
          : texts.choose,
        clear: texts.clear,
        format: texts.format,
      }}
      formatted={formatted}
      leading={
        <span className="ohmyui-color-picker__swatch" aria-hidden="true">
          <span
            className={classNames({
              'ohmyui-color-picker__swatch-fill': true,
              'ohmyui-color-picker__swatch-fill--empty': !chosen,
            })}
            style={{
              backgroundColor: chosen
                ? formatColor(chosen, 'rgb', true)
                : undefined,
            }}
          />
        </span>
      }
      fields={
        name && !disabled && chosen ? (
          <input type="hidden" name={name} value={formatted} />
        ) : null
      }
      onRead={read}
      onShow={(panel) => {
        openedWith.current = current;
        focusColorArea(panel);
      }}
      onCancel={() => change(openedWith.current)}
      onReset={() => setOwnValue(defaultValue)}
    >
      {({ dropDraft, close }) => (
        <ColorPanel
          color={shown}
          onColorChange={(color) => {
            const next = formatColor(hsvToRgb(color), format, alpha, color.h);
            setLast({ color, value: next });
            dropDraft();
            change(next);
          }}
          swatches={colorSwatches(swatches, chosen, format, alpha)}
          onSwatchChoose={(next) => {
            dropDraft();
            change(next);
          }}
          onDone={() => close(true)}
          alpha={alpha}
          eyeDropper={eyeDropper}
        />
      )}
    </PickerField>
  );
}
