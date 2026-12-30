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
 * @file otp-code.ts
 * @description Code of a one-time code field: the characters that it accepts,
 * its boxes, and what Backspace, Delete and a pasted text do to the code and
 * to the caret.
 */

/** Characters that the code accepts: digits only, or letters and digits. */
export type OtpMode = 'numeric' | 'alphanumeric';

/** A box of the code and its state. */
export interface OtpBox {
  /** Position of the box, from 0. */
  index: number;
  /** Character of the box, or an empty text. */
  char: string;
  /** Whether a dash follows the box, at the end of a group. */
  separator: boolean;
}

/** A code and the position of the caret in it, from 0 to its length. */
export interface OtpEdit {
  code: string;
  caret: number;
}

/** Characters that are not part of a code, for each mode. */
const REJECTED: Record<OtpMode, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9A-Za-z]/g,
};

/**
 * Characters of a text that the code accepts, up to its length.
 *
 * @param text Typed or pasted text.
 * @param mode Characters that the code accepts.
 * @param length Number of characters of the code.
 */
export function cleanOtp(text: string, mode: OtpMode, length: number): string {
  return text.replace(REJECTED[mode] ?? REJECTED.numeric, '').slice(0, length);
}

/**
 * Boxes of a code, with their characters and the dashes between the groups.
 *
 * @param code The code typed so far.
 * @param length Number of boxes.
 * @param groupSize Number of boxes in a group; 0 for no groups.
 */
export function otpBoxes(
  code: string,
  length: number,
  groupSize: number,
): OtpBox[] {
  return Array.from({ length }, (_, index) => ({
    index,
    char: code.charAt(index),
    separator:
      groupSize > 0 && (index + 1) % groupSize === 0 && index < length - 1,
  }));
}

/**
 * Code after Backspace: it clears the box with the caret, or the one before
 * an empty box, and goes back. Null when there is nothing to clear.
 *
 * @param code The code.
 * @param caret Position of the caret.
 */
export function deleteOtpBackward(code: string, caret: number): OtpEdit | null {
  const index = caret < code.length ? caret : caret - 1;
  if (index < 0) return null;
  return {
    code: code.slice(0, index) + code.slice(index + 1),
    caret: caret < code.length ? Math.max(0, caret - 1) : index,
  };
}

/**
 * Code after Delete: it clears the box with the caret. Null when the box is
 * empty.
 *
 * @param code The code.
 * @param caret Position of the caret.
 */
export function deleteOtpForward(code: string, caret: number): OtpEdit | null {
  if (caret >= code.length) return null;
  return { code: code.slice(0, caret) + code.slice(caret + 1), caret };
}

/**
 * Code after a paste: a whole code replaces the boxes, a part fills them from
 * the box with the caret.
 *
 * @param code The code.
 * @param caret Position of the caret.
 * @param pasted Pasted text, with the accepted characters only.
 * @param length Number of characters of the code.
 */
export function pasteOtp(
  code: string,
  caret: number,
  pasted: string,
  length: number,
): OtpEdit {
  const start = pasted.length >= length ? 0 : caret;
  const end = start + pasted.length;
  const next = (code.slice(0, start) + pasted + code.slice(end)).slice(
    0,
    length,
  );
  return { code: next, caret: Math.min(end, next.length) };
}
