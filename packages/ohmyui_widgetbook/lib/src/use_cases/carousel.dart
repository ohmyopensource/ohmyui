// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file carousel.dart
// @description Use cases of OhmyuiCarousel.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../landscape.dart';
import '../showcase.dart';

/// Use cases of the carousel.
final WidgetbookComponent carouselComponent = WidgetbookComponent(
  name: 'Carousel',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'More slides in view',
      child: SizedBox(
        width: 720,
        child: OhmyuiCarousel(
          semanticLabel: 'Courses of the first year',
          perView: 3,
          peek: 48,
          arrowPlacement: OhmyuiCarouselArrowPlacement.below,
          slides: _courseSlides,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'By itself',
      child: SizedBox(
        width: _width,
        child: OhmyuiCarousel(
          semanticLabel: _label,
          autoplay: const Duration(seconds: 4),
          slides: _placeSlides,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Position of the application',
      child: const SizedBox(width: _width, child: _PositionExample()),
    ),
    WidgetbookUseCase.child(
      name: 'Dots only',
      child: SizedBox(
        width: _width,
        child: OhmyuiCarousel(
          semanticLabel: _label,
          showArrows: false,
          slides: _placeSlides,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiCarouselVariant variant
            in OhmyuiCarouselVariant.values)
          variant.name: OhmyuiCarousel(
            semanticLabel: 'Courses, ${variant.name}',
            index: 1,
            arrowPlacement: OhmyuiCarouselArrowPlacement.below,
            variant: variant,
            slides: _courseSlides,
          ),
      }),
    ),
  ],
);

const double _width = 480;
const String _label = 'Campus places';

const List<(String, String)> _places = <(String, String)>[
  ('Library', 'Open every day until midnight during the exam session.'),
  ('Computer lab', 'Forty workstations, free to book from the portal.'),
  ('Canteen', 'Lunch from noon to three, with a menu for each week.'),
  ('Garden', 'Quiet tables in the shade, with Wi-Fi all over the lawn.'),
  ('Gym', 'Courses at a reduced price for students and staff.'),
];

const List<(String, String, int)> _courses = <(String, String, int)>[
  ('INF-01', 'Programming 1', 12),
  ('MAT-03', 'Calculus', 9),
  ('INF-04', 'Databases', 9),
  ('INF-07', 'Computer networks', 6),
  ('INF-09', 'Software engineering', 9),
  ('INF-12', 'Machine learning', 6),
  ('FIS-01', 'Physics', 6),
];

final List<OhmyuiCarouselSlide> _placeSlides = <OhmyuiCarouselSlide>[
  for (final (int index, (String name, String text)) in _places.indexed)
    OhmyuiCarouselSlide(
      label: name,
      child: _Place(index: index, name: name, text: text),
    ),
];

final List<OhmyuiCarouselSlide> _courseSlides = <OhmyuiCarouselSlide>[
  for (final (String code, String name, int credits) in _courses)
    OhmyuiCarouselSlide(
      child: OhmyuiCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing1,
          children: <Widget>[
            OhmyuiText(code, variant: .caption),
            OhmyuiText(name, variant: .h6),
            OhmyuiText('$credits credits', variant: .bodySm),
          ],
        ),
      ),
    ),
];

Widget _buildPlayground(BuildContext context) {
  final bool isAutomatic = context.knobs.boolean(label: 'autoplay');
  return SizedBox(
    width: 640,
    child: OhmyuiCarousel(
      semanticLabel: _label,
      perView: context.knobs.int.slider(
        label: 'perView',
        initialValue: 1,
        min: 1,
        max: 5,
      ),
      gap: context.knobs.double.slider(
        label: 'gap',
        initialValue: OhmyuiTokens.spacing4,
        min: 0,
        max: 48,
      ),
      peek: context.knobs.double.slider(
        label: 'peek',
        initialValue: 0,
        min: 0,
        max: 96,
      ),
      loop: context.knobs.boolean(label: 'loop'),
      autoplay: isAutomatic ? const Duration(seconds: 3) : null,
      showArrows: context.knobs.boolean(
        label: 'showArrows',
        initialValue: true,
      ),
      arrowPlacement: enumKnob(
        context,
        'arrowPlacement',
        OhmyuiCarouselArrowPlacement.values,
      ),
      showIndicators: context.knobs.boolean(
        label: 'showIndicators',
        initialValue: true,
      ),
      variant: enumKnob(context, 'variant', OhmyuiCarouselVariant.values),
      slides: _placeSlides,
    ),
  );
}

/// Place of the campus with a picture.
class _Place extends StatelessWidget {
  const _Place({required this.index, required this.name, required this.text});

  final int index;
  final String name;
  final String text;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: OhmyuiTheme.of(context).colors.neutral.shade100,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          AspectRatio(
            aspectRatio: 16 / 9,
            child: Image(
              image: Landscape(index),
              fit: BoxFit.cover,
              width: double.infinity,
              excludeFromSemantics: true,
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(OhmyuiTokens.spacing4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                OhmyuiText(name, variant: .h6),
                OhmyuiText(text, variant: .bodySm),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Carousel that follows the buttons of the application, and the opposite.
class _PositionExample extends StatefulWidget {
  const _PositionExample();

  @override
  State<_PositionExample> createState() => _PositionExampleState();
}

class _PositionExampleState extends State<_PositionExample> {
  int _index = 2;

  @override
  Widget build(BuildContext context) {
    return Column(
      spacing: OhmyuiTokens.spacing4,
      children: <Widget>[
        Wrap(
          spacing: OhmyuiTokens.spacing2,
          runSpacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            for (final (int index, (String name, _)) in _places.indexed)
              IntrinsicWidth(
                child: OhmyuiButton(
                  label: name,
                  size: .xs,
                  variant: index == _index ? .primary : .outline,
                  onPressed: () => setState(() => _index = index),
                ),
              ),
          ],
        ),
        OhmyuiCarousel(
          semanticLabel: _label,
          index: _index,
          onIndexChanged: (int index) => setState(() => _index = index),
          slides: _placeSlides,
        ),
      ],
    );
  }
}
