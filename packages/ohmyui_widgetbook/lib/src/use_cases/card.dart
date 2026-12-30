// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card.dart
// @description Use cases of OhmyuiCard and of the ready-made cards.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

const double _width = 300;

/// Use cases of the card.
final WidgetbookComponent cardComponent = WidgetbookComponent(
  name: 'Card',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiCardVariant variant in OhmyuiCardVariant.values)
          variant.name: OhmyuiCard(
            variant: variant,
            accentBar: true,
            child: const OhmyuiText('Mathematics, 9 credits'),
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shadows',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiCardShadow shadow in OhmyuiCardShadow.values)
          shadow.name: OhmyuiCard(
            shadow: shadow,
            child: const OhmyuiText('Mathematics, 9 credits'),
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Button and links',
      child: Showcase(width: _width, <String, Widget>{
        'button': OhmyuiCard(
          onPressed: () {},
          child: const OhmyuiText('Enroll in the exam'),
        ),
        'link': const OhmyuiCard(
          variant: .primary,
          href: '/exams',
          child: OhmyuiText('Exam calendar'),
        ),
        'external link': const OhmyuiCard(
          variant: .secondary,
          href: 'https://github.com/ohmyopensource',
          linkMode: .external,
          child: OhmyuiText('OhMyOpenSource!'),
        ),
        'only hoverable': const OhmyuiCard(
          hoverable: true,
          child: OhmyuiText('It rises under the mouse'),
        ),
      }),
    ),
  ],
);

/// Use cases of the card with an icon above the texts.
final WidgetbookComponent cardSimpleComponent = _component(
  'CardSimple',
  (OhmyuiCardVariant variant) => OhmyuiCardSimple(
    icon: const Icon(OhmyuiIcons.bookOpen),
    title: 'Exam plan',
    body: 'Choose the exams of the year and keep the plan up to date.',
    variant: variant,
  ),
  <String, Widget>{
    'with a button': OhmyuiCardSimple(
      icon: const Icon(OhmyuiIcons.bookOpen),
      title: 'Exam plan',
      body: 'You have not chosen your exams yet.',
      child: OhmyuiButton(label: 'Choose', size: .sm, onPressed: () {}),
    ),
  },
);

/// Use cases of the card with an icon next to the texts.
final WidgetbookComponent cardMinimalComponent = _component(
  'CardMinimal',
  (OhmyuiCardVariant variant) => OhmyuiCardMinimal(
    icon: const Icon(OhmyuiIcons.graduationCap),
    title: 'Degree',
    subtitle: 'Computer science',
    variant: variant,
  ),
);

/// Use cases of the card for one figure.
final WidgetbookComponent cardStatComponent = _component(
  'CardStat',
  (OhmyuiCardVariant variant) => OhmyuiCardStat(
    icon: const Icon(OhmyuiIcons.trophy),
    value: '28.4',
    suffix: '/30',
    label: 'Average',
    trend: const OhmyuiCardStatTrend(direction: .up, value: '+0.3'),
    variant: variant,
  ),
  const <String, Widget>{
    'down': OhmyuiCardStat(
      value: '1,250',
      prefix: '€',
      label: 'Fees to pay',
      trend: .new(direction: .down, value: '-20%'),
    ),
    'the same': OhmyuiCardStat(
      value: '96',
      suffix: 'credits',
      label: 'Earned so far',
      trend: .new(direction: .neutral, value: 'As last month'),
    ),
  },
);

/// Use cases of the card for a state.
final WidgetbookComponent cardStatusComponent = WidgetbookComponent(
  name: 'CardStatus',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiCardStatusVariant variant
            in OhmyuiCardStatusVariant.values)
          variant.name: OhmyuiCardStatus(
            variant: variant,
            title: 'Enrollment',
            description: 'The window closes on 31 January.',
          ),
      }),
    ),
  ],
);

/// Use cases of the card that leads to another place.
final WidgetbookComponent cardNavComponent = _component(
  'CardNav',
  (OhmyuiCardVariant variant) => OhmyuiCardNav(
    icon: const Icon(OhmyuiIcons.settings),
    title: 'Settings',
    subtitle: 'Language and theme',
    href: '/settings',
    variant: variant,
  ),
);

/// Use cases of the card for a review.
final WidgetbookComponent cardReviewComponent = WidgetbookComponent(
  name: 'CardReview',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(
      name: 'Playground',
      builder: (BuildContext context) => SizedBox(
        width: _width,
        child: OhmyuiCardReview(
          rating: context.knobs.double.slider(
            label: 'rating',
            initialValue: 4.5,
            max: 5,
            divisions: 10,
          ),
          body: context.knobs.string(
            label: 'body',
            initialValue: 'Clear lessons and a lot of practice.',
          ),
          reviewer: const OhmyuiCardReviewer(
            name: 'Ada Lovelace',
            detail: 'Computer science',
          ),
          verified: context.knobs.boolean(label: 'verified'),
          showRatingNumber: context.knobs.boolean(
            label: 'showRatingNumber',
            initialValue: true,
          ),
        ),
      ),
    ),
  ],
);

/// Use cases of the card for a member of a team.
final WidgetbookComponent cardTeamComponent = WidgetbookComponent(
  name: 'CardTeam',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase.child(
      name: 'Team',
      child: const Showcase(width: _width, <String, Widget>{
        'with a description': OhmyuiCardTeam(
          member: .new(name: 'Grace Hopper', role: 'Compiler engineer'),
          description: 'She wrote the first compiler.',
        ),
        'with a link': OhmyuiCardTeam(
          member: .new(name: 'Ada Lovelace', role: 'Mathematician'),
          child: OhmyuiLink(label: 'Profile', href: '/team/ada'),
        ),
      }),
    ),
  ],
);

/// Use cases of a ready-made card: its variants and other [examples].
WidgetbookComponent _component(
  String name,
  Widget Function(OhmyuiCardVariant variant) build, [
  Map<String, Widget> examples = const <String, Widget>{},
]) {
  return WidgetbookComponent(
    name: name,
    useCases: <WidgetbookUseCase>[
      WidgetbookUseCase.child(
        name: 'Variants',
        child: Showcase(width: _width, <String, Widget>{
          for (final OhmyuiCardVariant variant in OhmyuiCardVariant.values)
            variant.name: build(variant),
        }),
      ),
      if (examples.isNotEmpty)
        WidgetbookUseCase.child(
          name: 'Other examples',
          child: Showcase(width: _width, examples),
        ),
    ],
  );
}

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: _width,
    child: OhmyuiCard(
      variant: enumKnob(context, 'variant', OhmyuiCardVariant.values),
      padding: enumKnob(
        context,
        'padding',
        OhmyuiCardPadding.values,
        initial: OhmyuiCardPadding.md,
      ),
      shadow: enumKnob(
        context,
        'shadow',
        OhmyuiCardShadow.values,
        initial: OhmyuiCardShadow.md,
      ),
      radius: enumKnob(
        context,
        'radius',
        OhmyuiCardRadius.values,
        initial: OhmyuiCardRadius.md,
      ),
      bordered: context.knobs.boolean(label: 'bordered', initialValue: true),
      accentBar: context.knobs.boolean(label: 'accentBar'),
      hoverable: context.knobs.boolean(label: 'hoverable'),
      onPressed: context.knobs.boolean(label: 'onPressed') ? () {} : null,
      child: const OhmyuiText('Mathematics, 9 credits'),
    ),
  );
}
