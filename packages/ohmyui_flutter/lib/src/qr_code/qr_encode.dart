// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_encode.dart
// @description Encoder of QR codes (ISO/IEC 18004): the text as UTF-8 bytes in
// byte mode, versions 1 to 40, the four levels of error correction,
// Reed-Solomon codes and the mask with the lowest penalty.

import 'dart:convert';
import 'dart:math' as math;
import 'dart:typed_data';

/// Part of a QR code that can be damaged or covered while the code can still be
/// read. A higher level makes a larger code.
enum OhmyuiQrCodeErrorCorrection {
  /// About 7% of the code, level L of the standard.
  low(1),

  /// About 15% of the code, level M of the standard.
  medium(0),

  /// About 25% of the code, level Q of the standard.
  quartile(3),

  /// About 30% of the code, level H of the standard.
  high(2);

  const OhmyuiQrCodeErrorCorrection(this._formatBits);

  /// Bits of the level in the format information.
  final int _formatBits;
}

/// Modules of a QR code, by row and column, true for the dark ones, with its
/// version from 1 to 40, its level and its mask from 0 to 7.
typedef QrMatrix = ({
  int version,
  OhmyuiQrCodeErrorCorrection level,
  int mask,
  List<List<bool>> modules,
});

// Tables.

/// Numbers of a table, from the one of version 1.
List<int> _table(String numbers) =>
    numbers.split(' ').map(int.parse).toList(growable: false);

/// Error correction codewords of each block, by level and version.
final Map<OhmyuiQrCodeErrorCorrection, List<int>> _eccLengths =
    <OhmyuiQrCodeErrorCorrection, List<int>>{
      OhmyuiQrCodeErrorCorrection.low: _table(
        '7 10 15 20 26 18 20 24 30 18 20 24 26 30 22 24 28 30 28 28 '
        '28 28 30 30 26 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
      ),
      OhmyuiQrCodeErrorCorrection.medium: _table(
        '10 16 26 18 24 16 18 22 22 26 30 22 22 24 24 28 28 26 26 26 '
        '26 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28 28',
      ),
      OhmyuiQrCodeErrorCorrection.quartile: _table(
        '13 22 18 26 18 24 18 22 20 24 28 26 24 20 30 24 28 28 26 30 '
        '28 30 30 30 30 28 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
      ),
      OhmyuiQrCodeErrorCorrection.high: _table(
        '17 28 22 16 22 28 26 26 24 28 24 28 22 24 24 30 28 28 26 28 '
        '30 24 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30 30',
      ),
    };

/// Error correction blocks, by level and version.
final Map<OhmyuiQrCodeErrorCorrection, List<int>> _blocks =
    <OhmyuiQrCodeErrorCorrection, List<int>>{
      OhmyuiQrCodeErrorCorrection.low: _table(
        '1 1 1 1 1 2 2 2 2 4 4 4 4 4 6 6 6 6 7 8 '
        '8 9 9 10 12 12 12 13 14 15 16 17 18 19 19 20 21 22 24 25',
      ),
      OhmyuiQrCodeErrorCorrection.medium: _table(
        '1 1 1 2 2 4 4 4 5 5 5 8 9 9 10 10 11 13 14 16 '
        '17 17 18 20 21 23 25 26 28 29 31 33 35 37 38 40 43 45 47 49',
      ),
      OhmyuiQrCodeErrorCorrection.quartile: _table(
        '1 1 2 2 4 4 6 6 8 8 8 10 12 16 12 17 16 18 21 20 '
        '23 23 25 27 29 34 34 35 38 40 43 45 48 51 53 56 59 62 65 68',
      ),
      OhmyuiQrCodeErrorCorrection.high: _table(
        '1 1 2 4 4 4 5 6 8 8 11 11 16 16 18 16 19 21 25 25 '
        '25 34 30 32 35 37 40 42 45 48 51 54 57 60 63 66 70 74 77 81',
      ),
    };

// Capacity.

/// Codewords of a version, for data and error correction.
int _totalCodewords(int version) {
  int modules = (16 * version + 128) * version + 64;
  if (version >= 2) {
    final int align = version ~/ 7 + 2;
    modules -= (25 * align - 10) * align - 55;
    if (version >= 7) modules -= 36;
  }
  return modules ~/ 8;
}

/// Data codewords of a version at a level.
int _dataCodewords(int version, OhmyuiQrCodeErrorCorrection level) =>
    _totalCodewords(version) -
    _eccLengths[level]![version - 1] * _blocks[level]![version - 1];

/// Bits of the number of bytes.
int _countBits(int version) => version <= 9 ? 8 : 16;

/// Largest number of bytes that a version holds at a level.
int qrByteCapacity(int version, OhmyuiQrCodeErrorCorrection level) =>
    (_dataCodewords(version, level) * 8 - 4 - _countBits(version)) ~/ 8;

// Reed-Solomon.

/// Product of two elements of GF(256) with the polynomial 0x11d.
int _multiply(int x, int y) {
  int z = 0;
  for (int i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >> 7) * 0x11d);
    z ^= ((y >> i) & 1) * x;
  }
  return z & 0xff;
}

/// Generator polynomial of a degree, without its leading term.
List<int> _divisorOf(int degree) {
  final List<int> result = List<int>.filled(degree, 0)..[degree - 1] = 1;
  int root = 1;
  for (int i = 0; i < degree; i++) {
    for (int j = 0; j < degree; j++) {
      result[j] = _multiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = _multiply(root, 2);
  }
  return result;
}

/// Error correction codewords of some data.
List<int> _remainderOf(List<int> data, List<int> divisor) {
  final List<int> result = List<int>.filled(divisor.length, 0, growable: true);
  for (final int byte in data) {
    final int factor = byte ^ result.removeAt(0);
    result.add(0);
    for (int i = 0; i < divisor.length; i++) {
      result[i] ^= _multiply(divisor[i], factor);
    }
  }
  return result;
}

// Data.

/// Data codewords of the bytes, with the mode, their number and the padding.
List<int> _encodeData(
  Uint8List bytes,
  int version,
  OhmyuiQrCodeErrorCorrection level,
) {
  final List<int> bits = <int>[];
  void append(int value, int length) {
    for (int i = length - 1; i >= 0; i--) {
      bits.add((value >> i) & 1);
    }
  }

  append(4, 4);
  append(bytes.length, _countBits(version));
  for (final int byte in bytes) {
    append(byte, 8);
  }
  final int capacity = _dataCodewords(version, level);
  append(0, math.min(4, capacity * 8 - bits.length));
  append(0, -bits.length % 8);
  final List<int> codewords = <int>[
    for (int i = 0; i < bits.length; i += 8)
      bits.sublist(i, i + 8).reduce((int byte, int bit) => byte * 2 + bit),
  ];
  for (int pad = 0xec; codewords.length < capacity; pad ^= 0xec ^ 0x11) {
    codewords.add(pad);
  }
  return codewords;
}

/// Data and error correction codewords, split in blocks and interleaved.
List<int> _interleave(
  List<int> data,
  int version,
  OhmyuiQrCodeErrorCorrection level,
) {
  final int count = _blocks[level]![version - 1];
  final int eccLength = _eccLengths[level]![version - 1];
  final int total = _totalCodewords(version);
  // The first blocks have one data codeword less than the others.
  final int shortBlocks = count - total % count;
  final int shortLength = total ~/ count - eccLength;
  final List<int> divisor = _divisorOf(eccLength);
  final List<List<int>> blocks = <List<int>>[];
  final List<List<int>> corrections = <List<int>>[];
  int start = 0;
  for (int i = 0; i < count; i++) {
    final int end = start + shortLength + (i < shortBlocks ? 0 : 1);
    final List<int> block = data.sublist(start, end);
    blocks.add(block);
    corrections.add(_remainderOf(block, divisor));
    start = end;
  }
  return <int>[
    for (int i = 0; i <= shortLength; i++)
      for (final List<int> block in blocks)
        if (i < block.length) block[i],
    for (int i = 0; i < eccLength; i++)
      for (final List<int> correction in corrections) correction[i],
  ];
}

// Matrix.

/// Modules being drawn, with the ones that belong to the fixed patterns.
class _Grid {
  _Grid(int size) : modules = _square(size), fixed = _square(size);

  _Grid.of(_Grid other)
    : modules = _copy(other.modules),
      fixed = _copy(other.fixed);

  final List<List<bool>> modules;
  final List<List<bool>> fixed;

  int get size => modules.length;

  static List<List<bool>> _square(int size) =>
      List<List<bool>>.generate(size, (_) => List<bool>.filled(size, false));

  static List<List<bool>> _copy(List<List<bool>> rows) => <List<bool>>[
    for (final List<bool> row in rows) List<bool>.of(row),
  ];

  /// Sets a module of a fixed pattern.
  void set(int x, int y, {required bool isDark}) {
    modules[y][x] = isDark;
    fixed[y][x] = true;
  }
}

/// Centers of the alignment patterns along one side of a version.
List<int> qrAlignmentPositions(int version) {
  if (version == 1) return const <int>[];
  final int count = version ~/ 7 + 2;
  final int step = version == 32
      ? 26
      : ((version * 4 + 4) / (count * 2 - 2)).ceil() * 2;
  return <int>[
    6,
    for (int i = count - 2; i >= 0; i--) version * 4 + 10 - i * step,
  ];
}

/// Draws the finder, timing and alignment patterns and the version.
void _drawPatterns(_Grid grid, int version) {
  final int size = grid.size;
  for (int i = 0; i < size; i++) {
    grid
      ..set(6, i, isDark: i.isEven)
      ..set(i, 6, isDark: i.isEven);
  }
  for (final (int cx, int cy) in <(int, int)>[
    (3, 3),
    (size - 4, 3),
    (3, size - 4),
  ]) {
    for (int dy = -4; dy <= 4; dy++) {
      for (int dx = -4; dx <= 4; dx++) {
        final int x = cx + dx;
        final int y = cy + dy;
        final int ring = math.max(dx.abs(), dy.abs());
        if (x >= 0 && x < size && y >= 0 && y < size) {
          grid.set(x, y, isDark: ring != 2 && ring != 4);
        }
      }
    }
  }
  final List<int> positions = qrAlignmentPositions(version);
  final int last = positions.length - 1;
  for (final (int i, int cx) in positions.indexed) {
    for (final (int j, int cy) in positions.indexed) {
      // Skip the three corners with the finder patterns.
      if ((i == 0 && (j == 0 || j == last)) || (i == last && j == 0)) continue;
      for (int dy = -2; dy <= 2; dy++) {
        for (int dx = -2; dx <= 2; dx++) {
          final int ring = math.max(dx.abs(), dy.abs());
          grid.set(cx + dx, cy + dy, isDark: ring != 1);
        }
      }
    }
  }
  // Reserve the format information: the real bits come with the mask.
  _drawFormat(grid, OhmyuiQrCodeErrorCorrection.low, 0);
  if (version < 7) return;
  int rest = version;
  for (int i = 0; i < 12; i++) {
    rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
  }
  final int bits = (version << 12) | rest;
  for (int i = 0; i < 18; i++) {
    final bool isDark = (bits >> i).isOdd;
    final int a = size - 11 + i % 3;
    final int b = i ~/ 3;
    grid
      ..set(a, b, isDark: isDark)
      ..set(b, a, isDark: isDark);
  }
}

/// Draws the two copies of the format information and the dark module.
void _drawFormat(_Grid grid, OhmyuiQrCodeErrorCorrection level, int mask) {
  final int data = (level._formatBits << 3) | mask;
  int rest = data;
  for (int i = 0; i < 10; i++) {
    rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  }
  final int bits = ((data << 10) | rest) ^ 0x5412;
  final int size = grid.size;
  void draw(int bit, int x, int y) =>
      grid.set(x, y, isDark: (bits >> bit).isOdd);
  for (int i = 0; i <= 5; i++) {
    draw(i, 8, i);
  }
  draw(6, 8, 7);
  draw(7, 8, 8);
  draw(8, 7, 8);
  for (int i = 9; i < 15; i++) {
    draw(i, 14 - i, 8);
  }
  for (int i = 0; i < 8; i++) {
    draw(i, size - 1 - i, 8);
  }
  for (int i = 8; i < 15; i++) {
    draw(i, 8, size - 15 + i);
  }
  grid.set(8, size - 8, isDark: true);
}

/// Places the codewords in columns of two modules, from the bottom right.
void _drawCodewords(_Grid grid, List<int> codewords) {
  final int size = grid.size;
  int bit = 0;
  for (int right = size - 1; right >= 1; right -= 2) {
    // Column 6 has the vertical timing pattern.
    if (right == 6) right = 5;
    final bool isUpward = ((right + 1) & 2) == 0;
    for (int row = 0; row < size; row++) {
      final int y = isUpward ? size - 1 - row : row;
      for (int x = right; x > right - 2; x--) {
        if (grid.fixed[y][x] || bit >= codewords.length * 8) continue;
        grid.modules[y][x] = (codewords[bit >> 3] >> (7 - bit % 8)).isOdd;
        bit++;
      }
    }
  }
}

/// Whether a mask inverts the module at a column and a row.
bool _isMasked(int mask, int x, int y) => switch (mask) {
  0 => (x + y).isEven,
  1 => y.isEven,
  2 => x % 3 == 0,
  3 => (x + y) % 3 == 0,
  4 => (x ~/ 3 + y ~/ 2).isEven,
  5 => (x * y) % 2 + (x * y) % 3 == 0,
  6 => ((x * y) % 2 + (x * y) % 3).isEven,
  _ => ((x + y) % 2 + (x * y) % 3).isEven,
};

/// The modules with a mask and its format information.
List<List<bool>> _applyMask(
  _Grid base,
  OhmyuiQrCodeErrorCorrection level,
  int mask,
) {
  final _Grid grid = _Grid.of(base);
  for (int y = 0; y < grid.size; y++) {
    for (int x = 0; x < grid.size; x++) {
      if (!grid.fixed[y][x] && _isMasked(mask, x, y)) {
        grid.modules[y][x] = !grid.modules[y][x];
      }
    }
  }
  _drawFormat(grid, level, mask);
  return grid.modules;
}

// Penalty.

/// Modules that look like a finder pattern, 1 for the dark ones.
const List<String> _finderLike = <String>['10111010000', '00001011101'];

/// Penalty of the modules of a row or of a column: 3 or more points for five or
/// more of the same color, and 40 for the ones like a finder pattern.
int _linePenalty(Iterable<bool> line) {
  final String text = line.map((bool isDark) => isDark ? '1' : '0').join();
  int penalty = 0;
  int run = 1;
  for (int i = 1; i <= text.length; i++) {
    if (i < text.length && text[i] == text[i - 1]) {
      run++;
      continue;
    }
    if (run >= 5) penalty += run - 2;
    run = 1;
  }
  for (final String pattern in _finderLike) {
    int index = text.indexOf(pattern);
    while (index >= 0) {
      penalty += 40;
      index = text.indexOf(pattern, index + 1);
    }
  }
  return penalty;
}

/// Penalty of the modules of a code: the lower, the easier to read.
int _penaltyOf(List<List<bool>> modules) {
  final int size = modules.length;
  int penalty = 0;
  int dark = 0;
  for (int i = 0; i < size; i++) {
    penalty += _linePenalty(modules[i]);
    penalty += _linePenalty(modules.map((List<bool> row) => row[i]));
  }
  for (int y = 0; y < size; y++) {
    for (int x = 0; x < size; x++) {
      final bool isDark = modules[y][x];
      if (isDark) dark++;
      if (x < size - 1 &&
          y < size - 1 &&
          isDark == modules[y][x + 1] &&
          isDark == modules[y + 1][x] &&
          isDark == modules[y + 1][x + 1]) {
        penalty += 3;
      }
    }
  }
  // 10 points for each 5% away from half of dark modules.
  final int total = size * size;
  final int steps = ((dark * 20 - total * 10).abs() / total).ceil() - 1;
  return penalty + math.max(steps, 0) * 10;
}

// Encoder.

/// Encodes a [text] in the smallest version, from [minVersion], that holds it
/// at a [level], or returns null when not even version 40 holds it.
QrMatrix? encodeQr(
  String text, {
  OhmyuiQrCodeErrorCorrection level = OhmyuiQrCodeErrorCorrection.medium,
  int minVersion = 1,
}) {
  final Uint8List bytes = utf8.encode(text);
  int version = minVersion;
  while (version <= 40 && qrByteCapacity(version, level) < bytes.length) {
    version++;
  }
  if (version > 40) return null;
  final _Grid base = _Grid(version * 4 + 17);
  _drawPatterns(base, version);
  _drawCodewords(
    base,
    _interleave(_encodeData(bytes, version, level), version, level),
  );
  int best = 0;
  int? lowest;
  List<List<bool>> modules = base.modules;
  for (int mask = 0; mask < 8; mask++) {
    final List<List<bool>> candidate = _applyMask(base, level, mask);
    final int penalty = _penaltyOf(candidate);
    if (lowest != null && penalty >= lowest) continue;
    lowest = penalty;
    best = mask;
    modules = candidate;
  }
  return (version: version, level: level, mask: best, modules: modules);
}
