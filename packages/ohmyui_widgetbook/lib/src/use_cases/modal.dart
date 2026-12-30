// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file modal.dart
// @description Use cases of showOhmyuiModal. The Viewport addon shows the modal
// of a phone, at the bottom of the screen.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the modal.
final WidgetbookComponent modalComponent = WidgetbookComponent(
  name: 'Modal',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase(
      name: 'Types',
      builder: (BuildContext context) => Showcase(<String, Widget>{
        for (final OhmyuiModalType type in OhmyuiModalType.values)
          type.name: _OpenButton(
            onPressed: (BuildContext context) => showOhmyuiModal<void>(
              context: context,
              type: type,
              title: 'Enroll in the exam',
              subtitle: 'Mathematics, 9 credits',
              builder: _buildBody,
            ),
          ),
      }),
    ),
    WidgetbookUseCase(
      name: 'Form',
      builder: (BuildContext context) => _OpenButton(
        onPressed: (BuildContext context) => showOhmyuiModal<void>(
          context: context,
          size: .sm,
          title: 'Contact the office',
          confirmLabel: 'Send',
          builder: (BuildContext context) => const Column(
            spacing: OhmyuiTokens.spacing4,
            children: <Widget>[
              OhmyuiInput(label: 'Subject'),
              OhmyuiInput(label: 'Message', type: .textarea),
            ],
          ),
        ),
      ),
    ),
    WidgetbookUseCase(
      name: 'Long content',
      builder: (BuildContext context) => _OpenButton(
        onPressed: (BuildContext context) => showOhmyuiModal<void>(
          context: context,
          title: 'Rules of the exams',
          confirmLabel: 'Accept',
          builder: (BuildContext context) => OhmyuiText(
            List<String>.filled(
              30,
              'Bring a document and arrive ten minutes before the exam.',
            ).join(' '),
          ),
        ),
      ),
    ),
  ],
);

Widget _buildBody(BuildContext context) =>
    const OhmyuiText('The enrollment closes two days before the exam.');

Widget _buildPlayground(BuildContext context) {
  final OhmyuiModalType type = enumKnob(
    context,
    'type',
    OhmyuiModalType.values,
  );
  final OhmyuiModalSize size = enumKnob(
    context,
    'size',
    OhmyuiModalSize.values,
    initial: OhmyuiModalSize.md,
  );
  final String title = context.knobs.string(
    label: 'title',
    initialValue: 'Withdraw from the exam?',
  );
  final String subtitle = context.knobs.string(label: 'subtitle');
  final String confirmLabel = context.knobs.string(
    label: 'confirmLabel',
    initialValue: 'Withdraw',
  );
  final bool showCloseButton = context.knobs.boolean(
    label: 'showCloseButton',
    initialValue: true,
  );
  final bool closeOnBackdrop = context.knobs.boolean(
    label: 'closeOnBackdrop',
    initialValue: true,
  );
  final bool persistent = context.knobs.boolean(label: 'persistent');
  return _OpenButton(
    onPressed: (BuildContext context) => showOhmyuiModal<void>(
      context: context,
      type: type,
      size: size,
      title: title,
      subtitle: subtitle,
      confirmLabel: confirmLabel,
      confirmVariant: .error,
      showCloseButton: showCloseButton,
      closeOnBackdrop: closeOnBackdrop,
      persistent: persistent,
      builder: _buildBody,
    ),
  );
}

/// Button that opens a modal.
class _OpenButton extends StatelessWidget {
  const _OpenButton({required this.onPressed});

  final void Function(BuildContext context) onPressed;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 160,
      child: OhmyuiButton(label: 'Open', onPressed: () => onPressed(context)),
    );
  }
}
