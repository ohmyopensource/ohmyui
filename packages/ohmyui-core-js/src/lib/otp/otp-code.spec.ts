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
 * @file otp-code.spec.ts
 * @description Unit tests of the code of a one-time code field: the accepted
 * characters, the boxes, Backspace, Delete and a pasted text.
 */

import { describe, expect, it } from 'vitest';
import {
  cleanOtp,
  deleteOtpBackward,
  deleteOtpForward,
  otpBoxes,
  pasteOtp,
} from './otp-code.js';

describe('cleanOtp', () => {
  it('should keep the accepted characters up to the length', () => {
    expect(cleanOtp('Your code: 123-456', 'numeric', 6)).toBe('123456');
    expect(cleanOtp('a-B9 z', 'alphanumeric', 6)).toBe('aB9z');
    expect(cleanOtp('1234567', 'numeric', 6)).toBe('123456');
  });
});

describe('otpBoxes', () => {
  it('should give one box for each character, with the groups', () => {
    const boxes = otpBoxes('12', 6, 3);
    expect(boxes.map((box) => box.char)).toEqual(['1', '2', '', '', '', '']);
    expect(boxes.map((box) => box.separator)).toEqual([
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(otpBoxes('', 4, 0).some((box) => box.separator)).toBe(false);
  });
});

describe('deleteOtpBackward', () => {
  it('should clear the box with the caret, or the one before it', () => {
    expect(deleteOtpBackward('1234', 4)).toEqual({ code: '123', caret: 3 });
    expect(deleteOtpBackward('1234', 1)).toEqual({ code: '134', caret: 0 });
    expect(deleteOtpBackward('12', 0)).toEqual({ code: '2', caret: 0 });
    expect(deleteOtpBackward('', 0)).toBeNull();
  });
});

describe('deleteOtpForward', () => {
  it('should clear the box with the caret', () => {
    expect(deleteOtpForward('1234', 1)).toEqual({ code: '134', caret: 1 });
    expect(deleteOtpForward('1234', 4)).toBeNull();
  });
});

describe('pasteOtp', () => {
  it('should replace the code, or fill it from the caret', () => {
    expect(pasteOtp('99', 1, '123456', 6)).toEqual({
      code: '123456',
      caret: 6,
    });
    expect(pasteOtp('12', 2, '78', 6)).toEqual({ code: '1278', caret: 4 });
    expect(pasteOtp('123456', 1, '99', 6)).toEqual({
      code: '199456',
      caret: 3,
    });
    expect(pasteOtp('12345', 4, '789', 6)).toEqual({
      code: '123478',
      caret: 6,
    });
  });
});
