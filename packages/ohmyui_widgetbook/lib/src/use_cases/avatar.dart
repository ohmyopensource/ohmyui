// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar.dart
// @description Use cases of OhmyuiAvatar.

import 'dart:convert';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the avatar.
final WidgetbookComponent avatarComponent = WidgetbookComponent(
  name: 'Avatar',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Image, initials and icon',
      child: Showcase(<String, Widget>{
        'image': OhmyuiAvatar(
          name: 'Ada Lovelace',
          size: .lg,
          image: _portrait,
        ),
        'without an image': const OhmyuiAvatar(name: 'Ada Lovelace', size: .lg),
        'without a name': const OhmyuiAvatar(size: .lg),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarSize size in OhmyuiAvatarSize.values)
          size.name: OhmyuiAvatar(
            name: 'Ada Lovelace',
            size: size,
            dotStatus: .online,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarShape shape in OhmyuiAvatarShape.values)
          shape.name: OhmyuiAvatar(
            name: 'Ada Lovelace',
            size: .lg,
            shape: shape,
            showRing: true,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarVariant variant in OhmyuiAvatarVariant.values)
          variant.name: OhmyuiAvatar(
            name: 'Ada Lovelace',
            variant: variant,
            showRing: true,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Rings',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarRingSize size in OhmyuiAvatarRingSize.values)
          size.name: OhmyuiAvatar(
            name: 'Ada Lovelace',
            size: .lg,
            showRing: true,
            ringSize: size,
          ),
        'without the space': const OhmyuiAvatar(
          name: 'Ada Lovelace',
          size: .lg,
          showRing: true,
          ringGap: false,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Presence',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarDotStatus status in OhmyuiAvatarDotStatus.values)
          status.name: OhmyuiAvatar(
            name: 'Ada Lovelace',
            size: .lg,
            dotStatus: status,
          ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiAvatar(
    name: context.knobs.string(label: 'name', initialValue: 'Ada Lovelace'),
    image: context.knobs.boolean(label: 'image') ? _portrait : null,
    size: enumKnob(
      context,
      'size',
      OhmyuiAvatarSize.values,
      initial: OhmyuiAvatarSize.xl,
    ),
    shape: enumKnob(context, 'shape', OhmyuiAvatarShape.values),
    variant: enumKnob(context, 'variant', OhmyuiAvatarVariant.values),
    dotStatus: enumKnob(context, 'dotStatus', OhmyuiAvatarDotStatus.values),
    showRing: context.knobs.boolean(label: 'showRing'),
    ringSize: enumKnob(
      context,
      'ringSize',
      OhmyuiAvatarRingSize.values,
      initial: OhmyuiAvatarRingSize.md,
    ),
    ringGap: context.knobs.boolean(label: 'ringGap', initialValue: true),
    onPressed: context.knobs.boolean(label: 'onPressed') ? () {} : null,
  );
}

/// Drawing of a person, 64 pixels wide.
final ImageProvider<Object> _portrait = MemoryImage(
  base64Decode(
    'iVBORw0KGgoAAAANSUhEUgAAAEAAAABABAMAAABYR2ztAAAAGFBMVEXU5vDP4+/O4u+11u'
    'lrsNhcqNRbqNRVpdNTf6QCAAAB9klEQVR42u2Uy24TMRSGzxkidSxVY3uCyq5JGmBTCaQk'
    'CypgQ3mIPmaXXXXXHUTwAJkkRWhEqsbjgCoPQjGLXGxPTlJ1UVbMyuP55lz+c0EJu58I/g'
    'P/CKiFrxIA1A5AZgBwpLYCmLUlV/1WsQXAea/dhLm8bBY0wK9Ppxlg7/bau3zCnAHz/o4x'
    'FuedvjBkmj9fSQAA+e01bYG/gBgAAPZaFzFhAWeN1XHWEJQLvbrGGSelRncUFJA4fWw6pn'
    'RI9epHnjxSP8zXoeGIAvRwnZyeckoor4SWFMrqtegFWYuD2rIWlp+TQGnelItSDBTdD/m+'
    'ZQCgDq+YoQB4pt/mxpijz1/pfoDf38uulPLTZdPQPWlbfRBgB6nf1RgsMTFEXqQWtgIgrR'
    'bhZOFD1yCKnYAUtqjYjMLZHUk5zwIrfpoi60rkhRpoGhDjXlcoaFsxmFlCScy7p3e5Mao4'
    'jqeuGA7gzz8MGWOMsbwOX+INACfv1DJ+po5/RaaaRdJL1vnJ4cdR1QJOzn64kd67eVqaEO'
    'AvrScQug2wBHBygrGv+E0NjR+DlY1KEVIdBMnb4/B70il8F1h2IA6rWv5Z+Igq28VNovBd'
    '8GC5Lq7qYw+wdV0FbDMIUmz2GnIHBGvNbUXh+kE3NlyAvncFCQ/Ae9reEjGCjTQAwF+K2Z'
    'ofoCyjgAAAAABJRU5ErkJggg==',
  ),
);
