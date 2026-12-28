// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file skeleton_test.dart
// @description Unit tests of OhmyuiSkeleton and of the ready-made skeletons: the
// loading message, the sizes and the animation.

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

void main() {
  testWidgets('should read one loading message', (WidgetTester tester) async {
    for (final Widget skeleton in const <Widget>[
      OhmyuiSkeleton(count: 3),
      OhmyuiSkeleton(animation: .spinner),
      OhmyuiSkeletonCard(),
      OhmyuiSkeletonListItem(),
      OhmyuiSkeletonStat(),
    ]) {
      await pumpInApp(tester, skeleton);
      expect(find.semantics.byLabel('Loading content'), findsOne);
    }
    await pumpInApp(
      tester,
      const OhmyuiSkeleton(semanticLabel: 'Loading fees'),
    );
    expect(find.semantics.byLabel('Loading fees'), findsOne);
  });

  testWidgets('should have the size of its shape', (WidgetTester tester) async {
    for (final (OhmyuiSkeleton skeleton, Size size)
        in const <(OhmyuiSkeleton, Size)>[
          (OhmyuiSkeleton(variant: .circle), Size(44, 44)),
          (OhmyuiSkeleton(variant: .button), Size(96, 42)),
          (OhmyuiSkeleton(variant: .badge), Size(56, 22)),
          (OhmyuiSkeleton(variant: .rect, width: 60, height: 40), Size(60, 40)),
          (OhmyuiSkeleton(animation: .spinner), Size(24, 24)),
        ]) {
      await pumpInApp(tester, Row(children: <Widget>[skeleton]));
      expect(tester.getSize(find.byType(OhmyuiSkeleton)), size);
    }
  });

  testWidgets('should fill the width, and the height that is set', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiSkeleton(variant: .rect));
    expect(
      tester.getSize(find.byType(OhmyuiSkeleton)),
      const Size(containerWidth, 160),
    );
    await pumpInApp(
      tester,
      const SizedBox(
        height: 90,
        child: OhmyuiSkeleton(variant: .rect, size: .full),
      ),
    );
    expect(tester.getSize(find.byType(OhmyuiSkeleton)).height, 90);
  });

  testWidgets('should move only with an animation', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiSkeleton());
    expect(tester.hasRunningAnimations, isTrue);
    await pumpInApp(tester, const OhmyuiSkeleton(animation: .none));
    await tester.pump();
    expect(tester.hasRunningAnimations, isFalse);
  });
}
