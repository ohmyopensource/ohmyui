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
 * @file typing-watch.ts
 * @description TypingWatch: says when the user starts writing a message and,
 * after a pause, that the user stopped.
 */

/** Tells the starts and the stops of a user who writes. */
export class TypingWatch {
  private readonly onChange: (typing: boolean) => void;
  private typing = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  /**
   * Creates the watch of a field.
   *
   * @param onChange Function called when the user starts and stops writing.
   */
  constructor(onChange: (typing: boolean) => void) {
    this.onChange = onChange;
  }

  /**
   * The user writes: the function is called at the start only.
   *
   * @param pause Milliseconds without writing after which the user stops.
   */
  write(pause: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.stop(), pause);
    if (this.typing) return;
    this.typing = true;
    this.onChange(true);
  }

  /** The user stopped writing: the message was sent, or the field is empty. */
  stop(): void {
    clearTimeout(this.timer);
    if (!this.typing) return;
    this.typing = false;
    this.onChange(false);
  }

  /** Forgets the pause, without calling the function: the field goes away. */
  dispose(): void {
    clearTimeout(this.timer);
    this.typing = false;
  }
}
