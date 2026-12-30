// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file clipboard.dart
// @description Clipboard of the device in the tests of the widgets that copy.

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

/// Replaces the clipboard of the device, and returns the texts copied to it.
/// With [fails] every copy is refused.
List<String> mockClipboard(WidgetTester tester, {bool fails = false}) {
  final List<String> copied = <String>[];
  final TestDefaultBinaryMessenger messenger =
      tester.binding.defaultBinaryMessenger;
  messenger.setMockMethodCallHandler(SystemChannels.platform, (
    MethodCall call,
  ) async {
    if (call.method != 'Clipboard.setData') return null;
    if (fails) throw PlatformException(code: 'refused');
    copied.add((call.arguments as Map<Object?, Object?>)['text']! as String);
    return null;
  });
  addTearDown(
    () => messenger.setMockMethodCallHandler(SystemChannels.platform, null),
  );
  return copied;
}
