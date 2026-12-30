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
 * @file toast.ts
 * @description ToastService: the toasts of the application, shown in one of
 * six screen positions and closed when their time runs out, on the store of
 * the JavaScript core. provideOhmyuiToast sets the default duration, position
 * and number of toasts for each position.
 */

import {
  DestroyRef,
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  signal,
} from '@angular/core';
import {
  ToastStore,
  type OhmyuiToastConfig,
  type ToastOptions,
  type ToastPosition,
  type ToastVariant,
} from '@ohmyopensource/ohmyui-core-js';

export { TOAST_POSITIONS } from '@ohmyopensource/ohmyui-core-js';
export type {
  OhmyuiToastConfig,
  Toast,
  ToastAction,
  ToastOptions,
  ToastPosition,
  ToastVariant,
} from '@ohmyopensource/ohmyui-core-js';

const OHMYUI_TOAST_CONFIG = new InjectionToken<OhmyuiToastConfig>(
  'OHMYUI_TOAST_CONFIG',
);

/**
 * Sets the default duration, position and number of toasts for each position.
 * Add it to the providers of the application.
 *
 * @param config Defaults of every toast.
 */
export function provideOhmyuiToast(
  config: OhmyuiToastConfig,
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: OHMYUI_TOAST_CONFIG, useValue: config },
  ]);
}

/**
 * Toasts of the application. `ToastContainerComponent`, placed once in the
 * root template, shows them. A toast closes when its time runs out, with its
 * close button, Escape or a swipe, or with `dismiss()`. Its time stops while
 * the pointer is over it, while it has the focus and while it is dragged.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly store = new ToastStore(
    inject(OHMYUI_TOAST_CONFIG, { optional: true }) ?? {},
  );
  private readonly list = signal(this.store.toasts);

  /** Toasts on the page, from the oldest to the newest. */
  readonly toasts = this.list.asReadonly();

  constructor() {
    const unsubscribe = this.store.subscribe(() =>
      this.list.set(this.store.toasts),
    );
    inject(DestroyRef).onDestroy(() => {
      unsubscribe();
      this.store.clear();
    });
  }

  /**
   * Shows a toast. When its position already holds the maximum number of
   * toasts, the oldest one closes.
   *
   * @param message Text of the toast.
   * @param variant Meaning and color.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  show(
    message: string,
    variant?: ToastVariant,
    options?: ToastOptions,
  ): string {
    return this.store.show(message, variant, options);
  }

  /**
   * Shows a success toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  success(message: string, options?: ToastOptions): string {
    return this.store.success(message, options);
  }

  /**
   * Shows an error toast, which stays longer than the others by default.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  error(message: string, options?: ToastOptions): string {
    return this.store.error(message, options);
  }

  /**
   * Shows a warning toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  warning(message: string, options?: ToastOptions): string {
    return this.store.warning(message, options);
  }

  /**
   * Shows an info toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  info(message: string, options?: ToastOptions): string {
    return this.store.info(message, options);
  }

  /**
   * Shows a neutral toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  neutral(message: string, options?: ToastOptions): string {
    return this.store.neutral(message, options);
  }

  /**
   * Closes a toast: it plays its exit animation and leaves the page. With
   * reduced motion it leaves at once.
   *
   * @param id Identifier of the toast.
   */
  dismiss(id: string): void {
    this.store.dismiss(id);
  }

  /** Closes every toast. */
  dismissAll(): void {
    this.store.dismissAll();
  }

  /**
   * Closes every toast in one position.
   *
   * @param position Screen position.
   */
  dismissPosition(position: ToastPosition): void {
    this.store.dismissPosition(position);
  }

  /**
   * Stops the time of a toast.
   *
   * @param id Identifier of the toast.
   */
  pause(id: string): void {
    this.store.pause(id);
  }

  /**
   * Starts again the time of a stopped toast, from where it stopped.
   *
   * @param id Identifier of the toast.
   */
  resume(id: string): void {
    this.store.resume(id);
  }
}
