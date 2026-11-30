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
 * @description ToastService: shows success, error, warning, info and neutral
 * toasts in one of six screen positions, closes them when their time runs
 * out, pauses that time while the user reads or handles a toast, and keeps
 * a toast on the page during its exit animation. provideOhmyuiToast sets the
 * default duration, position and number of toasts for each position.
 */

import {
  DestroyRef,
  DOCUMENT,
  EnvironmentProviders,
  Injectable,
  InjectionToken,
  inject,
  makeEnvironmentProviders,
  signal,
} from '@angular/core';

/** Meaning and color of a toast. */
export type ToastVariant = 'success' | 'error' | 'warning' | 'info' | 'neutral';

/** Corner or edge of the screen where a toast appears. */
export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'top-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'bottom-center';

/** The six screen positions, in the order of their stacks in the page. */
export const TOAST_POSITIONS: readonly ToastPosition[] = [
  'top-right',
  'top-left',
  'top-center',
  'bottom-right',
  'bottom-left',
  'bottom-center',
];

/** Button inside a toast. A click runs `onClick` and closes the toast. */
export interface ToastAction {
  /** Text of the button. */
  label: string;
  /** Runs on click, before the toast closes. */
  onClick: () => void;
}

/** A toast on the page, as ToastService holds it. */
export interface Toast {
  /** Identifier returned by `show()`. */
  readonly id: string;
  /** Meaning and color. */
  readonly variant: ToastVariant;
  /** Bold text above the message. */
  readonly title?: string;
  /** Text of the toast. */
  readonly message: string;
  /** Milliseconds before the toast closes; 0 keeps it until it is closed. */
  readonly duration: number;
  /** Screen position. */
  readonly position: ToastPosition;
  /** Whether the user can close it with the close button, Escape or a swipe. */
  readonly dismissible: boolean;
  /** Optional button. */
  readonly action?: ToastAction;
  /** Whether its time is stopped. */
  readonly paused: boolean;
  /** Whether it plays its exit animation before leaving the page. */
  readonly leaving: boolean;
}

/** Options of a single toast. Unset options take the configured defaults. */
export interface ToastOptions {
  /** Bold text above the message. */
  title?: string;
  /** Milliseconds before the toast closes; 0 keeps it until it is closed. */
  duration?: number;
  /** Screen position. */
  position?: ToastPosition;
  /** Whether the user can close the toast. True by default. */
  dismissible?: boolean;
  /** Optional button. */
  action?: ToastAction;
}

/** Defaults of every toast. */
export interface OhmyuiToastConfig {
  /** Milliseconds before a toast closes. 4000 when not set. */
  duration?: number;
  /** Milliseconds before an error toast closes. 6000 when not set. */
  errorDuration?: number;
  /** Screen position. `top-right` when not set. */
  position?: ToastPosition;
  /**
   * Toasts that fit in one position. A new toast closes the oldest one beyond
   * this number. 5 when not set.
   */
  maxPerPosition?: number;
}

const OHMYUI_TOAST_CONFIG = new InjectionToken<OhmyuiToastConfig>(
  'OHMYUI_TOAST_CONFIG',
);

const DEFAULT_CONFIG: Required<OhmyuiToastConfig> = {
  duration: 4000,
  errorDuration: 6000,
  position: 'top-right',
  maxPerPosition: 5,
};

/** Time between the start of the exit animation and the removal. */
const TOAST_EXIT_MS = 350;

/** Time left to a toast and the timeout that closes it. */
interface ToastTimer {
  remaining: number;
  startedAt: number;
  handle?: ReturnType<typeof setTimeout>;
}

let nextToastId = 0;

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
  private readonly document = inject(DOCUMENT);
  private readonly config: Required<OhmyuiToastConfig> = {
    ...DEFAULT_CONFIG,
    ...inject(OHMYUI_TOAST_CONFIG, { optional: true }),
  };
  private readonly list = signal<readonly Toast[]>([]);
  private readonly timers = new Map<string, ToastTimer>();
  private readonly removals = new Map<string, ReturnType<typeof setTimeout>>();

  /** Toasts on the page, from the oldest to the newest. */
  readonly toasts = this.list.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimers());
  }

  /** Whether the user asks the system to reduce motion. */
  private get reducesMotion(): boolean {
    const query = '(prefers-reduced-motion: reduce)';
    return this.document.defaultView?.matchMedia?.(query).matches ?? false;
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
    variant: ToastVariant = 'neutral',
    options: ToastOptions = {},
  ): string {
    const id = `ohmyui-toast-${++nextToastId}`;
    const defaultDuration =
      variant === 'error' ? this.config.errorDuration : this.config.duration;
    const toast: Toast = {
      id,
      variant,
      title: options.title,
      message,
      duration: Math.max(0, options.duration ?? defaultDuration),
      position: options.position ?? this.config.position,
      dismissible: options.dismissible ?? true,
      action: options.action,
      paused: false,
      leaving: false,
    };
    const present = this.list().filter(
      (item) => item.position === toast.position && !item.leaving,
    );
    const excess = present.length - Math.max(1, this.config.maxPerPosition) + 1;
    present
      .slice(0, Math.max(0, excess))
      .forEach((item) => this.dismiss(item.id));
    this.list.update((items) => [...items, toast]);
    if (toast.duration > 0) this.startTimer(id, toast.duration);
    return id;
  }

  /**
   * Shows a success toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  success(message: string, options?: ToastOptions): string {
    return this.show(message, 'success', options);
  }

  /**
   * Shows an error toast, which stays longer than the others by default.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  error(message: string, options?: ToastOptions): string {
    return this.show(message, 'error', options);
  }

  /**
   * Shows a warning toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  warning(message: string, options?: ToastOptions): string {
    return this.show(message, 'warning', options);
  }

  /**
   * Shows an info toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  info(message: string, options?: ToastOptions): string {
    return this.show(message, 'info', options);
  }

  /**
   * Shows a neutral toast.
   *
   * @param message Text of the toast.
   * @param options Title, duration, position, close and action options.
   * @returns The identifier of the toast.
   */
  neutral(message: string, options?: ToastOptions): string {
    return this.show(message, 'neutral', options);
  }

  /**
   * Closes a toast: it plays its exit animation and leaves the page. With
   * reduced motion it leaves at once.
   *
   * @param id Identifier of the toast.
   */
  dismiss(id: string): void {
    const toast = this.find(id);
    if (!toast || toast.leaving) return;
    this.stopTimer(id);
    this.timers.delete(id);
    if (this.reducesMotion) {
      this.remove(id);
      return;
    }
    this.patch(id, { leaving: true });
    this.removals.set(
      id,
      setTimeout(() => this.remove(id), TOAST_EXIT_MS),
    );
  }

  /** Closes every toast. */
  dismissAll(): void {
    this.list().forEach((toast) => this.dismiss(toast.id));
  }

  /**
   * Closes every toast in one position.
   *
   * @param position Screen position.
   */
  dismissPosition(position: ToastPosition): void {
    this.list()
      .filter((toast) => toast.position === position)
      .forEach((toast) => this.dismiss(toast.id));
  }

  /**
   * Stops the time of a toast.
   *
   * @param id Identifier of the toast.
   */
  pause(id: string): void {
    const toast = this.find(id);
    if (!toast || toast.leaving || toast.paused) return;
    const timer = this.timers.get(id);
    if (timer?.handle !== undefined) {
      this.stopTimer(id);
      timer.remaining = Math.max(
        0,
        timer.remaining - (Date.now() - timer.startedAt),
      );
    }
    this.patch(id, { paused: true });
  }

  /**
   * Starts again the time of a stopped toast, from where it stopped.
   *
   * @param id Identifier of the toast.
   */
  resume(id: string): void {
    const toast = this.find(id);
    if (!toast || toast.leaving || !toast.paused) return;
    this.patch(id, { paused: false });
    const timer = this.timers.get(id);
    if (timer) this.startTimer(id, timer.remaining);
  }

  private find(id: string): Toast | undefined {
    return this.list().find((toast) => toast.id === id);
  }

  private patch(id: string, changes: Partial<Toast>): void {
    this.list.update((items) =>
      items.map((toast) =>
        toast.id === id ? { ...toast, ...changes } : toast,
      ),
    );
  }

  private remove(id: string): void {
    this.removals.delete(id);
    this.list.update((items) => items.filter((toast) => toast.id !== id));
  }

  private startTimer(id: string, ms: number): void {
    this.timers.set(id, {
      remaining: ms,
      startedAt: Date.now(),
      handle: setTimeout(() => this.dismiss(id), ms),
    });
  }

  private stopTimer(id: string): void {
    const timer = this.timers.get(id);
    if (timer?.handle === undefined) return;
    clearTimeout(timer.handle);
    timer.handle = undefined;
  }

  private clearTimers(): void {
    this.timers.forEach((timer) => clearTimeout(timer.handle));
    this.removals.forEach((handle) => clearTimeout(handle));
    this.timers.clear();
    this.removals.clear();
  }
}
