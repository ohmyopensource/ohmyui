// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file skeleton_status.dart
// @description Loading message that a skeleton gives to screen readers in place
// of its shapes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';

/// Shapes that screen readers read as one loading message.
class SkeletonStatus extends StatelessWidget {
  /// Creates the message of [child].
  const SkeletonStatus({super.key, required this.label, required this.child});

  /// Loading message. When empty, the one of the language.
  final String label;

  /// Shapes of the skeleton.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      role: SemanticsRole.status,
      label: label != '' ? label : OhmyuiI18n.of(context).skeleton.label,
      child: ExcludeSemantics(child: child),
    );
  }
}
