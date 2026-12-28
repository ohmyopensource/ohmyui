// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pages_test.dart
// @description Unit tests of the pages of a list: how many there are, and the
// ones to show.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/pagination/pages.dart';

void main() {
  test('should count the pages of the items, at least one', () {
    expect(pageCount(237, 10), 24);
    expect(pageCount(240, 10), 24);
    expect(pageCount(0, 10), 1);
  });

  group('pageList', () {
    List<int?> pages(int current, {int total = 20}) =>
        pageList(totalPages: total, currentPage: current, maxVisiblePages: 5);

    test('should have every page when they fit', () {
      expect(pages(2, total: 4), <int?>[1, 2, 3, 4]);
    });

    test('should leave out the pages far from the current one', () {
      expect(pages(2), <int?>[1, 2, 3, 4, null, 20]);
      expect(pages(19), <int?>[1, null, 17, 18, 19, 20]);
      expect(pages(10), <int?>[1, null, 9, 10, 11, null, 20]);
    });
  });
}
