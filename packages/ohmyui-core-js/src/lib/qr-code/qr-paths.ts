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
 * @file qr-paths.ts
 * @description SVG paths of a QR code drawn by the QRCode components: the data
 * modules as squares, rounded shapes or dots, the three finder patterns
 * ("eyes") as squares, rounded squares or circles, and the area cleared
 * for a logo, in module units with the quiet zone around the code.
 */

import { qrAlignmentPositions } from './qr-encode.js';
import type { QrMatrix } from './qr-encode.js';

/** Shape of the data modules. */
export type QrModuleShape = 'square' | 'rounded' | 'dots';

/** Shape of the three finder patterns. */
export type QrEyeShape = 'square' | 'rounded' | 'circle';

/** Light modules around the code, as the standard asks. */
export const QR_QUIET_ZONE = 4;

/** Paths of a QR code and the area of its logo. */
export interface QrPaths {
  /** Side of the whole image, quiet zone included, in modules. */
  extent: number;
  /** Data, timing, alignment, format and version modules. */
  modules: string;
  /** Outer rings of the finder patterns. */
  eyes: string;
  /** Centers of the finder patterns. */
  pupils: string;
  /** Square of the logo, or `null` without a logo. */
  logo: { x: number; y: number; size: number } | null;
}

/** Number with at most three decimals, for short paths. */
function n(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

/** Whether a module belongs to one of the three finder patterns. */
function inEye(x: number, y: number, size: number): boolean {
  const near = (v: number) => v < 7;
  const far = (v: number) => v >= size - 7;
  return (near(x) && near(y)) || (far(x) && near(y)) || (near(x) && far(y));
}

/** Rectangle with a radius for each corner, clockwise from the top left. */
function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  [tl, tr, br, bl]: [number, number, number, number],
): string {
  const arc = (r: number, dx: number, dy: number) =>
    r ? `a${n(r)} ${n(r)} 0 0 1 ${n(dx)} ${n(dy)}` : '';
  return (
    `M${n(x + tl)} ${n(y)}h${n(w - tl - tr)}${arc(tr, tr, tr)}` +
    `v${n(h - tr - br)}${arc(br, -br, br)}` +
    `h${n(-(w - br - bl))}${arc(bl, -bl, -bl)}` +
    `v${n(-(h - bl - tl))}${arc(tl, tl, -tl)}z`
  );
}

/** Circle as a path. */
function circle(cx: number, cy: number, r: number): string {
  return (
    `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0` +
    `a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`
  );
}

/**
 * Smallest version with room for a logo of a part of the side: the logo and
 * the light space around it stay inside the timing patterns, the format
 * information and the alignment pattern near the bottom right corner.
 */
export function qrLogoMinVersion(logoRatio: number): number {
  const ratio = Math.min(Math.max(logoRatio, 0), 0.3);
  let version = 1;
  while ((version * 4 + 17) * (1 - ratio) < 19) version++;
  return version;
}

/**
 * Paths of a QR code. `logoRatio` is the part of the side, from 0 to 0.3,
 * cleared for a logo in the center, or 0 for no logo. With a logo the
 * version must be at least `qrLogoMinVersion(logoRatio)`.
 */
export function qrPaths(
  matrix: QrMatrix,
  moduleShape: QrModuleShape = 'square',
  eyeShape: QrEyeShape = 'square',
  logoRatio = 0,
): QrPaths {
  const { size, modules } = matrix;
  const m = QR_QUIET_ZONE;
  const ratio = Math.min(Math.max(logoRatio, 0), 0.3);
  const side = size * ratio;
  const start = (size - side) / 2;
  // Clear the modules under the logo and half a module around it.
  const near = (v: number) =>
    ratio > 0 && v + 1 > start - 0.5 && v < start + side + 0.5;
  const cleared = (x: number, y: number) => near(x) && near(y);
  const centers = qrAlignmentPositions(matrix.version);
  const inAlignment = (x: number, y: number) => {
    const i = centers.findIndex((c) => Math.abs(x - c) <= 2);
    const j = centers.findIndex((c) => Math.abs(y - c) <= 2);
    const end = centers.length - 1;
    // The three corners hold the finder patterns, not alignment patterns.
    const corner = (i === 0 || j === 0) && (i + j === 0 || i + j === end);
    return i >= 0 && j >= 0 && !corner;
  };
  const drawn = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < size &&
    y < size &&
    modules[y][x] &&
    !inEye(x, y, size) &&
    !cleared(x, y);

  const parts: string[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!drawn(x, y)) continue;
      // Keep the alignment patterns solid: readers look for their rings.
      if (moduleShape === 'dots' && !inAlignment(x, y)) {
        parts.push(circle(x + m + 0.5, y + m + 0.5, 0.4));
      } else if (moduleShape !== 'square') {
        // Round a corner only where both modules beside it are light.
        const up = drawn(x, y - 1);
        const down = drawn(x, y + 1);
        const left = drawn(x - 1, y);
        const right = drawn(x + 1, y);
        const r = 0.5;
        parts.push(
          rect(x + m, y + m, 1, 1, [
            up || left ? 0 : r,
            up || right ? 0 : r,
            down || right ? 0 : r,
            down || left ? 0 : r,
          ]),
        );
      } else {
        // Draw a run of dark modules in a row as one rectangle.
        let end = x;
        while (drawn(end + 1, y)) end++;
        parts.push(`M${x + m} ${y + m}h${end - x + 1}v1h${x - end - 1}z`);
        x = end;
      }
    }
  }

  const eyes: string[] = [];
  const pupils: string[] = [];
  for (const [ex, ey] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]) {
    const x = ex + m;
    const y = ey + m;
    if (eyeShape === 'circle') {
      eyes.push(circle(x + 3.5, y + 3.5, 3.5), circle(x + 3.5, y + 3.5, 2.5));
      pupils.push(circle(x + 3.5, y + 3.5, 1.5));
    } else {
      const outer = eyeShape === 'rounded' ? 2.25 : 0;
      const inner = eyeShape === 'rounded' ? 1.5 : 0;
      const pupil = eyeShape === 'rounded' ? 1 : 0;
      eyes.push(
        rect(x, y, 7, 7, [outer, outer, outer, outer]),
        rect(x + 1, y + 1, 5, 5, [inner, inner, inner, inner]),
      );
      pupils.push(rect(x + 2, y + 2, 3, 3, [pupil, pupil, pupil, pupil]));
    }
  }

  return {
    extent: size + 2 * m,
    modules: parts.join(''),
    eyes: eyes.join(''),
    pupils: pupils.join(''),
    logo: ratio > 0 ? { x: start + m, y: start + m, size: side } : null,
  };
}
