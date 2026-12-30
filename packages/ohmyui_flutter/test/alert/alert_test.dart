// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file alert_test.dart
// @description Unit tests of OhmyuiAlert: what screen readers read, the icon,
// the actions, the dismiss button, the touch area on Android and iOS and the
// contrast in both themes.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  testWidgets('should be read as soon as it appears, with its kind', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const Column(
        children: <Widget>[
          OhmyuiAlert(variant: .error, title: 'Offline', message: 'Try later.'),
          OhmyuiAlert(message: 'New rooms.', variant: .primary, live: false),
        ],
      ),
    );
    expect(
      find.semantics.byLabel('Error: Offline. Try later.'),
      isSemantics(label: 'Error: Offline. Try later.', isLiveRegion: true),
    );
    expect(
      find.semantics.byLabel('Note: New rooms.'),
      isSemantics(label: 'Note: New rooms.', isLiveRegion: false),
    );
  });

  testWidgets('should show the icon of the variant, its own or none', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiAlert(message: 'a', variant: .success));
    expect(find.byIcon(OhmyuiIcons.circleCheck), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiAlert(message: 'a', icon: Icon(OhmyuiIcons.save)),
    );
    expect(find.byIcon(OhmyuiIcons.save), findsOne);
    await pumpInApp(tester, const OhmyuiAlert(message: 'a', showIcon: false));
    expect(find.byType(Icon), findsNothing);
  });

  testWidgets('should have a dismiss button, content and actions', (
    WidgetTester tester,
  ) async {
    final List<String> events = <String>[];
    await pumpInApp(
      tester,
      OhmyuiAlert(
        title: 'Offline',
        actions: <Widget>[
          OhmyuiButton(label: 'Yes', onPressed: () => events.add('yes')),
          OhmyuiButton(label: 'No', onPressed: () => events.add('no')),
        ],
        onDismissed: () => events.add('dismissed'),
        child: const Text('Saved here'),
      ),
    );
    expect(find.text('Saved here'), findsOne);
    // The actions are side by side, as wide as their labels.
    expect(
      tester.getTopLeft(find.text('Yes')).dy,
      tester.getTopLeft(find.text('No')).dy,
    );
    await tester.tap(find.text('Yes'));
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pumpAndSettle();
    expect(events, <String>['yes', 'dismissed']);
    expect(
      find.semantics.byLabel('Dismiss alert'),
      isSemantics(label: 'Dismiss alert', isButton: true, hasTapAction: true),
    );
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
      await pumpInApp(
        tester,
        OhmyuiAlert(message: 'a', showIcon: false, onDismissed: () {}),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiAlertAppearance appearance
          in OhmyuiAlertAppearance.values) {
        for (final OhmyuiAlertVariant variant in OhmyuiAlertVariant.values) {
          await pumpInApp(
            tester,
            OhmyuiAlert(
              appearance: appearance,
              variant: variant,
              child: const Text('Your changes are saved on this device.'),
            ),
            brightness: brightness,
          );
          await expectLater(tester, meetsGuideline(textContrastGuideline));
        }
      }
      handle.dispose();
    });
  }
}
