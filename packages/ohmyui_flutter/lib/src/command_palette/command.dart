// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command.dart
// @description Command of OhmyuiCommandPalette.

import 'package:flutter/widgets.dart';

/// Command of an `OhmyuiCommandPalette`.
@immutable
class OhmyuiCommand {
  /// Creates a command.
  const OhmyuiCommand({
    this.id,
    required this.label,
    this.description = '',
    this.icon,
    this.group = '',
    this.keywords = const <String>[],
    this.shortcut = '',
    this.disabled = false,
    this.children,
    this.placeholder = '',
    this.onPressed,
  });

  /// Key of the command, for the recent ones. When null, the [label].
  final Object? id;

  /// Text of the command.
  final String label;

  /// Second line of the command, in a smaller and lighter text.
  final String description;

  /// Icon before the label, usually an [Icon]. The palette gives it its size
  /// and its color.
  final Widget? icon;

  /// Name of the group of the command. When empty, the command is in no group.
  final String group;

  /// More words that find the command, such as `dark` for "Change theme".
  final List<String> keywords;

  /// Keyboard shortcut shown at the end, such as `Ctrl+Shift+P`. The palette
  /// shows it and the application handles it.
  final String shortcut;

  /// Whether the command cannot be chosen.
  final bool disabled;

  /// Commands of the page that the command opens. When null, the command is
  /// chosen.
  final List<OhmyuiCommand>? children;

  /// Text of the empty field on the page of the command. When empty, the one of
  /// the palette.
  final String placeholder;

  /// Called when the command is chosen, once the palette has closed.
  final VoidCallback? onPressed;

  /// Key that finds the command again: its [id], or else its [label].
  Object get key => id ?? label;
}
