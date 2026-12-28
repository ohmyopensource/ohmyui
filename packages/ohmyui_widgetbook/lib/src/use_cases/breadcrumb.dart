// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file breadcrumb.dart
// @description Use cases of OhmyuiBreadcrumb.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the breadcrumb.
final WidgetbookComponent breadcrumbComponent = WidgetbookComponent(
  name: 'Breadcrumb',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiBreadcrumbAppearance appearance
            in OhmyuiBreadcrumbAppearance.values)
          appearance.name: OhmyuiBreadcrumb(
            items: _path,
            appearance: appearance,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiBreadcrumbVariant variant
            in OhmyuiBreadcrumbVariant.values)
          variant.name: OhmyuiBreadcrumb(
            items: _path,
            appearance: .soft,
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiBreadcrumbSize size in OhmyuiBreadcrumbSize.values)
          size.name: OhmyuiBreadcrumb(items: _path, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Separators',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiBreadcrumbSeparator separator
            in OhmyuiBreadcrumbSeparator.values)
          separator.name: OhmyuiBreadcrumb(items: _path, separator: separator),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Long path',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiBreadcrumbAppearance appearance
            in OhmyuiBreadcrumbAppearance.values)
          appearance.name: OhmyuiBreadcrumb(
            items: _longPath,
            appearance: appearance,
            maxItems: 4,
          ),
      }),
    ),
  ],
);

const List<OhmyuiBreadcrumbItem> _path = <OhmyuiBreadcrumbItem>[
  OhmyuiBreadcrumbItem(
    label: 'Home',
    href: '/',
    icon: Icon(OhmyuiIcons.house),
    iconOnly: true,
  ),
  OhmyuiBreadcrumbItem(label: 'Courses', href: '/courses'),
  OhmyuiBreadcrumbItem(label: 'Algorithms', href: '/courses/algorithms'),
  OhmyuiBreadcrumbItem(label: 'Exams'),
];

const List<OhmyuiBreadcrumbItem> _longPath = <OhmyuiBreadcrumbItem>[
  OhmyuiBreadcrumbItem(label: 'Home', href: '/'),
  OhmyuiBreadcrumbItem(label: 'Departments', href: '/departments'),
  OhmyuiBreadcrumbItem(label: 'Biosciences', href: '/departments/bio'),
  OhmyuiBreadcrumbItem(label: 'Courses', href: '/departments/bio/courses'),
  OhmyuiBreadcrumbItem(label: 'Genetics', href: '/departments/bio/courses/1'),
  OhmyuiBreadcrumbItem(label: 'Notes'),
];

Widget _buildPlayground(BuildContext context) {
  return OhmyuiBreadcrumb(
    items: _longPath,
    variant: enumKnob(context, 'variant', OhmyuiBreadcrumbVariant.values),
    appearance: enumKnob(
      context,
      'appearance',
      OhmyuiBreadcrumbAppearance.values,
    ),
    size: enumKnob(
      context,
      'size',
      OhmyuiBreadcrumbSize.values,
      initial: OhmyuiBreadcrumbSize.md,
    ),
    separator: enumKnob(context, 'separator', OhmyuiBreadcrumbSeparator.values),
    maxItems: context.knobs.int.slider(
      label: 'maxItems',
      initialValue: 4,
      min: 0,
      max: 6,
    ),
    itemsBeforeCollapse: context.knobs.int.slider(
      label: 'itemsBeforeCollapse',
      initialValue: 1,
      min: 0,
      max: 3,
    ),
    itemsAfterCollapse: context.knobs.int.slider(
      label: 'itemsAfterCollapse',
      initialValue: 2,
      min: 1,
      max: 3,
    ),
  );
}
