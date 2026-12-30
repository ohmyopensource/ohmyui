// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file alert.dart
// @description Use cases of OhmyuiAlert.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the alert.
final WidgetbookComponent alertComponent = WidgetbookComponent(
  name: 'Alert',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    for (final OhmyuiAlertAppearance appearance in OhmyuiAlertAppearance.values)
      WidgetbookUseCase.child(
        name: 'Variants, ${appearance.name}',
        child: Showcase(width: 360, <String, Widget>{
          for (final OhmyuiAlertVariant variant in OhmyuiAlertVariant.values)
            variant.name: OhmyuiAlert(
              title: 'Exam plan',
              message: _message,
              variant: variant,
              appearance: appearance,
            ),
        }),
      ),
    WidgetbookUseCase.child(
      name: 'Content',
      child: Showcase(width: 360, <String, Widget>{
        'only a message': const OhmyuiAlert(message: _message),
        'without an icon': const OhmyuiAlert(
          title: 'Exam plan',
          message: _message,
          showIcon: false,
        ),
        'other icon': const OhmyuiAlert(
          title: 'New rooms',
          message: 'The library has two more rooms.',
          variant: .primary,
          icon: Icon(OhmyuiIcons.bookOpen),
        ),
        'other content': const OhmyuiAlert(
          title: 'Before the exam',
          child: Text('Bring your student card and a document.'),
        ),
        'actions': OhmyuiAlert(
          title: 'The enrollment closes tomorrow',
          message: 'Two exams are still in your cart.',
          variant: .warning,
          actions: <Widget>[
            OhmyuiButton(label: 'Enroll', size: .sm, onPressed: () {}),
            OhmyuiButton(
              label: 'Later',
              size: .sm,
              variant: .outline,
              onPressed: () {},
            ),
          ],
          onDismissed: () {},
        ),
      }),
    ),
    WidgetbookUseCase.child(name: 'Dismissed', child: const _Dismissed()),
  ],
);

const String _message = 'Your exam plan is up to date.';

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 480,
    child: OhmyuiAlert(
      title: context.knobs.string(label: 'title', initialValue: 'Exam plan'),
      message: context.knobs.string(label: 'message', initialValue: _message),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiAlertVariant.values,
        initial: OhmyuiAlertVariant.info,
      ),
      appearance: enumKnob(context, 'appearance', OhmyuiAlertAppearance.values),
      showIcon: context.knobs.boolean(label: 'showIcon', initialValue: true),
      onDismissed: context.knobs.boolean(label: 'onDismissed') ? () {} : null,
    ),
  );
}

/// Alert that goes away with its button, as in an application.
class _Dismissed extends StatefulWidget {
  const _Dismissed();

  @override
  State<_Dismissed> createState() => _DismissedState();
}

class _DismissedState extends State<_Dismissed> {
  bool _isVisible = true;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 360,
      child: _isVisible
          ? OhmyuiAlert(
              title: 'You are offline',
              message: 'Your changes are saved on this device.',
              variant: .warning,
              onDismissed: () => setState(() => _isVisible = false),
            )
          : OhmyuiButton(
              label: 'Show the alert',
              onPressed: () => setState(() => _isVisible = true),
            ),
    );
  }
}
