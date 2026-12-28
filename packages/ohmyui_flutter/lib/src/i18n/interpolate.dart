// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file interpolate.dart
// @description Fills the placeholders of the texts of the widgets.

/// Text with each `{name}` placeholder replaced by the value of the same name.
/// Placeholders without a value stay as they are.
String interpolate(String text, Map<String, Object> values) {
  return text.replaceAllMapped(
    RegExp(r'\{(\w+)\}'),
    (Match match) => '${values[match[1]] ?? match[0]}',
  );
}
