// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file description_list.dart
// @description Use cases of OhmyuiDescriptionList.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the description list.
final WidgetbookComponent descriptionListComponent = WidgetbookComponent(
  name: 'DescriptionList',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiDescriptionListVariant variant
            in OhmyuiDescriptionListVariant.values)
          variant.name: OhmyuiDescriptionList(
            items: _student,
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 480, <String, Widget>{
        for (final OhmyuiDescriptionListSize size
            in OhmyuiDescriptionListSize.values)
          size.name: OhmyuiDescriptionList(items: _student, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Layouts',
      child: Showcase(width: 560, <String, Widget>{
        for (final OhmyuiDescriptionListLayout layout
            in OhmyuiDescriptionListLayout.values)
          layout.name: OhmyuiDescriptionList(items: _student, layout: layout),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Appearances',
      child: Showcase(width: 560, <String, Widget>{
        for (final OhmyuiDescriptionListAppearance appearance
            in OhmyuiDescriptionListAppearance.values)
          appearance.name: OhmyuiDescriptionList(
            items: _student,
            appearance: appearance,
          ),
        'striped grid': const OhmyuiDescriptionList(
          items: _student,
          layout: .grid,
          appearance: .striped,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Framed',
      child: SizedBox(
        width: 560,
        child: OhmyuiDescriptionList(
          items: _student,
          title: 'Student',
          subtitle: 'Data of the registry',
          framed: true,
          actions: <Widget>[
            OhmyuiButton(
              label: 'Edit',
              size: .sm,
              variant: .ghost,
              onPressed: () => ohmyuiToast.show('Edit'),
            ),
          ],
        ),
      ),
    ),
  ],
);

const List<OhmyuiDescription> _student = <OhmyuiDescription>[
  OhmyuiDescription(
    term: 'Name',
    value: 'Ada Lovelace',
    icon: Icon(OhmyuiIcons.user),
  ),
  OhmyuiDescription(
    term: 'Emails',
    values: <String>['ada@example.com', 'ada.lovelace@example.com'],
    icon: Icon(OhmyuiIcons.mail),
  ),
  OhmyuiDescription(
    term: 'Status',
    icon: Icon(OhmyuiIcons.graduationCap),
    child: OhmyuiBadge(label: 'Enrolled', variant: .success),
  ),
  OhmyuiDescription(term: 'Phone', icon: Icon(OhmyuiIcons.phone)),
  OhmyuiDescription(
    term: 'Notes',
    value: 'Works on the analytical engine, and on the first program.',
    icon: Icon(OhmyuiIcons.fileText),
    span: 2,
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 640,
    child: OhmyuiDescriptionList(
      items: _student,
      title: context.knobs.string(label: 'title', initialValue: 'Student'),
      subtitle: context.knobs.string(label: 'subtitle'),
      layout: enumKnob(context, 'layout', OhmyuiDescriptionListLayout.values),
      columns: context.knobs.int.slider(
        label: 'columns',
        initialValue: 2,
        min: 1,
        max: 4,
      ),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiDescriptionListAppearance.values,
        initial: OhmyuiDescriptionListAppearance.divided,
      ),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiDescriptionListVariant.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiDescriptionListSize.values,
        initial: OhmyuiDescriptionListSize.md,
      ),
      framed: context.knobs.boolean(label: 'framed'),
      emptyText: context.knobs.string(label: 'emptyText'),
    ),
  );
}
