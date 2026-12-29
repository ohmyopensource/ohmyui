// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_code.dart
// @description Use cases of OhmyuiQrCode.

import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the QR code.
final WidgetbookComponent qrCodeComponent = WidgetbookComponent(
  name: 'QrCode',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiQrCodeVariant variant in OhmyuiQrCodeVariant.values)
          variant.name: OhmyuiQrCode(
            _website,
            variant: variant,
            caption: 'Scan me',
            size: OhmyuiQrCodeSize.sm,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Colored parts',
      child: Showcase(<String, Widget>{
        for (final OhmyuiQrCodeColored colored in OhmyuiQrCodeColored.values)
          colored.name: OhmyuiQrCode(
            _website,
            variant: OhmyuiQrCodeVariant.tertiary,
            colored: colored,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(<String, Widget>{
        for (final (OhmyuiQrCodeModuleShape modules, OhmyuiQrCodeEyeShape eyes)
            in <(OhmyuiQrCodeModuleShape, OhmyuiQrCodeEyeShape)>[
              (.square, .square),
              (.rounded, .rounded),
              (.dots, .circle),
            ])
          '${modules.name}, ${eyes.name}': OhmyuiQrCode(
            _website,
            moduleShape: modules,
            eyeShape: eyes,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiQrCodeSize size in OhmyuiQrCodeSize.values)
          size.name: OhmyuiQrCode(_website, size: size, caption: 'Scan me'),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Logo',
      child: Showcase(<String, Widget>{
        for (final double size in <double>[0.1, 0.2, 0.3])
          '$size': OhmyuiQrCode(_website, logo: const _Logo(), logoSize: size),
      }),
    ),
    WidgetbookUseCase.child(name: 'Buttons', child: const _ButtonsExample()),
    WidgetbookUseCase.child(
      name: 'Other contents',
      child: Showcase(<String, Widget>{
        'Wi-Fi': const OhmyuiQrCode(
          'WIFI:T:WPA;S:OhMyUI guests;P:welcome2026;;',
          caption: 'Wi-Fi for the guests',
        ),
        'without a frame': const OhmyuiQrCode(_website, framed: false),
        'too long': OhmyuiQrCode('a' * 3000),
      }),
    ),
  ],
);

const String _website = 'https://ohmyopensource.org';

/// Code whose image is shown under it after a tap on a button.
class _ButtonsExample extends StatefulWidget {
  const _ButtonsExample();

  @override
  State<_ButtonsExample> createState() => _ButtonsExampleState();
}

class _ButtonsExampleState extends State<_ButtonsExample> {
  Uint8List? _png;

  void _show(Uint8List png) => setState(() => _png = png);

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing4,
      children: <Widget>[
        OhmyuiQrCode(
          _website,
          caption: 'OhMyOpenSource!',
          onDownload: _show,
          onCopy: _show,
        ),
        if (_png case final Uint8List png) ...<Widget>[
          OhmyuiText(
            'The application received ${png.length} bytes:',
            variant: .caption,
          ),
          Image.memory(png, width: 96, height: 96),
        ],
      ],
    );
  }
}

/// Logo with an eye, drawn here: the catalog needs no network.
class _Logo extends ImageProvider<_Logo> {
  const _Logo();

  @override
  Future<_Logo> obtainKey(ImageConfiguration configuration) =>
      Future<_Logo>.value(this);

  @override
  ImageStreamCompleter loadImage(_Logo key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(_draw());

  Future<ImageInfo> _draw() async {
    const Rect square = Rect.fromLTWH(0, 0, 200, 200);
    final Paint color = Paint()..color = OhmyuiColors.light.primary.strong;
    final Paint white = Paint()..color = const Color(0xFFFFFFFF);
    final ui.PictureRecorder recorder = ui.PictureRecorder();
    Canvas(recorder)
      ..drawRRect(
        RRect.fromRectAndRadius(square, const Radius.circular(48)),
        color,
      )
      ..drawOval(const Rect.fromLTWH(30, 55, 140, 90), white)
      ..drawCircle(square.center, 28, color);
    return ImageInfo(image: await recorder.endRecording().toImage(200, 200));
  }
}

Widget _buildPlayground(BuildContext context) {
  final bool hasLogo = context.knobs.boolean(label: 'logo');
  return OhmyuiQrCode(
    context.knobs.string(label: 'value', initialValue: _website),
    errorCorrection: enumKnob(
      context,
      'errorCorrection',
      OhmyuiQrCodeErrorCorrection.values,
      initial: OhmyuiQrCodeErrorCorrection.medium,
    ),
    variant: enumKnob(context, 'variant', OhmyuiQrCodeVariant.values),
    colored: enumKnob(
      context,
      'colored',
      OhmyuiQrCodeColored.values,
      initial: OhmyuiQrCodeColored.eyes,
    ),
    moduleShape: enumKnob(
      context,
      'moduleShape',
      OhmyuiQrCodeModuleShape.values,
    ),
    eyeShape: enumKnob(
      context,
      'eyeShape',
      OhmyuiQrCodeEyeShape.values,
      initial: OhmyuiQrCodeEyeShape.rounded,
    ),
    size: enumKnob(
      context,
      'size',
      OhmyuiQrCodeSize.values,
      initial: OhmyuiQrCodeSize.md,
    ),
    framed: context.knobs.boolean(label: 'framed', initialValue: true),
    caption: context.knobs.string(label: 'caption', initialValue: 'Scan me'),
    logo: hasLogo ? const _Logo() : null,
    logoSize: context.knobs.double.slider(
      label: 'logoSize',
      initialValue: 0.2,
      min: 0.1,
      max: 0.3,
    ),
  );
}
