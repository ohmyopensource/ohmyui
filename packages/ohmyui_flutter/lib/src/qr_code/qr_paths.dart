// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_paths.dart
// @description Shapes of a QR code: the modules as squares, rounded shapes or
// dots, the three finder patterns ("eyes") as squares, rounded squares or
// circles, and the area left for a logo. The unit is the side of a module.

import 'dart:ui';

import 'qr_encode.dart';

/// Shape of the modules of a QR code.
enum OhmyuiQrCodeModuleShape {
  /// Squares.
  square,

  /// Squares with round corners, joined where they touch.
  rounded,

  /// Dots.
  dots,
}

/// Shape of the three finder patterns in the corners of a QR code.
enum OhmyuiQrCodeEyeShape {
  /// Squares.
  square,

  /// Squares with round corners.
  rounded,

  /// Circles.
  circle,
}

/// Shapes of a QR code, in a square with a side of [extent] modules: the
/// modules, the rings and the centers of the finder patterns, and the square of
/// the logo, or null without a logo.
typedef QrPaths = ({
  int extent,
  Path modules,
  Path eyes,
  Path pupils,
  Rect? logo,
});

/// Light modules around the code, as the standard asks.
const int qrQuietZone = 4;

/// Largest part of the side of a code that a logo takes.
const double qrMaxLogoRatio = 0.3;

/// Smallest version with room for a logo on a part of the side: the logo and
/// the light space around it stay away from the timing patterns, the format
/// information and the alignment pattern near the bottom right corner.
int qrLogoMinVersion(double logoRatio) {
  int version = 1;
  while ((version * 4 + 17) * (1 - logoRatio) < 19) {
    version++;
  }
  return version;
}

/// Shapes of a QR code. The [logoRatio] is the part of the side, up to
/// [qrMaxLogoRatio], left for a logo in the center, or 0 without a logo. With a
/// logo the version is at least [qrLogoMinVersion].
QrPaths qrPaths(
  QrMatrix matrix, {
  OhmyuiQrCodeModuleShape moduleShape = OhmyuiQrCodeModuleShape.square,
  OhmyuiQrCodeEyeShape eyeShape = OhmyuiQrCodeEyeShape.square,
  double logoRatio = 0,
}) {
  final int size = matrix.modules.length;
  final double side = size * logoRatio;
  final Rect? logo = logoRatio == 0
      ? null
      : Rect.fromLTWH((size - side) / 2, (size - side) / 2, side, side);
  // Half a module around the logo stays light too.
  final Rect? cleared = logo?.inflate(0.5);
  bool isDrawn(int x, int y) =>
      x >= 0 &&
      y >= 0 &&
      x < size &&
      y < size &&
      matrix.modules[y][x] &&
      !_isInEye(x, y, size) &&
      !(cleared?.overlaps(_moduleAt(x, y)) ?? false);

  final List<int> centers = qrAlignmentPositions(matrix.version);
  final Path modules = Path();
  for (int y = 0; y < size; y++) {
    for (int x = 0; x < size; x++) {
      if (!isDrawn(x, y)) continue;
      // The alignment patterns stay solid: readers look for their rings.
      if (moduleShape == OhmyuiQrCodeModuleShape.dots &&
          !_isInAlignment(x, y, centers)) {
        modules.addOval(_moduleAt(x, y).deflate(0.1));
      } else if (moduleShape != OhmyuiQrCodeModuleShape.square) {
        // A corner is round only where both modules beside it are light.
        final bool up = isDrawn(x, y - 1);
        final bool down = isDrawn(x, y + 1);
        final bool left = isDrawn(x - 1, y);
        final bool right = isDrawn(x + 1, y);
        Radius corner(bool a, bool b) =>
            a || b ? Radius.zero : const Radius.circular(0.5);
        modules.addRRect(
          RRect.fromRectAndCorners(
            _moduleAt(x, y),
            topLeft: corner(up, left),
            topRight: corner(up, right),
            bottomRight: corner(down, right),
            bottomLeft: corner(down, left),
          ),
        );
      } else {
        // The dark modules in a row are one rectangle.
        int end = x + 1;
        while (isDrawn(end, y)) {
          end++;
        }
        modules.addRect(_moduleAt(x, y).expandToInclude(_moduleAt(end - 1, y)));
        x = end;
      }
    }
  }

  final Path eyes = Path()..fillType = PathFillType.evenOdd;
  final Path pupils = Path();
  for (final Rect corner in <Rect>[
    _moduleAt(0, 0),
    _moduleAt(size - 7, 0),
    _moduleAt(0, size - 7),
  ]) {
    final Rect eye = corner.topLeft & const Size.square(7);
    _addEye(eyes, eye, eyeShape, 2.25);
    _addEye(eyes, eye.deflate(1), eyeShape, 1.5);
    _addEye(pupils, eye.deflate(2), eyeShape, 1);
  }

  final Offset margin = _moduleAt(qrQuietZone, qrQuietZone).topLeft;
  return (
    extent: size + 2 * qrQuietZone,
    modules: modules.shift(margin),
    eyes: eyes.shift(margin),
    pupils: pupils.shift(margin),
    logo: logo?.shift(margin),
  );
}

/// Square of the module at a column and a row.
Rect _moduleAt(int x, int y) =>
    Offset(x.toDouble(), y.toDouble()) & const Size.square(1);

/// Whether a module belongs to one of the three finder patterns.
bool _isInEye(int x, int y, int size) =>
    (x < 7 && (y < 7 || y >= size - 7)) || (x >= size - 7 && y < 7);

/// Whether a module belongs to an alignment pattern.
bool _isInAlignment(int x, int y, List<int> centers) {
  final int i = centers.indexWhere((int center) => (x - center).abs() <= 2);
  final int j = centers.indexWhere((int center) => (y - center).abs() <= 2);
  final int last = centers.length - 1;
  // Three corners have the finder patterns, not alignment patterns.
  final bool isCorner = (i == 0 || j == 0) && (i + j == 0 || i + j == last);
  return i >= 0 && j >= 0 && !isCorner;
}

/// Adds a square, a square with a [radius] or a circle.
void _addEye(Path path, Rect rect, OhmyuiQrCodeEyeShape shape, double radius) =>
    switch (shape) {
      OhmyuiQrCodeEyeShape.square => path.addRect(rect),
      OhmyuiQrCodeEyeShape.rounded => path.addRRect(
        RRect.fromRectAndRadius(rect, Radius.circular(radius)),
      ),
      OhmyuiQrCodeEyeShape.circle => path.addOval(rect),
    };
