// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox.dart
// @description Use cases of showOhmyuiLightbox.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../landscape.dart';

/// Use cases of the lightbox.
final WidgetbookComponent lightboxComponent = WidgetbookComponent(
  name: 'Lightbox',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'One image',
      child: _Gallery(images: _photos.sublist(0, 1)),
    ),
    WidgetbookUseCase.child(
      name: 'Image not available',
      child: _Gallery(
        images: <OhmyuiLightboxImage>[
          const OhmyuiLightboxImage(
            image: AssetImage('missing.png'),
            semanticLabel: 'Lecture hall',
          ),
          ..._photos,
        ],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Without thumbnails and zoom',
      child: _Gallery(
        images: _photos,
        loop: false,
        showThumbnails: false,
        zoomable: false,
      ),
    ),
  ],
);

const List<(String, String)> _descriptions = <(String, String)>[
  ('Hills in the morning', 'The hills around the campus, seen from the roof'),
  ('Hills at sunset', ''),
  ('Hills under the moon', 'The night of the summer party'),
  ('Hills in the fog', ''),
  ('Hills in autumn', 'The first day of lessons'),
];

final List<OhmyuiLightboxImage> _photos = <OhmyuiLightboxImage>[
  for (final (int index, (String description, String caption))
      in _descriptions.indexed)
    OhmyuiLightboxImage(
      image: Landscape(index),
      semanticLabel: description,
      caption: caption,
    ),
];

Widget _buildPlayground(BuildContext context) {
  return _Gallery(
    images: _photos,
    loop: context.knobs.boolean(label: 'loop', initialValue: true),
    showThumbnails: context.knobs.boolean(
      label: 'showThumbnails',
      initialValue: true,
    ),
    zoomable: context.knobs.boolean(label: 'zoomable', initialValue: true),
    maxZoom: context.knobs.double.slider(
      label: 'maxZoom',
      initialValue: 4,
      min: 1.5,
      max: 8,
    ),
  );
}

/// Images that open in the lightbox.
class _Gallery extends StatelessWidget {
  const _Gallery({
    required this.images,
    this.loop = true,
    this.showThumbnails = true,
    this.zoomable = true,
    this.maxZoom = 4,
  });

  final List<OhmyuiLightboxImage> images;
  final bool loop;
  final bool showThumbnails;
  final bool zoomable;
  final double maxZoom;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: OhmyuiTokens.spacing2,
      runSpacing: OhmyuiTokens.spacing2,
      children: <Widget>[
        for (final (int index, OhmyuiLightboxImage image) in images.indexed)
          Semantics(
            button: true,
            label: 'Open ${image.semanticLabel}',
            child: GestureDetector(
              onTap: () => showOhmyuiLightbox(
                context: context,
                images: images,
                initialIndex: index,
                semanticLabel: 'Campus photos',
                loop: loop,
                showThumbnails: showThumbnails,
                zoomable: zoomable,
                maxZoom: maxZoom,
              ),
              child: SizedBox(
                width: 150,
                child: OhmyuiImage(image: image.image, ratio: 3 / 2),
              ),
            ),
          ),
      ],
    );
  }
}
