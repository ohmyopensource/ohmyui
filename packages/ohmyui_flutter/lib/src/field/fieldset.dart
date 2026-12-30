// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fieldset.dart
// @description FieldsetScope, with which a group disables the fields inside it,
// as a `fieldset` does in HTML.

import 'package:flutter/widgets.dart';

/// Disables the fields inside it.
class FieldsetScope extends InheritedWidget {
  /// Creates the scope of a group of fields.
  const FieldsetScope({
    super.key,
    required this.disabled,
    required super.child,
  });

  /// Whether the fields are disabled.
  final bool disabled;

  /// Whether a group around [context] disables its fields.
  static bool disabledOf(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<FieldsetScope>()?.disabled ??
      false;

  @override
  bool updateShouldNotify(FieldsetScope oldWidget) =>
      disabled != oldWidget.disabled;
}
