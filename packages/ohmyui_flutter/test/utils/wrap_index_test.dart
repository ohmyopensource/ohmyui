// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file wrap_index_test.dart
// @description Unit tests of the position reached in a row, with and without a
// loop.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/utils/wrap_index.dart';

void main() {
  test('should stop at the ends without a loop', () {
    expect(
      <int>[
        for (final int index in <int>[-2, 0, 3, 4, 9])
          wrapIndex(index, 4, loops: false),
      ],
      <int>[0, 0, 3, 3, 3],
    );
  });

  test('should go on from the other side with a loop', () {
    expect(
      <int>[
        for (final int index in <int>[-5, -1, 2, 4, 9])
          wrapIndex(index, 4, loops: true),
      ],
      <int>[3, 3, 2, 0, 1],
    );
  });

  test('should give 0 for an empty row', () {
    expect(wrapIndex(2, 0, loops: true), 0);
    expect(wrapIndex(2, 0, loops: false), 0);
  });
}
