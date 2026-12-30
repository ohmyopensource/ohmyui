// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast.dart
// @description Use cases of ohmyuiToast. The OhmyuiToastContainer is around the
// catalog, in main.dart.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the toasts.
final WidgetbookComponent toastComponent = WidgetbookComponent(
  name: 'Toast',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase(
      name: 'Variants',
      builder: (BuildContext context) => Showcase(<String, Widget>{
        for (final OhmyuiToastVariant variant in OhmyuiToastVariant.values)
          variant.name: _ShowButton(
            onPressed: () => ohmyuiToast.show(
              'Your exam plan is up to date.',
              variant: variant,
              title: 'Exam plan',
            ),
          ),
      }),
    ),
    WidgetbookUseCase(
      name: 'Positions',
      builder: (BuildContext context) => Showcase(<String, Widget>{
        for (final OhmyuiToastPosition position in OhmyuiToastPosition.values)
          position.name: _ShowButton(
            onPressed: () => ohmyuiToast.info(
              'The enrollment closes tomorrow.',
              position: position,
            ),
          ),
      }),
    ),
    WidgetbookUseCase(
      name: 'With an action',
      builder: (BuildContext context) => _ShowButton(
        onPressed: () => ohmyuiToast.show(
          'The exam is not in your plan any more.',
          action: OhmyuiToastAction(
            label: 'Undo',
            onPressed: () => ohmyuiToast.success('The exam is back.'),
          ),
        ),
      ),
    ),
    WidgetbookUseCase(
      name: 'Until it is closed',
      builder: (BuildContext context) => Wrap(
        spacing: OhmyuiTokens.spacing2,
        runSpacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          _ShowButton(
            onPressed: () => ohmyuiToast.warning(
              'You are offline.',
              duration: Duration.zero,
            ),
          ),
          SizedBox(
            width: 160,
            child: OhmyuiButton(
              label: 'Close all',
              variant: .outline,
              onPressed: ohmyuiToast.dismissAll,
            ),
          ),
        ],
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  final String message = context.knobs.string(
    label: 'message',
    initialValue: 'Your exam plan is saved.',
  );
  final String title = context.knobs.string(label: 'title');
  final OhmyuiToastVariant variant = enumKnob(
    context,
    'variant',
    OhmyuiToastVariant.values,
  );
  final OhmyuiToastPosition position = enumKnob(
    context,
    'position',
    OhmyuiToastPosition.values,
    initial: OhmyuiToastPosition.topEnd,
  );
  final double seconds = context.knobs.double.slider(
    label: 'duration, in seconds',
    initialValue: 4,
    min: 0,
    max: 10,
  );
  final bool dismissible = context.knobs.boolean(
    label: 'dismissible',
    initialValue: true,
  );
  final bool hasAction = context.knobs.boolean(label: 'action');
  return _ShowButton(
    onPressed: () => ohmyuiToast.show(
      message,
      title: title,
      variant: variant,
      position: position,
      duration: Duration(milliseconds: (seconds * 1000).round()),
      dismissible: dismissible,
      action: hasAction
          ? OhmyuiToastAction(label: 'Undo', onPressed: () {})
          : null,
    ),
  );
}

class _ShowButton extends StatelessWidget {
  const _ShowButton({required this.onPressed});

  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 160,
      child: OhmyuiButton(label: 'Show the toast', onPressed: onPressed),
    );
  }
}
