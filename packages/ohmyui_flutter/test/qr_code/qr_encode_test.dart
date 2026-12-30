// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_encode_test.dart
// @description Unit tests of the encoder of QR codes and of its shapes: a code
// written by another encoder, the versions, the shapes and the logo.

import 'dart:ui';

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/qr_code/qr_encode.dart';
import 'package:ohmyui_flutter/src/qr_code/qr_image.dart';
import 'package:ohmyui_flutter/src/qr_code/qr_paths.dart';

/// "OhMyUI!" with the medium error correction, written by another encoder.
const List<String> _reference = <String>[
  '#######.#...#.#######',
  '#.....#.#####.#.....#',
  '#.###.#.#.###.#.###.#',
  '#.###.#..#.##.#.###.#',
  '#.###.#.##.##.#.###.#',
  '#.....#..##...#.....#',
  '#######.#.#.#.#######',
  '.........#...........',
  '#..#########.#..#.###',
  '##.###.#..####..#....',
  '.####.###.###..#.####',
  '#...##..###.#####.###',
  '.##..###.#.########..',
  '........###.###.##.##',
  '#######.##.#...####..',
  '#.....#.#.....######.',
  '#.###.#.###..####..##',
  '#.###.#.#...###.##...',
  '#.###.#..#####..#.###',
  '#.....#..####..#.####',
  '#######.#.#.##..###..',
];

const String _website = 'https://ohmyopensource.org';

void main() {
  test('should encode a text as the standard says', () {
    final QrMatrix matrix = encodeQr('OhMyUI!')!;
    expect(matrix.version, 1);
    expect(matrix.mask, 6);
    expect(<String>[
      for (final List<bool> row in matrix.modules)
        row.map((bool isDark) => isDark ? '#' : '.').join(),
    ], _reference);
  });

  test('should pick the smallest version that holds the text', () {
    expect(qrByteCapacity(1, .low), 17);
    expect(qrByteCapacity(1, .high), 7);
    expect(encodeQr('a' * 17, level: .low)!.version, 1);
    expect(encodeQr('a' * 18, level: .low)!.version, 2);
    final QrMatrix big = encodeQr('a' * 2953, level: .low)!;
    expect(big.version, 40);
    expect(big.modules, hasLength(177));
    expect(encodeQr('a' * 2954, level: .low), isNull);
    // These characters take two bytes.
    expect(encodeQr('è' * 8, level: .low)!.version, 1);
    expect(encodeQr('è' * 9, level: .low)!.version, 2);
  });

  test('should place the alignment patterns', () {
    expect(qrAlignmentPositions(1), isEmpty);
    expect(qrAlignmentPositions(2), <int>[6, 18]);
    expect(qrAlignmentPositions(7), <int>[6, 22, 38]);
    expect(qrAlignmentPositions(32), <int>[6, 34, 60, 86, 112, 138]);
  });

  test('should draw the modules in each shape', () {
    final QrMatrix matrix = encodeQr(_website)!;
    // A module that is dark in every code, away from the alignment patterns.
    final Offset module = Offset(
      qrQuietZone + 8,
      qrQuietZone + matrix.modules.length - 8,
    );
    bool isDark(OhmyuiQrCodeModuleShape shape, double inset) => qrPaths(
      matrix,
      moduleShape: shape,
    ).modules.contains(module.translate(inset, inset));
    for (final OhmyuiQrCodeModuleShape shape
        in OhmyuiQrCodeModuleShape.values) {
      expect(isDark(shape, 0.5), isTrue);
    }
    expect(isDark(.square, 0.05), isTrue);
    expect(isDark(.dots, 0.05), isFalse);
  });

  test('should draw the finder patterns in each shape', () {
    final QrMatrix matrix = encodeQr(_website)!;
    for (final (OhmyuiQrCodeEyeShape shape, bool hasCorner)
        in <(OhmyuiQrCodeEyeShape, bool)>[
          (.square, true),
          (.rounded, false),
          (.circle, false),
        ]) {
      final QrPaths paths = qrPaths(matrix, eyeShape: shape);
      final double end = paths.extent - qrQuietZone - 3.5;
      for (final Offset center in <Offset>[
        const Offset(7.5, 7.5),
        Offset(end, 7.5),
        Offset(7.5, end),
      ]) {
        bool hasEye(double x, double y) =>
            paths.eyes.contains(center.translate(x, y));
        expect(paths.pupils.contains(center), isTrue);
        expect(hasEye(0, -3), isTrue);
        // The ring is empty inside.
        expect(hasEye(0, -2), isFalse);
        expect(hasEye(-3.4, -3.4), hasCorner);
      }
    }
  });

  test('should make a larger code for a logo', () {
    expect(<double>[0, 0.2, 0.3].map(qrLogoMinVersion), <int>[1, 2, 3]);
    final QrPaths plain = drawQrCode(_website)!;
    expect(plain.extent, 33);
    expect(plain.logo, isNull);

    final QrPaths small = drawQrCode(_website, logoRatio: 0.2)!;
    expect(small.extent, 41);
    // The largest logo leaves the fixed patterns alone.
    final QrPaths large = drawQrCode('ohmyui', logoRatio: 0.9)!;
    expect(large.extent, 37);
    final Rect logo = large.logo!;
    expect(logo.width, moreOrLessEquals(29 * 0.3));
    expect(logo.left - qrQuietZone - 0.5, greaterThanOrEqualTo(9));
    expect(large.modules.contains(logo.center), isFalse);
  });

  test('should have no code without a text or when it is too long', () {
    expect(drawQrCode(''), isNull);
    expect(drawQrCode('a' * 3000), isNull);
  });
}
