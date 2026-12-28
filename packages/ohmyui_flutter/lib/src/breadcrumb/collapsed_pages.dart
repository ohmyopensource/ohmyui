// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file collapsed_pages.dart
// @description Pages that hide in the middle of a long path.

import 'dart:math' as math;

/// Hidden pages of a path: the first one, and the first one after them.
typedef CollapsedPages = ({int start, int end});

/// Pages to hide in the middle of a path of [count] pages, or null when the
/// path stays whole.
///
/// A path collapses above [maxItems] pages, never with 0. It still shows the
/// pages [before] the hidden ones and [after] them.
CollapsedPages? collapsedPages(
  int count, {
  required int maxItems,
  required int before,
  required int after,
}) {
  if (maxItems <= 0 || count <= maxItems) return null;
  final int start = math.max(0, before);
  final int end = count - math.max(0, after);
  return start < end ? (start: start, end: end) : null;
}
