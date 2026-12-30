// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file stepper_test.dart
// @description Unit tests of OhmyuiStepper: the buttons and the headers, a
// linear stepper, the state of the steps and of their content, the focus, the
// layouts and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiStep> _steps = <OhmyuiStep>[
  OhmyuiStep(label: 'Course', child: Text('Choose a course')),
  OhmyuiStep(
    label: 'Papers',
    description: 'As a PDF',
    optional: true,
    child: Text('Add the papers'),
  ),
  OhmyuiStep(label: 'Summary', child: Text('Check the data')),
];

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  /// Stepper that keeps the active step, as an application does.
  Widget stepper({
    List<OhmyuiStep> steps = _steps,
    int activeIndex = 0,
    bool linear = false,
    Axis orientation = Axis.horizontal,
    OhmyuiStepperLabelPosition labelPosition = OhmyuiStepperLabelPosition.end,
    OhmyuiStepperSize size = OhmyuiStepperSize.md,
  }) => StatefulBuilder(
    builder: (BuildContext context, StateSetter setState) => OhmyuiStepper(
      steps: steps,
      activeIndex: activeIndex,
      linear: linear,
      orientation: orientation,
      labelPosition: labelPosition,
      size: size,
      onChanged: (int index) {
        events.add('open $index');
        setState(() => activeIndex = index);
      },
      onFinished: () => events.add('finished'),
      onBlocked: (int index) => events.add('blocked $index'),
    ),
  );

  Future<void> tap(WidgetTester tester, String text) async {
    await tester.tap(find.text(text));
    await tester.pumpAndSettle();
  }

  testWidgets('should move with its buttons and finish', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, stepper());
    expect(find.text('Back'), findsNothing);
    expect(find.text('Choose a course'), findsOne);
    await tap(tester, 'Next');
    expect(find.text('Choose a course'), findsNothing);
    expect(find.text('Add the papers'), findsOne);
    await tap(tester, 'Back');
    await tap(tester, 'Next');
    await tap(tester, 'Next');
    expect(find.text('Next'), findsNothing);
    await tap(tester, 'Finish');
    expect(events, <String>[
      'open 1',
      'open 0',
      'open 1',
      'open 2',
      'finished',
    ]);
    expect(
      find.semantics.byLabel('Step 1 of 3: Course, Completed'),
      isSemantics(
        label: 'Step 1 of 3: Course, Completed',
        isButton: true,
        hasTapAction: true,
      ),
    );
    expect(
      tester.getSemantics(find.text('3')),
      isSemantics(
        label: 'Step 3 of 3: Summary, Completed',
        isSelected: true,
        hasTapAction: false,
      ),
    );
  });

  testWidgets('should open a step from its header', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, stepper());
    await tap(tester, '3');
    await tap(tester, '3');
    expect(events, <String>['open 2']);
    expect(find.text('Check the data'), findsOne);
  });

  testWidgets('should open the steps in order when it is linear', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, stepper(linear: true));
    await tap(tester, '3');
    expect(events, isEmpty);
    await tap(tester, '2');
    await tap(tester, '3');
    expect(events, <String>['open 1', 'open 2']);

    events.clear();
    await pumpInApp(
      tester,
      stepper(
        linear: true,
        steps: <OhmyuiStep>[
          const OhmyuiStep(label: 'Course', completed: false),
          ..._steps.skip(1),
        ],
      ),
    );
    await tap(tester, 'Next');
    expect(events, <String>['blocked 0']);
  });

  testWidgets('should show an error in place of the description', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      stepper(
        orientation: Axis.vertical,
        steps: const <OhmyuiStep>[
          OhmyuiStep(label: 'Course'),
          OhmyuiStep(
            label: 'Papers',
            description: 'As a PDF',
            errorMessage: 'One is missing',
          ),
        ],
      ),
    );
    expect(find.text('As a PDF'), findsNothing);
    expect(find.text('One is missing'), findsOne);
    expect(find.byIcon(OhmyuiIcons.x), findsOne);
    expect(
      find.semantics.byLabel('Step 2 of 2: Papers, Error, One is missing'),
      findsOne,
    );
  });

  testWidgets('should keep the text of a field in a hidden step', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      stepper(
        steps: const <OhmyuiStep>[
          OhmyuiStep(
            label: 'Name',
            child: OhmyuiInput(label: 'Full name'),
          ),
          OhmyuiStep(label: 'End', child: Text('Done')),
        ],
      ),
    );
    await tester.enterText(find.byType(EditableText), 'Ada');
    await tap(tester, 'Next');
    expect(find.byType(EditableText), findsNothing);
    await tap(tester, 'Back');
    expect(
      tester.widget<EditableText>(find.byType(EditableText)).controller.text,
      'Ada',
    );
  });

  testWidgets('should give the focus to the new content', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          stepper(
            linear: true,
            steps: <OhmyuiStep>[
              _steps.first,
              OhmyuiStep(
                label: 'Papers',
                child: OhmyuiButton(
                  label: 'Upload',
                  onPressed: () => events.add('upload'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      // The header of the second step, then the button.
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.enter,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    expect(events, <String>['open 1', 'upload']);
  });

  testWidgets('should show the labels where there is room for them', (
    WidgetTester tester,
  ) async {
    const List<OhmyuiStep> short = <OhmyuiStep>[
      OhmyuiStep(label: 'One'),
      OhmyuiStep(label: 'Two'),
      OhmyuiStep(label: 'Six'),
    ];
    await pumpInApp(tester, stepper(steps: short, size: .xs));
    expect(find.text('Two'), findsOne);
    expect(find.text('Step 1 of 3'), findsNothing);
    final double end = tester.getTopLeft(find.text('Two')).dy;
    await pumpInApp(
      tester,
      stepper(steps: short, size: .xs, labelPosition: .bottom),
    );
    expect(tester.getTopLeft(find.text('Two')).dy, greaterThan(end));
    expect(find.text('Step 1 of 3'), findsNothing);

    await pumpInApp(tester, stepper(size: .xs));
    expect(find.text('Papers'), findsNothing);
    expect(find.text('Step 1 of 3'), findsOne);
    expect(find.text('Course'), findsOne);
  });

  testWidgets('should scroll the circles that do not fit', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      stepper(
        steps: <OhmyuiStep>[
          for (int step = 1; step <= 12; step++)
            OhmyuiStep(label: 'Lesson $step'),
        ],
      ),
    );
    expect(tester.takeException(), isNull);
    await tester.drag(
      find.byType(SingleChildScrollView),
      const Offset(-400, 0),
    );
    await tester.pumpAndSettle();
    await tap(tester, '12');
    expect(events, <String>['open 11']);
  });

  testWidgets('should have the content under its step in a column', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, stepper(orientation: Axis.vertical));
    await tap(tester, 'Next');
    final double content = tester.getTopLeft(find.text('Add the papers')).dy;
    expect(content, greaterThan(tester.getTopLeft(find.text('Papers')).dy));
    expect(content, lessThan(tester.getTopLeft(find.text('Summary')).dy));
    expect(find.semantics.byLabel('Choose a course'), findsNothing);
    expect(find.text('Next'), findsOne);
  });

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final Axis orientation in Axis.values) {
        await pumpInApp(tester, stepper(orientation: orientation, size: .xs));
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
