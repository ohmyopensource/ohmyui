// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file button.dart
// @description Use cases of OhmyuiButton.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the button.
final WidgetbookComponent buttonComponent = WidgetbookComponent(
  name: 'Button',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 180, <String, Widget>{
        for (final OhmyuiButtonVariant variant in OhmyuiButtonVariant.values)
          variant.name: OhmyuiButton(
            label: 'Save',
            variant: variant,
            onPressed: () {},
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 180, <String, Widget>{
        for (final OhmyuiButtonSize size in OhmyuiButtonSize.values)
          size.name: OhmyuiButton(label: 'Save', size: size, onPressed: () {}),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Rounded',
      child: Showcase(width: 180, <String, Widget>{
        for (final OhmyuiButtonRounded rounded in OhmyuiButtonRounded.values)
          rounded.name: OhmyuiButton(
            label: 'Save',
            rounded: rounded,
            onPressed: () {},
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Icons',
      child: Showcase(width: 180, <String, Widget>{
        'start': OhmyuiButton(
          label: 'Add item',
          icon: const Icon(OhmyuiIcons.plus),
          onPressed: () {},
        ),
        'end': OhmyuiButton(
          label: 'Download',
          variant: .outline,
          icon: const Icon(OhmyuiIcons.download),
          iconPosition: .end,
          onPressed: () {},
        ),
        'iconOnly': OhmyuiButton(
          semanticLabel: 'Delete',
          variant: .error,
          icon: const Icon(OhmyuiIcons.trash),
          iconOnly: true,
          onPressed: () {},
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: Showcase(width: 180, <String, Widget>{
        'disabled': const OhmyuiButton(label: 'Save', onPressed: null),
        'loading': OhmyuiButton(
          label: 'Saving...',
          loading: true,
          onPressed: () {},
        ),
        'succeeded, filled': OhmyuiButton(
          label: 'Save',
          succeeded: true,
          succeededLabel: 'Saved!',
          onPressed: () {},
        ),
        'succeeded, ghost': OhmyuiButton(
          label: 'Save',
          succeeded: true,
          succeededLabel: 'Saved!',
          succeededStyle: .ghost,
          onPressed: () {},
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'From loading to succeeded',
      child: const SizedBox(width: 180, child: _SaveButton()),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  final String label = context.knobs.string(
    label: 'label',
    initialValue: 'Click me',
  );
  final bool hasIcon = context.knobs.boolean(label: 'icon');
  return SizedBox(
    width: context.knobs.double.slider(
      label: 'width of the container',
      initialValue: 240,
      min: 120,
      max: 600,
    ),
    child: OhmyuiButton(
      label: label,
      variant: enumKnob(context, 'variant', OhmyuiButtonVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiButtonSize.values,
        initial: OhmyuiButtonSize.md,
      ),
      rounded: enumKnob(
        context,
        'rounded',
        OhmyuiButtonRounded.values,
        initial: OhmyuiButtonRounded.md,
      ),
      icon: hasIcon ? const Icon(OhmyuiIcons.plus) : null,
      iconPosition: enumKnob(
        context,
        'iconPosition',
        OhmyuiButtonIconPosition.values,
      ),
      iconOnly: context.knobs.boolean(label: 'iconOnly') && hasIcon,
      disabled: context.knobs.boolean(label: 'disabled'),
      loading: context.knobs.boolean(label: 'loading'),
      succeeded: context.knobs.boolean(label: 'succeeded'),
      succeededStyle: enumKnob(
        context,
        'succeededStyle',
        OhmyuiButtonSucceededStyle.values,
      ),
      succeededLabel: context.knobs.string(label: 'succeededLabel'),
      semanticLabel: label == '' ? 'Button' : '',
      onPressed: () {},
    ),
  );
}

/// Button that saves for a moment, tells that it saved and starts again.
class _SaveButton extends StatefulWidget {
  const _SaveButton();

  @override
  State<_SaveButton> createState() => _SaveButtonState();
}

class _SaveButtonState extends State<_SaveButton> {
  bool _loading = false;
  bool _succeeded = false;

  Future<void> _save() async {
    setState(() => _loading = true);
    await Future<void>.delayed(const Duration(milliseconds: 1500));
    if (!mounted) return;
    setState(() {
      _loading = false;
      _succeeded = true;
    });
    await Future<void>.delayed(const Duration(milliseconds: 1500));
    if (!mounted) return;
    setState(() => _succeeded = false);
  }

  @override
  Widget build(BuildContext context) {
    return OhmyuiButton(
      label: 'Save',
      icon: const Icon(OhmyuiIcons.save),
      loading: _loading,
      succeeded: _succeeded,
      succeededLabel: 'Saved!',
      onPressed: _save,
    );
  }
}
