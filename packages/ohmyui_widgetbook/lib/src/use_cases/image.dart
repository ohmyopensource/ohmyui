// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file image.dart
// @description Use cases of OhmyuiImage.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../landscape.dart';
import '../showcase.dart';

/// Use cases of the image.
final WidgetbookComponent imageComponent = WidgetbookComponent(
  name: 'Image',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiImageShape shape in OhmyuiImageShape.values)
          shape.name: OhmyuiImage(
            image: const Landscape(),
            semanticLabel: _label,
            shape: shape,
            ratio: 1,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Ratios',
      child: const Showcase(width: 240, <String, Widget>{
        '1 / 1': _Example(ratio: 1),
        '4 / 3': _Example(ratio: 4 / 3),
        '16 / 9': _Example(ratio: 16 / 9),
        '3 / 4': _Example(ratio: 3 / 4),
        'of the image': _Example(ratio: null),
        'contain': _Example(ratio: 1, fit: .contain),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shadows',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiImageShadow shadow in OhmyuiImageShadow.values)
          shadow.name: OhmyuiImage(
            image: const Landscape(),
            semanticLabel: _label,
            shadow: shadow,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'loading': OhmyuiImage(image: _Endless(), semanticLabel: _label),
        'unavailable': OhmyuiImage(image: null, semanticLabel: _label),
        'caption': OhmyuiImage(
          image: Landscape(),
          semanticLabel: _label,
          caption: 'The hills around the campus',
          bordered: true,
        ),
      }),
    ),
  ],
);

const String _label = 'Hills under the sun';

Widget _buildPlayground(BuildContext context) {
  final double ratio = context.knobs.double.slider(
    label: 'ratio',
    initialValue: 16 / 9,
    min: 0.5,
    max: 2.5,
  );
  return SizedBox(
    width: 480,
    child: OhmyuiImage(
      image: context.knobs.boolean(label: 'image', initialValue: true)
          ? const Landscape()
          : null,
      semanticLabel: _label,
      caption: context.knobs.string(label: 'caption'),
      shape: enumKnob(
        context,
        'shape',
        OhmyuiImageShape.values,
        initial: OhmyuiImageShape.rounded,
      ),
      ratio: context.knobs.boolean(label: 'ratio of the image') ? null : ratio,
      fit: enumKnob(context, 'fit', BoxFit.values, initial: BoxFit.cover),
      shadow: enumKnob(context, 'shadow', OhmyuiImageShadow.values),
      bordered: context.knobs.boolean(label: 'bordered'),
    ),
  );
}

class _Example extends StatelessWidget {
  const _Example({required this.ratio, this.fit = BoxFit.cover});

  final double? ratio;
  final BoxFit fit;

  @override
  Widget build(BuildContext context) {
    return OhmyuiImage(
      image: const Landscape(),
      semanticLabel: _label,
      ratio: ratio,
      fit: fit,
    );
  }
}

/// Image that never ends to load.
class _Endless extends ImageProvider<_Endless> {
  const _Endless();

  @override
  Future<_Endless> obtainKey(ImageConfiguration configuration) =>
      Future<_Endless>.value(this);

  @override
  ImageStreamCompleter loadImage(_Endless key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(Completer<ImageInfo>().future);
}
