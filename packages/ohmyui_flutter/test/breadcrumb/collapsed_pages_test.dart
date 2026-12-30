// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file collapsed_pages_test.dart
// @description Unit tests of the pages hidden in the middle of a path.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/breadcrumb/collapsed_pages.dart';

void main() {
  CollapsedPages? hidden(int maxItems, int before, int after) =>
      collapsedPages(6, maxItems: maxItems, before: before, after: after);

  test('should hide the pages between the first and the last ones', () {
    expect(hidden(4, 1, 2), (start: 1, end: 4));
    expect(hidden(3, 2, 1), (start: 2, end: 5));
    expect(hidden(4, -1, 2), (start: 0, end: 4));
  });

  test('should keep the path whole when it fits or never collapses', () {
    expect(hidden(6, 1, 2), isNull);
    expect(hidden(0, 1, 2), isNull);
  });

  test('should keep the path whole when no page would hide', () {
    expect(hidden(3, 3, 3), isNull);
    expect(hidden(3, 5, 4), isNull);
  });
}
