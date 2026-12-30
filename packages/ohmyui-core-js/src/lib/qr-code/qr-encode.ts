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
 * @file qr-encode.ts
 * @description Encoder of QR codes (ISO/IEC 18004) of the QRCode
 * components: the text as UTF-8 bytes in byte mode, versions 1 to 40, the
 * four error correction levels, Reed-Solomon codes and the mask with the
 * lowest penalty.
 */

/** Error correction level: about 7%, 15%, 25% or 30% of the code. */
export type QrErrorCorrection = 'L' | 'M' | 'Q' | 'H';

/** Modules of a QR code and what they are. */
export interface QrMatrix {
  /** Version, from 1 to 40. */
  version: number;
  /** Modules per side: `version * 4 + 17`. */
  size: number;
  /** Error correction level of the code. */
  errorCorrection: QrErrorCorrection;
  /** Mask applied to the data, from 0 to 7. */
  mask: number;
  /** Dark modules, by row and column. */
  modules: boolean[][];
}

/* Tables */
const LEVELS: QrErrorCorrection[] = ['L', 'M', 'Q', 'H'];

/** Bits of each level in the format information. */
const FORMAT_BITS: Record<QrErrorCorrection, number> = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2,
};

/** Error correction codewords per block, by level and version. */
const ECC_PER_BLOCK: Record<QrErrorCorrection, number[]> = {
  L: [
    -1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30,
    28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
  M: [
    -1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26,
    26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
    28, 28, 28,
  ],
  Q: [
    -1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28,
    26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
  H: [
    -1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28,
    26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30, 30,
  ],
};

/** Error correction blocks, by level and version. */
const BLOCKS: Record<QrErrorCorrection, number[]> = {
  L: [
    -1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10,
    12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25,
  ],
  M: [
    -1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17,
    17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49,
  ],
  Q: [
    -1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23,
    23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68,
  ],
  H: [
    -1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25,
    25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77,
    81,
  ],
};

/* Capacity */

/** Modules of a version left for data and error correction. */
function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    result -= (25 * align - 10) * align - 55;
    if (version >= 7) result -= 36;
  }
  return result;
}

/** Data codewords of a version at a level. */
function dataCodewords(version: number, level: QrErrorCorrection): number {
  return (
    Math.floor(rawDataModules(version) / 8) -
    ECC_PER_BLOCK[level][version] * BLOCKS[level][version]
  );
}

/** Bits of the character count of byte mode. */
function countBits(version: number): number {
  return version <= 9 ? 8 : 16;
}

/** Largest number of bytes that a version holds at a level. */
export function qrByteCapacity(
  version: number,
  level: QrErrorCorrection,
): number {
  return Math.floor(
    (dataCodewords(version, level) * 8 - 4 - countBits(version)) / 8,
  );
}

/* Reed-Solomon */

/** Product of two elements of GF(256) with the polynomial 0x11d. */
function gfMultiply(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

/** Generator polynomial of a degree, without its leading term. */
function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

/** Error correction codewords of some data. */
function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = new Array<number>(divisor.length).fill(0);
  for (const byte of data) {
    const factor = byte ^ (result.shift() ?? 0);
    result.push(0);
    divisor.forEach((coefficient, i) => {
      result[i] ^= gfMultiply(coefficient, factor);
    });
  }
  return result;
}

/* Data */

/** Data codewords of the bytes, with the mode, the count and the padding. */
function encodeData(
  bytes: Uint8Array,
  version: number,
  level: QrErrorCorrection,
): number[] {
  const bits: number[] = [];
  const append = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  append(0b0100, 4);
  append(bytes.length, countBits(version));
  bytes.forEach((byte) => append(byte, 8));
  const capacity = dataCodewords(version, level) * 8;
  append(0, Math.min(4, capacity - bits.length));
  append(0, (8 - (bits.length % 8)) % 8);
  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    codewords.push(bits.slice(i, i + 8).reduce((byte, bit) => byte * 2 + bit));
  }
  for (let pad = 0xec; codewords.length < capacity / 8; pad ^= 0xec ^ 0x11) {
    codewords.push(pad);
  }
  return codewords;
}

/** Data and error correction codewords, split in blocks and interleaved. */
function interleave(
  data: number[],
  version: number,
  level: QrErrorCorrection,
): number[] {
  const blocks = BLOCKS[level][version];
  const eccLength = ECC_PER_BLOCK[level][version];
  const total = Math.floor(rawDataModules(version) / 8);
  const shortBlocks = blocks - (total % blocks);
  const shortLength = Math.floor(total / blocks);
  const divisor = rsDivisor(eccLength);
  const all: number[][] = [];
  for (let i = 0, k = 0; i < blocks; i++) {
    const length = shortLength - eccLength + (i < shortBlocks ? 0 : 1);
    const block = data.slice(k, k + length);
    k += length;
    const ecc = rsRemainder(block, divisor);
    // Keep the columns aligned: the gap is skipped when interleaving.
    if (i < shortBlocks) block.push(0);
    all.push([...block, ...ecc]);
  }
  const result: number[] = [];
  for (let i = 0; i < all[0].length; i++) {
    all.forEach((block, j) => {
      if (i !== shortLength - eccLength || j >= shortBlocks) {
        result.push(block[i]);
      }
    });
  }
  return result;
}

/* Matrix */

/** Modules being drawn, with those that belong to the fixed patterns. */
class Grid {
  readonly modules: boolean[][];
  readonly fixed: boolean[][];

  constructor(readonly size: number) {
    this.modules = Array.from({ length: size }, () => Array(size).fill(false));
    this.fixed = Array.from({ length: size }, () => Array(size).fill(false));
  }

  /** Sets a module of a fixed pattern. */
  set(x: number, y: number, dark: boolean): void {
    this.modules[y][x] = dark;
    this.fixed[y][x] = true;
  }
}

/** Centers of the alignment patterns along one side of a version. */
export function qrAlignmentPositions(version: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  const result = [6];
  for (let pos = version * 4 + 10; result.length < count; pos -= step) {
    result.splice(1, 0, pos);
  }
  return result;
}

/** Draws the finder, timing and alignment patterns and the version. */
function drawPatterns(grid: Grid, version: number): void {
  const { size } = grid;
  for (let i = 0; i < size; i++) {
    grid.set(6, i, i % 2 === 0);
    grid.set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) {
          grid.set(x, y, ring !== 2 && ring !== 4);
        }
      }
    }
  }
  const positions = qrAlignmentPositions(version);
  const last = positions.length - 1;
  positions.forEach((cx, i) => {
    positions.forEach((cy, j) => {
      // Skip the three corners taken by the finder patterns.
      if ((i === 0 && j === 0) || (i === 0 && j === last)) return;
      if (i === last && j === 0) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          grid.set(
            cx + dx,
            cy + dy,
            Math.max(Math.abs(dx), Math.abs(dy)) !== 1,
          );
        }
      }
    });
  });
  // Reserve the format information; the real bits come with the mask.
  drawFormat(grid, 'L', 0);
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      grid.set(a, b, dark);
      grid.set(b, a, dark);
    }
  }
}

/** Draws the two copies of the format information and the dark module. */
function drawFormat(grid: Grid, level: QrErrorCorrection, mask: number): void {
  const data = (FORMAT_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  const { size } = grid;
  for (let i = 0; i <= 5; i++) grid.set(8, i, bit(i));
  grid.set(8, 7, bit(6));
  grid.set(8, 8, bit(7));
  grid.set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) grid.set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) grid.set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) grid.set(8, size - 15 + i, bit(i));
  grid.set(8, size - 8, true);
}

/** Places the codewords in the zigzag order, from the bottom right. */
function drawCodewords(grid: Grid, codewords: number[]): void {
  const { size } = grid;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    // Column 6 holds the vertical timing pattern.
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < size; vert++) {
      const y = upward ? size - 1 - vert : vert;
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        if (!grid.fixed[y][x] && i < codewords.length * 8) {
          grid.modules[y][x] =
            ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }
}

/** Whether a mask inverts the module at a column and a row. */
function masked(mask: number, x: number, y: number): boolean {
  switch (mask) {
    case 0:
      return (x + y) % 2 === 0;
    case 1:
      return y % 2 === 0;
    case 2:
      return x % 3 === 0;
    case 3:
      return (x + y) % 3 === 0;
    case 4:
      return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
    case 5:
      return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6:
      return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default:
      return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

/** Inverts the data modules where a mask says so. */
function applyMask(grid: Grid, mask: number): void {
  for (let y = 0; y < grid.size; y++) {
    for (let x = 0; x < grid.size; x++) {
      if (!grid.fixed[y][x] && masked(mask, x, y)) {
        grid.modules[y][x] = !grid.modules[y][x];
      }
    }
  }
}

/* Penalty */
const FINDER_LIKE = [
  [true, false, true, true, true, false, true, false, false, false, false],
  [false, false, false, false, true, false, true, true, true, false, true],
];

/** Penalty of runs of five or more modules of the same color in a line. */
function runPenalty(line: boolean[]): number {
  let penalty = 0;
  let run = 1;
  for (let i = 1; i <= line.length; i++) {
    if (i < line.length && line[i] === line[i - 1]) {
      run++;
    } else {
      if (run >= 5) penalty += run - 2;
      run = 1;
    }
  }
  return penalty;
}

/** Penalty of patterns that look like a finder pattern in a line. */
function finderPenalty(line: boolean[]): number {
  let penalty = 0;
  for (let i = 0; i + 11 <= line.length; i++) {
    for (const pattern of FINDER_LIKE) {
      if (pattern.every((dark, j) => line[i + j] === dark)) penalty += 40;
    }
  }
  return penalty;
}

/** Penalty of a masked symbol: the lower, the easier to read. */
function penalty(modules: boolean[][]): number {
  const size = modules.length;
  let result = 0;
  let dark = 0;
  for (let i = 0; i < size; i++) {
    const row = modules[i];
    const column = modules.map((r) => r[i]);
    result += runPenalty(row) + runPenalty(column);
    result += finderPenalty(row) + finderPenalty(column);
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const color = modules[y][x];
      if (color) dark++;
      if (
        x < size - 1 &&
        y < size - 1 &&
        color === modules[y][x + 1] &&
        color === modules[y + 1][x] &&
        color === modules[y + 1][x + 1]
      ) {
        result += 3;
      }
    }
  }
  const total = size * size;
  const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
  return result + Math.max(k, 0) * 10;
}

/* Encoder */

/** Bytes of a text in UTF-8. */
export function utf8Bytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/**
 * Encodes a text in the smallest version, from `minVersion`, that holds it
 * at a level, or returns `null` when not even version 40 holds it. A `mask`
 * from 0 to 7 forces that mask; otherwise the one with the lowest penalty
 * is used.
 */
export function encodeQr(
  text: string,
  errorCorrection: QrErrorCorrection = 'M',
  mask?: number,
  minVersion = 1,
): QrMatrix | null {
  const level = LEVELS.includes(errorCorrection) ? errorCorrection : 'M';
  const bytes = utf8Bytes(text);
  let version = Math.min(Math.max(Math.floor(minVersion), 1), 40);
  while (version <= 40 && qrByteCapacity(version, level) < bytes.length) {
    version++;
  }
  if (version > 40) return null;
  const codewords = interleave(
    encodeData(bytes, version, level),
    version,
    level,
  );
  const size = version * 4 + 17;
  const base = new Grid(size);
  drawPatterns(base, version);
  drawCodewords(base, codewords);
  const masks =
    mask !== undefined && mask >= 0 && mask <= 7
      ? [Math.floor(mask)]
      : [0, 1, 2, 3, 4, 5, 6, 7];
  let best: { mask: number; modules: boolean[][]; penalty: number } | null =
    null;
  for (const candidate of masks) {
    const grid = new Grid(size);
    base.modules.forEach((row, y) => (grid.modules[y] = [...row]));
    base.fixed.forEach((row, y) => (grid.fixed[y] = [...row]));
    applyMask(grid, candidate);
    drawFormat(grid, level, candidate);
    const score = penalty(grid.modules);
    if (!best || score < best.penalty) {
      best = { mask: candidate, modules: grid.modules, penalty: score };
    }
  }
  if (!best) return null;
  return {
    version,
    size,
    errorCorrection: level,
    mask: best.mask,
    modules: best.modules,
  };
}
