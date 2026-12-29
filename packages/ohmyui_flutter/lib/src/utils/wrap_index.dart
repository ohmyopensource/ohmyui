// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file wrap_index.dart
// @description Position reached in a row of slides or of images.

/// Position [index] kept within a row of [count]. Past the ends it goes on from
/// the other side when the row [loops], or else it stops there.
int wrapIndex(int index, int count, {required bool loops}) {
  if (count < 1) return 0;
  return loops ? index % count : index.clamp(0, count - 1);
}
