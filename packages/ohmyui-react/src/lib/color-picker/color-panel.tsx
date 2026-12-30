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
 * @file color-panel.tsx
 * @description Content of the dialog of ColorPicker: the area of the
 * saturation and the brightness, the eye dropper, the preview, the hue and
 * opacity sliders and the suggested colors. The component that uses it keeps
 * the value. It is not part of the public API.
 */

'use client';

import {
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react';
import { Check, Pipette } from 'lucide-react';
import {
  colorAfterKey,
  colorAtPointer,
  eyeDropperOf,
  formatColor,
  hsvToRgb,
  interpolate,
  parseColor,
  rgbToHsv,
  swatchAfterKey,
  type ColorSwatchView,
  type HsvaColor,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Props of ColorPanel. */
interface ColorPanelProps {
  /** Color that the area and the sliders show. */
  color: HsvaColor;
  /** Called with the color when the user moves the area or a slider. */
  onColorChange: (color: HsvaColor) => void;
  /** Suggested colors. */
  swatches: ColorSwatchView[];
  /** Called with the value of a suggested color when the user chooses it. */
  onSwatchChoose: (value: string) => void;
  /** Called when the user presses Enter. */
  onDone: () => void;
  /** Whether the color has an opacity, with its slider. */
  alpha: boolean;
  /** Whether a button picks a color from the screen, where it can. */
  eyeDropper: boolean;
}

/**
 * Moves the focus to the area of a color dialog.
 *
 * @param container Element that contains the panel.
 */
export function focusColorArea(container: Element): void {
  container
    .querySelector<HTMLElement>('[role="slider"]')
    ?.focus({ preventScroll: true });
}

/**
 * Controls of a color. In the area the pointer or the arrows change the
 * saturation and the brightness; the sliders are native range inputs, and the
 * suggested colors a listbox whose arrows choose the next or the previous
 * color.
 */
export function ColorPanel({
  color,
  onColorChange,
  swatches,
  onSwatchChoose,
  onDone,
  alpha,
  eyeDropper,
}: ColorPanelProps) {
  const texts = useOhmyuiI18n().messages.colorPicker;
  /** Whether the pointer drags in the area. */
  const [dragging, setDragging] = useState(false);

  const saturation = Math.round(color.s * 100);
  const brightness = Math.round(color.v * 100);
  const hue = Math.min(Math.round(color.h), 359);
  const opacity = Math.round(color.a * 100);
  const rgb = hsvToRgb(color);
  const opaque = formatColor(rgb, 'rgb', false);
  const swatchStop = Math.max(
    swatches.findIndex((swatch) => swatch.selected),
    0,
  );

  /** Moves the color of the area to the pointer. */
  function moveTo(event: PointerEvent<HTMLElement>): void {
    const box = event.currentTarget.getBoundingClientRect();
    const next = colorAtPointer(color, box, event.clientX, event.clientY);
    if (next) onColorChange(next);
  }

  /** Starts a drag in the area. */
  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    focusColorArea(event.currentTarget);
    moveTo(event);
  }

  /** Closes the dialog with Enter. */
  function handleEnter(event: KeyboardEvent<HTMLElement>): boolean {
    if (event.key !== 'Enter') return false;
    event.preventDefault();
    onDone();
    return true;
  }

  /** Keys of the area: the arrows change the saturation and brightness. */
  function handleAreaKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (handleEnter(event)) return;
    const next = colorAfterKey(color, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    onColorChange(next);
  }

  /** Keys of the suggested colors: the arrows choose the next or previous. */
  function handleSwatchKeyDown(
    event: KeyboardEvent<HTMLElement>,
    index: number,
  ): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      onSwatchChoose(swatches[index].value);
      if (event.key === 'Enter') onDone();
      return;
    }
    const next = swatchAfterKey(index, swatches.length, event.key);
    if (next === null) return;
    event.preventDefault();
    onSwatchChoose(swatches[next].value);
    const option = event.currentTarget.parentElement?.children[next];
    if (option instanceof HTMLElement) option.focus({ preventScroll: true });
  }

  /** Picks a color from the screen with the eye dropper of the browser. */
  async function pickFromScreen(): Promise<void> {
    try {
      const picked = await eyeDropperOf(window)?.open();
      const next = parseColor(picked?.sRGBHex);
      if (next) onColorChange(rgbToHsv({ ...next, a: color.a }, color.h));
    } catch {
      // The user closed the eye dropper without picking a color.
    }
  }

  return (
    <>
      <div
        className={classNames({
          'ohmyui-color-picker__area': true,
          'ohmyui-color-picker__area--dragging': dragging,
        })}
        style={
          {
            '--ohmyui-color-picker-hue': `hsl(${hue}, 100%, 50%)`,
          } as CSSProperties
        }
        onPointerDown={handlePointerDown}
        onPointerMove={(event) => {
          if (dragging) moveTo(event);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onLostPointerCapture={() => setDragging(false)}
      >
        <div
          className="ohmyui-color-picker__thumb"
          role="slider"
          tabIndex={0}
          aria-label={texts.area}
          aria-roledescription={texts.areaRole}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={saturation}
          aria-valuetext={interpolate(texts.areaValue, {
            saturation,
            brightness,
          })}
          style={{
            left: `${saturation}%`,
            top: `${100 - brightness}%`,
            backgroundColor: opaque,
          }}
          onKeyDown={handleAreaKeyDown}
        />
      </div>
      <div className="ohmyui-color-picker__controls">
        {eyeDropper && eyeDropperOf(window) !== null ? (
          <button
            className="ohmyui-color-picker__eye-dropper"
            type="button"
            aria-label={texts.eyeDropper}
            onClick={pickFromScreen}
          >
            <Pipette aria-hidden="true" />
          </button>
        ) : null}
        <span className="ohmyui-color-picker__preview" aria-hidden="true">
          <span
            className="ohmyui-color-picker__preview-fill"
            style={{ backgroundColor: formatColor(rgb, 'rgb', true) }}
          />
        </span>
        <span className="ohmyui-color-picker__sliders">
          <input
            className="ohmyui-color-picker__slider ohmyui-color-picker__slider--hue"
            type="range"
            min={0}
            max={359}
            step={1}
            value={hue}
            aria-label={texts.hue}
            aria-valuetext={interpolate(texts.hueValue, { hue })}
            onChange={(event) =>
              onColorChange({ ...color, h: Number(event.target.value) })
            }
            onKeyDown={handleEnter}
          />
          {alpha ? (
            <input
              className="ohmyui-color-picker__slider ohmyui-color-picker__slider--alpha"
              type="range"
              min={0}
              max={100}
              step={1}
              value={opacity}
              style={
                { '--ohmyui-color-picker-opaque': opaque } as CSSProperties
              }
              aria-label={texts.alpha}
              aria-valuetext={`${opacity}%`}
              onChange={(event) =>
                onColorChange({ ...color, a: Number(event.target.value) / 100 })
              }
              onKeyDown={handleEnter}
            />
          ) : null}
        </span>
      </div>
      {swatches.length > 0 ? (
        <div
          className="ohmyui-color-picker__swatches"
          role="listbox"
          aria-orientation="horizontal"
          aria-label={texts.swatches}
        >
          {swatches.map((swatch, index) => (
            <div
              key={index}
              className={classNames({
                'ohmyui-color-picker__option': true,
                'ohmyui-color-picker__option--selected': swatch.selected,
                'ohmyui-color-picker__option--dark': swatch.dark,
              })}
              role="option"
              aria-selected={swatch.selected}
              aria-label={swatch.label}
              tabIndex={index === swatchStop ? 0 : -1}
              onClick={() => onSwatchChoose(swatch.value)}
              onKeyDown={(event) => handleSwatchKeyDown(event, index)}
            >
              <span
                className="ohmyui-color-picker__option-fill"
                style={{ backgroundColor: swatch.css }}
              >
                <Check aria-hidden="true" />
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
