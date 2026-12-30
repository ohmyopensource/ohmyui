// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file stepper.dart
// @description Use cases of OhmyuiStepper.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the stepper.
final WidgetbookComponent stepperComponent = WidgetbookComponent(
  name: 'Stepper',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Labels',
      child: Showcase(width: 640, <String, Widget>{
        for (final OhmyuiStepperLabelPosition position
            in OhmyuiStepperLabelPosition.values)
          position.name: _Example(labelPosition: position),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Vertical',
      child: const SizedBox(
        width: 360,
        child: _Example(orientation: Axis.vertical),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Phone',
      child: const SizedBox(width: 280, child: _Example()),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 640, <String, Widget>{
        for (final OhmyuiStepperVariant variant in OhmyuiStepperVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 640, <String, Widget>{
        for (final OhmyuiStepperSize size in OhmyuiStepperSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const SizedBox(
        width: 640,
        child: _Example(
          showNavigation: false,
          steps: <OhmyuiStep>[
            OhmyuiStep(label: 'Data', completed: true),
            OhmyuiStep(
              label: 'Papers',
              errorMessage: 'One is missing',
              icon: Icon(OhmyuiIcons.fileText),
            ),
            OhmyuiStep(label: 'Fees', icon: Icon(OhmyuiIcons.creditCard)),
          ],
        ),
      ),
    ),
  ],
);

const List<OhmyuiStep> _enrollment = <OhmyuiStep>[
  OhmyuiStep(
    label: 'Data',
    child: OhmyuiInput(label: 'Full name'),
  ),
  OhmyuiStep(
    label: 'Papers',
    description: 'As a PDF',
    optional: true,
    child: Text('You can add them after the enrollment too.'),
  ),
  OhmyuiStep(label: 'Summary', child: Text('Check the data, then send it.')),
];

Widget _buildPlayground(BuildContext context) {
  final bool isVertical = context.knobs.boolean(label: 'vertical');
  return ConstrainedBox(
    constraints: const BoxConstraints(maxWidth: 640),
    child: _Example(
      linear: context.knobs.boolean(label: 'linear'),
      orientation: isVertical ? Axis.vertical : Axis.horizontal,
      labelPosition: enumKnob(
        context,
        'labelPosition',
        OhmyuiStepperLabelPosition.values,
      ),
      variant: enumKnob(context, 'variant', OhmyuiStepperVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiStepperSize.values,
        initial: OhmyuiStepperSize.md,
      ),
      showNavigation: context.knobs.boolean(
        label: 'showNavigation',
        initialValue: true,
      ),
    ),
  );
}

/// Stepper that keeps the active step, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.steps = _enrollment,
    this.linear = false,
    this.orientation = Axis.horizontal,
    this.labelPosition = OhmyuiStepperLabelPosition.end,
    this.variant = OhmyuiStepperVariant.primary,
    this.size = OhmyuiStepperSize.md,
    this.showNavigation = true,
  });

  final List<OhmyuiStep> steps;
  final bool linear;
  final Axis orientation;
  final OhmyuiStepperLabelPosition labelPosition;
  final OhmyuiStepperVariant variant;
  final OhmyuiStepperSize size;
  final bool showNavigation;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  int _step = 1;

  @override
  Widget build(BuildContext context) {
    return OhmyuiStepper(
      steps: widget.steps,
      activeIndex: _step,
      linear: widget.linear,
      orientation: widget.orientation,
      labelPosition: widget.labelPosition,
      variant: widget.variant,
      size: widget.size,
      showNavigation: widget.showNavigation,
      onChanged: (int index) => setState(() => _step = index),
      onFinished: () => ohmyuiToast.success('The enrollment is sent.'),
    );
  }
}
