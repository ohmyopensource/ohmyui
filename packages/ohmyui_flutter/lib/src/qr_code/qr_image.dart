// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_image.dart
// @description Image of a QR code: the shapes of a text with its options, the
// painter that draws them and the code as a PNG image.

import 'dart:async';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import 'qr_encode.dart';
import 'qr_paths.dart';

/// Colors of a QR code: the square under it, the modules and the finder
/// patterns.
typedef QrColors = ({Color light, Color modules, Color eyes});

/// Shapes of a QR code, or null without a text or when it is too long. With a
/// logo, on a part [logoRatio] of the side, the error correction is the highest
/// and the code is large enough to be read under it.
QrPaths? drawQrCode(
  String text, {
  OhmyuiQrCodeErrorCorrection errorCorrection =
      OhmyuiQrCodeErrorCorrection.medium,
  OhmyuiQrCodeModuleShape moduleShape = OhmyuiQrCodeModuleShape.square,
  OhmyuiQrCodeEyeShape eyeShape = OhmyuiQrCodeEyeShape.square,
  double? logoRatio,
}) {
  if (text == '') return null;
  final double ratio = logoRatio?.clamp(0.1, qrMaxLogoRatio) ?? 0;
  final QrMatrix? matrix = encodeQr(
    text,
    level: logoRatio == null
        ? errorCorrection
        : OhmyuiQrCodeErrorCorrection.high,
    minVersion: qrLogoMinVersion(ratio),
  );
  if (matrix == null) return null;
  return qrPaths(
    matrix,
    moduleShape: moduleShape,
    eyeShape: eyeShape,
    logoRatio: ratio,
  );
}

/// Paints a QR code on a light square, without its logo.
class QrPainter extends CustomPainter {
  /// Creates the painter of a code.
  const QrPainter(this.paths, this.colors, {this.radius = 0});

  /// Shapes of the code.
  final QrPaths paths;

  /// Colors of the code.
  final QrColors colors;

  /// Radius of the corners of the square.
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    canvas
      ..drawRRect(
        RRect.fromRectAndRadius(Offset.zero & size, Radius.circular(radius)),
        Paint()..color = colors.light,
      )
      ..save()
      ..scale(size.width / paths.extent)
      ..drawPath(paths.modules, Paint()..color = colors.modules)
      ..drawPath(paths.eyes, Paint()..color = colors.eyes)
      ..drawPath(paths.pupils, Paint()..color = colors.eyes)
      ..restore();
  }

  @override
  bool shouldRepaint(QrPainter oldDelegate) =>
      paths != oldDelegate.paths ||
      colors != oldDelegate.colors ||
      radius != oldDelegate.radius;
}

/// Smallest side of a PNG image, in pixels.
const int _pngSide = 1024;

/// A QR code as a PNG image, with its [logo].
Future<Uint8List> qrPng(QrPaths paths, QrColors colors, {ImageInfo? logo}) {
  // Whole pixels per module keep the edges of the modules sharp.
  final int scale = (_pngSide / paths.extent).ceil();
  final int side = paths.extent * scale;
  final ui.PictureRecorder recorder = ui.PictureRecorder();
  final Canvas canvas = Canvas(recorder);
  QrPainter(paths, colors).paint(canvas, Size.square(side.toDouble()));
  if ((logo, paths.logo) case (final ImageInfo info, final Rect place)) {
    canvas.scale(scale.toDouble());
    paintImage(
      canvas: canvas,
      rect: place,
      image: info.image,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
    );
  }
  return _encodePng(recorder.endRecording(), side);
}

Future<Uint8List> _encodePng(ui.Picture picture, int side) async {
  final ui.Image image = await picture.toImage(side, side);
  picture.dispose();
  final ByteData? data = await image.toByteData(format: ui.ImageByteFormat.png);
  image.dispose();
  if (data == null) throw StateError('The PNG image could not be made.');
  return data.buffer.asUint8List();
}

/// Loads an image to paint it. Who calls it disposes of the result.
Future<ImageInfo> loadImage(
  ImageProvider<Object> image,
  ImageConfiguration configuration,
) {
  final Completer<ImageInfo> result = Completer<ImageInfo>();
  final ImageStream stream = image.resolve(configuration);
  late final ImageStreamListener listener;
  listener = ImageStreamListener(
    (ImageInfo info, bool isSynchronous) {
      stream.removeListener(listener);
      // The next frames of an animated image are not needed.
      result.isCompleted ? info.dispose() : result.complete(info);
    },
    onError: (Object error, StackTrace? stackTrace) {
      stream.removeListener(listener);
      if (!result.isCompleted) result.completeError(error, stackTrace);
    },
  );
  stream.addListener(listener);
  return result.future;
}
