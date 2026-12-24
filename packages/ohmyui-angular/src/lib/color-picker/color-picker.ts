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
 * @file color-picker.ts
 * @description ColorPickerComponent (`ohmyui-color-picker`): a text field for
 * a color, with a swatch of it, and a button that opens a dialog below the
 * field with an area of saturation and brightness, a hue slider, an opacity
 * slider, a button that picks a color from the screen and suggested colors.
 * The color can also be typed in hex, `rgb()` or `hsl()` form. It has a
 * label, messages and a clear button, in seven colors, three appearances
 * and five sizes, and it works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCheck,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucidePalette,
  LucidePipette,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  formatColor,
  hsvToRgb,
  luminance,
  parseColor,
  placeOverlay,
  rgbToHsv,
  type ColorFormat,
  type HsvaColor,
  type RgbaColor,
} from '@ohmyopensource/ohmyui-core-js';

/** Form of the written color: `#3b82f6`, `rgb(59, 130, 246)` or `hsl(…)`. */
export type ColorPickerFormat = ColorFormat;

/** Value of a color picker: a CSS color in the chosen form, or null. */
export type ColorPickerValue = string | null;

/** A suggested color: a CSS color, or a color with a name. */
export type ColorPickerSwatch = string | { color: string; label: string };

/** Color of the focused field and of the focus rings. */
export type ColorPickerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type ColorPickerAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a color picker. */
export type ColorPickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a color picker, set by its messages. */
export type ColorPickerStatus = 'default' | 'success' | 'error';

/** A suggested color ready to show. */
interface SwatchView {
  /** The color written in the chosen form. */
  value: string;
  /** CSS color of the swatch. */
  css: string;
  /** Name of the swatch. */
  label: string;
  /** Whether the swatch is the chosen color. */
  selected: boolean;
  /** Whether a light check shows better than a dark one on the swatch. */
  dark: boolean;
}

/** The eye dropper of the browser, where there is one. */
interface EyeDropperApi {
  open(): Promise<{ sRGBHex: string }>;
}

/** Space in pixels between the field and the dialog. */
const OFFSET = 4;

/** Minimum distance in pixels between the dialog and the viewport edges. */
const MARGIN = 8;

/** Percent that an arrow moves; with Shift or Page Up and Down, ten times. */
const STEP = 1;

/** Color of the dialog when no color is chosen. */
const EMPTY: HsvaColor = { h: 0, s: 0, v: 0, a: 1 };

/** Example of each form, for the empty field. */
const EXAMPLES: Record<ColorPickerFormat, string> = {
  hex: '#rrggbb',
  rgb: 'rgb(r, g, b)',
  hsl: 'hsl(h, s%, l%)',
};

let nextColorPickerId = 0;

/**
 * Text field for a color with a swatch of it and a button that opens a
 * dialog with the color area, where the pointer or the arrows change the
 * saturation and the brightness, the hue slider, the opacity slider with
 * `alpha`, a button that picks a color from the screen where the browser
 * has an eye dropper, and the suggested `swatches`. Every change sets the
 * value at once; Enter closes the dialog and Escape closes it and gives back
 * the color it had when it opened. The color can also be typed in hex,
 * `rgb()` or `hsl()` form; Enter or leaving the field reads it, and the
 * value is written in `format`. It works with Angular forms (`ngModel`,
 * `formControl`) and with `[(value)]`; an empty color picker is `null`. It
 * fills the width of its container.
 */
@Component({
  selector: 'ohmyui-color-picker',
  standalone: true,
  imports: [LucideDynamicIcon, FieldValueDirective],
  templateUrl: './color-picker.html',
  styleUrl: './color-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorPickerComponent),
      multi: true,
    },
  ],
  host: {
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class ColorPickerComponent
  implements ControlValueAccessor, OnChanges, OnDestroy
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);

  /** Icon of the button that opens the dialog. */
  readonly paletteIcon: LucideIconData = LucidePalette.icon;
  /** Icon of the eye dropper. */
  readonly pipetteIcon: LucideIconData = LucidePipette.icon;
  /** Icon of the chosen swatch. */
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /** Chosen color as a CSS color, or null. */
  @Input()
  set value(value: ColorPickerValue | undefined) {
    this.current.set(value ?? null);
  }
  get value(): ColorPickerValue {
    return this.current();
  }

  /** Form of the written color and of the value. */
  @Input() format: ColorPickerFormat = 'hex';
  /** Whether the color has an opacity, with its slider. */
  @Input() alpha = false;
  /** Suggested colors, shown below the sliders. */
  @Input() swatches: readonly ColorPickerSwatch[] = [];
  /** Whether a button picks a color from the screen, where it can. */
  @Input() eyeDropper = true;
  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field; an example of the form by default. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the focus rings. */
  @Input() variant: ColorPickerVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: ColorPickerAppearance = 'outline';
  /** Size of the field and of the dialog. */
  @Input() size: ColorPickerSize = 'md';
  /** Whether a button clears the value and the text. */
  @Input() clearable = false;
  /** Whether the color picker is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the field, for the label and the messages. */
  @Input() inputId = `ohmyui-color-picker-${++nextColorPickerId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<ColorPickerValue>();
  /** Emits when the clear button clears the value. */
  @Output() cleared = new EventEmitter<void>();
  /** Emits when the dialog opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emits when the dialog closes. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('input', { static: true })
  private input?: ElementRef<HTMLInputElement>;
  @ViewChild('field', { static: true })
  private field?: ElementRef<HTMLElement>;
  @ViewChild('panel', { static: true })
  private panel?: ElementRef<HTMLElement>;
  @ViewChild('toggleButton', { static: true })
  private toggleButton?: ElementRef<HTMLButtonElement>;
  @ViewChild('area', { static: true })
  private area?: ElementRef<HTMLElement>;
  @ViewChild('thumb', { static: true })
  private thumb?: ElementRef<HTMLElement>;

  /** Whether the dialog is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Whether the user typed since the field showed the chosen color. */
  readonly typed = signal(false);
  /** Typed text, while `typed` is true. */
  readonly draft = signal('');
  /** Color that the area and the sliders show. */
  readonly hsva = signal<HsvaColor>(EMPTY);
  /** Whether the pointer drags in the area. */
  readonly dragging = signal(false);

  private readonly current = signal<ColorPickerValue>(null);
  private readonly settings = signal({
    format: 'hex' as ColorPickerFormat,
    alpha: false,
  });
  private readonly swatchList = signal<readonly ColorPickerSwatch[]>([]);
  private openedWith: ColorPickerValue = null;
  private emitted: ColorPickerValue | undefined;
  private opener: HTMLElement | null = null;
  private frame = 0;
  private listening = false;

  private readonly onViewportChange = (): void => {
    const view = this.document.defaultView;
    if (!view || this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.reposition();
    });
  };

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: ColorPickerValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** The chosen color, or null. */
  readonly color = computed<RgbaColor | null>(() => {
    const color = parseColor(this.current());
    if (!color) return null;
    return this.settings().alpha ? color : { ...color, a: 1 };
  });

  /** The value written in the chosen form, or an empty text. */
  readonly formatted = computed(() => {
    const color = this.color();
    const { format, alpha } = this.settings();
    return color ? formatColor(color, format, alpha, this.hsva().h) : '';
  });

  /** Text of the field: the typed text, or the chosen color. */
  readonly text = computed(() =>
    this.typed() ? this.draft() : this.formatted(),
  );

  /** CSS color of the swatch in the field, or null. */
  readonly swatchColor = computed(() => {
    const color = this.color();
    return color ? formatColor(color, 'rgb', true) : null;
  });

  /** CSS color of the dialog: the color of the area and the sliders. */
  readonly dialogColor = computed(() =>
    formatColor(hsvToRgb(this.hsva()), 'rgb', true),
  );

  /** Pure color of the hue, for the background of the area. */
  readonly hueColor = computed(
    () => `hsl(${Math.round(this.hsva().h)}, 100%, 50%)`,
  );

  /** Opaque color of the dialog, for the end of the opacity slider. */
  readonly opaqueColor = computed(() =>
    formatColor({ ...hsvToRgb(this.hsva()), a: 1 }, 'rgb', false),
  );

  /** Suggested colors ready to show. */
  readonly swatchViews = computed<SwatchView[]>(() => {
    const { format, alpha } = this.settings();
    const chosen = this.color();
    const key = chosen ? formatColor(chosen, 'hex', alpha) : null;
    const views: SwatchView[] = [];
    for (const swatch of this.swatchList()) {
      const text = typeof swatch === 'string' ? swatch : swatch.color;
      const parsed = parseColor(text);
      if (!parsed) continue;
      const color = alpha ? parsed : { ...parsed, a: 1 };
      const value = formatColor(color, format, alpha);
      views.push({
        value,
        css: formatColor(color, 'rgb', true),
        label: typeof swatch === 'string' ? value : swatch.label,
        selected: key === formatColor(color, 'hex', alpha),
        dark: color.a > 0.5 && luminance(color) < 0.4,
      });
    }
    return views;
  });

  /** Index of the suggested color in the Tab sequence. */
  readonly swatchTabStop = computed(() =>
    Math.max(
      this.swatchViews().findIndex((swatch) => swatch.selected),
      0,
    ),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['colorPicker'] {
    return this.i18n.messages().colorPicker;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): ColorPickerStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a color is chosen. */
  get hasValue(): boolean {
    return this.formatted() !== '';
  }

  /**
   * Label of the button that opens the dialog, with the chosen color, so that
   * screen readers hear it when the focus comes back to the button.
   */
  get toggleLabel(): string {
    const color = this.formatted();
    return color
      ? interpolate(this.texts.change, { color })
      : this.texts.choose;
  }

  /** Text of the empty field. */
  get placeholderText(): string {
    return this.placeholder || EXAMPLES[this.format] || EXAMPLES.hex;
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.texts.choose;
  }

  /** Whether the clear button is shown. */
  get showClear(): boolean {
    return (
      this.clearable && !this.disabled && (this.hasValue || this.text() !== '')
    );
  }

  /** Whether the icon of the validation state is shown. */
  get showStatusIcon(): boolean {
    return this.status !== 'default' && !this.showClear;
  }

  /** Whether the browser has an eye dropper and the button is wanted. */
  get showEyeDropper(): boolean {
    return this.eyeDropper && this.eyeDropperApi() !== null;
  }

  /** Saturation of the dialog color in percent. */
  get saturation(): number {
    return Math.round(this.hsva().s * 100);
  }

  /** Brightness of the dialog color in percent. */
  get brightness(): number {
    return Math.round(this.hsva().v * 100);
  }

  /** Hue of the dialog color in whole degrees. */
  get hue(): number {
    return Math.round(this.hsva().h);
  }

  /** Opacity of the dialog color in percent. */
  get opacity(): number {
    return Math.round(this.hsva().a * 100);
  }

  /** Words of the hue, for screen readers. */
  get hueText(): string {
    return interpolate(this.texts.hueValue, { hue: this.hue });
  }

  /** Words of the position in the area, for screen readers. */
  get areaText(): string {
    return interpolate(this.texts.areaValue, {
      saturation: this.saturation,
      brightness: this.brightness,
    });
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.inputId}-label`;
  }

  /** Id of the dialog. */
  get panelId(): string {
    return `${this.inputId}-dialog`;
  }

  /** Id of the accepted forms, for screen readers. */
  get formatId(): string {
    return `${this.inputId}-format`;
  }

  /** Id of the message below the field. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Ids of the accepted forms and of the message below the field. */
  get describedById(): string {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.formatId} ${this.hintId}`
      : this.formatId;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-color-picker--${this.size}`]: true,
      [`ohmyui-color-picker--${this.variant}`]: true,
      [`ohmyui-color-picker--${this.appearance}`]: true,
      'ohmyui-color-picker--open': this.isOpen(),
      'ohmyui-color-picker--focused': this.isFocused() || this.isOpen(),
      'ohmyui-color-picker--invalid': this.status === 'error',
      'ohmyui-color-picker--valid': this.status === 'success',
      'ohmyui-color-picker--disabled': this.disabled,
      'ohmyui-color-picker--two-icons': this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['format'] || changes['alpha']) {
      this.settings.set({ format: this.format, alpha: this.alpha });
    }
    if (changes['swatches']) this.swatchList.set(this.swatches ?? []);
    if (changes['value'] || changes['format'] || changes['alpha']) {
      this.typed.set(false);
      // A value that the dialog has just emitted keeps the exact position.
      const echo = !changes['format'] && !changes['alpha'];
      if (!echo || this.current() !== this.emitted) this.syncDialog();
      this.writeText();
    }
    if (changes['disabled'] && this.disabled) this.close();
  }

  ngOnDestroy(): void {
    this.listen(false);
  }

  /**
   * Opens the dialog below the field and moves the focus to the color area.
   * A typed color is read first.
   */
  open(): void {
    const panel = this.panel?.nativeElement;
    if (this.isOpen() || this.disabled || !panel) return;
    this.commitText();
    const active = this.document.activeElement;
    this.opener =
      active instanceof HTMLElement && this.host.nativeElement.contains(active)
        ? active
        : (this.toggleButton?.nativeElement ?? null);
    this.openedWith = this.current();
    this.syncDialog();
    this.isOpen.set(true);
    this.cdr.detectChanges();
    panel.showPopover?.();
    this.listen(true);
    this.reposition();
    this.thumb?.nativeElement.focus({ preventScroll: true });
    this.opened.emit();
  }

  /**
   * Closes the dialog.
   *
   * @param restoreFocus Whether the focus goes back to the element that
   * opened the dialog: the button or the field.
   */
  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.dragging.set(false);
    this.listen(false);
    if (restoreFocus) {
      (this.opener ?? this.toggleButton?.nativeElement)?.focus({
        preventScroll: true,
      });
    }
    this.opener = null;
    this.panel?.nativeElement.hidePopover?.();
    this.cdr.markForCheck();
    this.closed.emit();
  }

  /**
   * Closes the dialog and gives back the color it had when it opened.
   *
   * @param restoreFocus Whether the focus goes back to the element that
   * opened the dialog.
   */
  cancel(restoreFocus = true): void {
    if (!this.isOpen()) return;
    this.typed.set(false);
    this.setValue(this.openedWith);
    this.syncDialog();
    this.writeText();
    this.close(restoreFocus);
  }

  /** Opens the dialog when it is closed and closes it when it is open. */
  toggle(): void {
    if (this.isOpen()) this.close(true);
    else this.open();
  }

  /** Moves the focus to the field. */
  focus(): void {
    this.input?.nativeElement.focus({ preventScroll: true });
  }

  /** Clears the value and the text, emits `cleared` and focuses the field. */
  clear(): void {
    this.close();
    this.typed.set(false);
    this.setValue(null);
    this.syncDialog();
    this.writeText();
    this.cleared.emit();
    this.onTouched();
    this.focus();
  }

  /** Moves the dialog below the field, or above it when there is more room. */
  reposition(): void {
    const panel = this.panel?.nativeElement;
    const anchor = this.field?.nativeElement;
    const view = this.document.defaultView;
    if (!panel || !anchor || !view || !this.isOpen()) return;
    const placement = placeOverlay(
      anchor.getBoundingClientRect(),
      // The layout size, as for every overlay: an animation can transform it.
      { width: panel.offsetWidth, height: panel.offsetHeight },
      {
        width: this.document.documentElement.clientWidth || view.innerWidth,
        height: view.innerHeight,
      },
      'bottom',
      'start',
      OFFSET,
      MARGIN,
      view.getComputedStyle(panel).direction === 'rtl',
    );
    panel.style.top = `${placement.top}px`;
    panel.style.left = `${placement.left}px`;
    panel.dataset['side'] = placement.side;
  }

  /** Starts a drag in the area and moves the color to the pointer. */
  onAreaPointerDown(event: PointerEvent): void {
    if (this.disabled || event.button !== 0) return;
    event.preventDefault();
    this.area?.nativeElement.setPointerCapture?.(event.pointerId);
    this.dragging.set(true);
    this.thumb?.nativeElement.focus({ preventScroll: true });
    this.moveTo(event);
  }

  /** Moves the color to the pointer while it drags. */
  onAreaPointerMove(event: PointerEvent): void {
    if (this.dragging()) this.moveTo(event);
  }

  /** Ends a drag in the area. */
  onAreaPointerUp(): void {
    this.dragging.set(false);
  }

  /** Keys of the area: the arrows change the saturation and brightness. */
  onAreaKeydown(event: KeyboardEvent): void {
    const step = event.shiftKey ? STEP * 10 : STEP;
    let { s, v } = this.hsva();
    switch (event.key) {
      case 'ArrowLeft':
        s -= step / 100;
        break;
      case 'ArrowRight':
        s += step / 100;
        break;
      case 'ArrowDown':
        v -= step / 100;
        break;
      case 'ArrowUp':
        v += step / 100;
        break;
      case 'PageDown':
        v -= (STEP * 10) / 100;
        break;
      case 'PageUp':
        v += (STEP * 10) / 100;
        break;
      case 'Home':
        s = 0;
        break;
      case 'End':
        s = 1;
        break;
      case 'Enter':
        event.preventDefault();
        this.close(true);
        return;
      default:
        return;
    }
    event.preventDefault();
    this.update({ ...this.hsva(), s: clamp(s), v: clamp(v) });
  }

  /** Takes the hue of the slider. */
  onHueInput(event: Event): void {
    const hue = Number((event.target as HTMLInputElement).value);
    this.update({ ...this.hsva(), h: Math.min(Math.max(hue, 0), 359) });
  }

  /** Takes the opacity of the slider. */
  onAlphaInput(event: Event): void {
    const opacity = Number((event.target as HTMLInputElement).value);
    this.update({ ...this.hsva(), a: clamp(opacity / 100) });
  }

  /** Closes the dialog with Enter on a slider. */
  onSliderKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    this.close(true);
  }

  /** Picks a color from the screen with the eye dropper of the browser. */
  async pickFromScreen(): Promise<void> {
    const api = this.eyeDropperApi();
    if (!api) return;
    try {
      const { sRGBHex } = await api.open();
      const color = parseColor(sRGBHex);
      if (!color) return;
      const hsva = rgbToHsv({ ...color, a: this.hsva().a }, this.hsva().h);
      this.update(hsva);
      this.cdr.markForCheck();
    } catch {
      // The user closed the eye dropper without picking a color.
    }
  }

  /** Chooses a suggested color. */
  chooseSwatch(index: number): void {
    const swatch = this.swatchViews()[index];
    if (!swatch || this.disabled) return;
    this.typed.set(false);
    this.setValue(swatch.value);
    this.syncDialog();
    this.writeText();
  }

  /** Keys of the suggested colors: the arrows choose the next or previous. */
  onSwatchKeydown(event: KeyboardEvent, index: number): void {
    const count = this.swatchViews().length;
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = Math.min(index + 1, count - 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = Math.max(index - 1, 0);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = count - 1;
        break;
      case ' ':
        event.preventDefault();
        this.chooseSwatch(index);
        return;
      case 'Enter':
        event.preventDefault();
        this.chooseSwatch(index);
        this.close(true);
        return;
      default:
        return;
    }
    event.preventDefault();
    this.chooseSwatch(next);
    this.cdr.detectChanges();
    this.panel?.nativeElement
      .querySelectorAll<HTMLElement>('[role="option"]')
      [next]?.focus({ preventScroll: true });
  }

  /** Keeps the typed text. */
  onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.typed.set(true);
  }

  /** Keys of the field: read the typed color, open the dialog, undo. */
  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Enter':
        if (!this.typed()) return;
        event.preventDefault();
        this.commitText();
        return;
      case 'ArrowDown':
        if (!event.altKey) return;
        event.preventDefault();
        this.open();
        return;
      case 'Escape':
        if (this.isOpen()) {
          this.cancel(false);
        } else if (this.typed()) {
          this.typed.set(false);
          this.writeText();
        } else {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Closes the dialog with Escape and gives back the color it had. */
  onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.cancel();
  }

  /** Marks the field as focused. */
  onFocus(): void {
    this.isFocused.set(true);
  }

  /**
   * Marks the field as not focused and reads the typed color when the focus
   * moves to another element, such as the buttons of the field.
   */
  onBlur(event: FocusEvent): void {
    this.isFocused.set(false);
    // The focus goes nowhere when the window loses it: keep the text.
    if (event.relatedTarget) this.commitText();
  }

  /** Reads the typed color and closes the dialog when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.commitText();
    this.close();
  }

  /** Reads the typed color and closes the dialog on a press outside. */
  onDocumentPointerDown(event: Event): void {
    if (!this.isOpen() && !this.typed()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.commitText();
    this.close();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: ColorPickerValue): void {
    this.current.set(value ?? null);
    this.typed.set(false);
    this.syncDialog();
    this.writeText();
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: ColorPickerValue) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.close();
    this.cdr.markForCheck();
  }

  /** Sets the color of the dialog and the value written from it. */
  private update(hsva: HsvaColor): void {
    this.hsva.set(hsva);
    const { format, alpha } = this.settings();
    this.typed.set(false);
    this.setValue(formatColor(hsvToRgb(hsva), format, alpha, hsva.h));
    this.writeText();
  }

  /** Moves the color of the area to a pointer. */
  private moveTo(event: PointerEvent): void {
    const area = this.area?.nativeElement;
    if (!area) return;
    const box = area.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const s = clamp((event.clientX - box.left) / box.width);
    const v = clamp(1 - (event.clientY - box.top) / box.height);
    this.update({ ...this.hsva(), s, v });
  }

  /** Shows the chosen color in the dialog, keeping the hue of gray colors. */
  private syncDialog(): void {
    const color = this.color();
    if (!color) {
      this.hsva.set({ ...EMPTY, h: this.hsva().h });
      return;
    }
    const shown = hsvToRgb(this.hsva());
    const same =
      shown.r === color.r &&
      shown.g === color.g &&
      shown.b === color.b &&
      Math.abs(this.hsva().a - color.a) < 0.005;
    // Keep the exact position of the area when it gives the same color.
    if (!same) this.hsva.set(rgbToHsv(color, this.hsva().h));
  }

  /**
   * Turns the typed text into the value: an empty text clears it, a color
   * becomes the value in the chosen form, and any other text gives way to
   * the chosen color.
   */
  private commitText(): void {
    if (!this.typed()) return;
    this.typed.set(false);
    const text = this.draft().trim();
    if (!text) this.setValue(null);
    else {
      const color = parseColor(text);
      if (color) {
        const { format, alpha } = this.settings();
        const shown = alpha ? color : { ...color, a: 1 };
        this.setValue(formatColor(shown, format, alpha, this.hsva().h));
      }
    }
    this.syncDialog();
    this.writeText();
  }

  /** The eye dropper of the browser, or null. */
  private eyeDropperApi(): EyeDropperApi | null {
    const view = this.document.defaultView as
      (Window & { EyeDropper?: new () => EyeDropperApi }) | null;
    return view?.EyeDropper ? new view.EyeDropper() : null;
  }

  /** Sets the value and emits it when it changes. */
  private setValue(value: ColorPickerValue): void {
    if (value === this.current()) return;
    this.current.set(value);
    this.emitted = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /**
   * Writes the text in the field at once, so that a key pressed before the
   * next render edits the new text.
   */
  private writeText(): void {
    const field = this.input?.nativeElement;
    const text = this.text();
    if (field && field.value !== text) field.value = text;
  }

  /** Adds or removes the listeners that follow the field while open. */
  private listen(on: boolean): void {
    const view = this.document.defaultView;
    if (!view || on === this.listening) return;
    this.listening = on;
    if (on) {
      view.addEventListener('scroll', this.onViewportChange, true);
      view.addEventListener('resize', this.onViewportChange);
      return;
    }
    view.removeEventListener('scroll', this.onViewportChange, true);
    view.removeEventListener('resize', this.onViewportChange);
    if (this.frame) {
      view.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
}

/** A number between 0 and 1. */
function clamp(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}
