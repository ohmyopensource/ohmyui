// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file landscape.dart
// @description Pictures of some hills for the use cases, drawn here: the catalog
// needs no network.

import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

/// Colors of a picture: the sky, the sun and the hills, from the farthest.
typedef _Palette = ({int sky, int sun, List<int> hills});

const List<_Palette> _palettes = <_Palette>[
  (
    sky: 0xFFBDE3F2,
    sun: 0xFFFFD98A,
    hills: <int>[0xFF8FC7A6, 0xFF5FA583, 0xFF3D7F66],
  ),
  (
    sky: 0xFFFBD3B5,
    sun: 0xFFF4845F,
    hills: <int>[0xFFC98BA0, 0xFF93608A, 0xFF553C66],
  ),
  (
    sky: 0xFF1D2B4F,
    sun: 0xFFF3EFD8,
    hills: <int>[0xFF3A5480, 0xFF2A3F66, 0xFF16233F],
  ),
  (
    sky: 0xFFE6EDF2,
    sun: 0xFFFFFFFF,
    hills: <int>[0xFFC4D3DE, 0xFF9DB4C4, 0xFF6F8CA0],
  ),
  (
    sky: 0xFFFBE8A6,
    sun: 0xFFF2A541,
    hills: <int>[0xFFE0B25B, 0xFFC78D3B, 0xFF8C5E2A],
  ),
];

/// Picture of some hills, with the colors of a moment of the day.
@immutable
class Landscape extends ImageProvider<Landscape> {
  /// Creates a picture. The [index] chooses its colors.
  const Landscape([this.index = 0]);

  /// Position of the colors. After the last ones it starts again.
  final int index;

  static const Size _size = Size(900, 600);

  @override
  Future<Landscape> obtainKey(ImageConfiguration configuration) =>
      SynchronousFuture<Landscape>(this);

  @override
  ImageStreamCompleter loadImage(Landscape key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(_draw());

  Future<ImageInfo> _draw() async {
    final (:int sky, :int sun, :List<int> hills) =
        _palettes[index % _palettes.length];
    final ui.PictureRecorder recorder = ui.PictureRecorder();
    final Canvas canvas = Canvas(recorder)
      ..drawRect(Offset.zero & _size, Paint()..color = Color(sky))
      ..drawCircle(const Offset(660, 170), 70, Paint()..color = Color(sun));
    for (final (int position, int color) in hills.indexed) {
      final double top = 330 + position * 95;
      canvas.drawPath(
        Path()
          ..moveTo(0, top)
          ..cubicTo(260, top - 170, 420, top + 90, 640, top - 40)
          ..cubicTo(760, top - 110, 840, top - 60, 900, top - 30)
          ..lineTo(900, 600)
          ..lineTo(0, 600)
          ..close(),
        Paint()..color = Color(color),
      );
    }
    final ui.Image image = await recorder.endRecording().toImage(
      _size.width.round(),
      _size.height.round(),
    );
    return ImageInfo(image: image);
  }

  @override
  bool operator ==(Object other) => other is Landscape && other.index == index;

  @override
  int get hashCode => index.hashCode;
}
