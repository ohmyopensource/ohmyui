// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_group_test.dart
// @description Unit tests of OhmyuiAvatarGroup: the avatars shown, the number
// of the others, the space that they take and what screen readers read.

import 'package:flutter/semantics.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiAvatarGroupItem> _team = <OhmyuiAvatarGroupItem>[
  OhmyuiAvatarGroupItem(name: 'Ada Lovelace'),
  OhmyuiAvatarGroupItem(name: 'Alan Turing', semanticLabel: 'Alan, admin'),
  OhmyuiAvatarGroupItem(name: 'Grace Hopper'),
];

void main() {
  testWidgets('should count the avatars that are not shown', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiAvatarGroup(avatars: _team));
    expect(find.byType(OhmyuiAvatar), findsExactly(3));
    expect(find.textContaining('+'), findsNothing);
    await pumpInApp(tester, const OhmyuiAvatarGroup(avatars: _team, max: 1));
    expect(find.byType(OhmyuiAvatar), findsOne);
    expect(find.text('+2'), findsOne);
  });

  testWidgets('should put each avatar above the edge of the one before', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiAvatarGroup(avatars: _team, max: 2));
    double leftOf(Finder finder) => tester.getTopLeft(finder).dx;
    final double first = leftOf(find.byType(OhmyuiAvatar).first);
    expect(leftOf(find.byType(OhmyuiAvatar).last), first + 30);
    expect(tester.getCenter(find.text('+1')).dx, first + 80);
  });

  testWidgets('should be a list for screen readers', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiAvatarGroup(avatars: _team, max: 2, semanticLabel: 'Team'),
    );
    expect(
      find.semantics.byLabel('Team').evaluate().single.role,
      SemanticsRole.list,
    );
    for (final String label in <String>[
      'Ada Lovelace',
      'Alan, admin',
      '1 more',
    ]) {
      expect(find.semantics.byLabel(label), findsOne);
    }
  });
}
