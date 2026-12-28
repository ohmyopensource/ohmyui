// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_entry.dart
// @description Entries of a menu: actions, links and submenus, items with a
// check, choices of a group, separators and labels.

import 'package:flutter/widgets.dart';

import '../link/link.dart';

/// Entry of a menu, such as the one of an `OhmyuiDropdownMenu`.
@immutable
sealed class OhmyuiMenuEntry {
  const OhmyuiMenuEntry();
}

/// Action, link or submenu in a menu.
///
/// The menu closes before [onPressed]. An item without an [onPressed], an
/// [href] or [children] cannot be chosen.
class OhmyuiMenuItem extends OhmyuiMenuEntry {
  /// Creates an item.
  const OhmyuiMenuItem({
    required this.label,
    this.icon,
    this.shortcut = '',
    this.danger = false,
    this.disabled = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.children = const <OhmyuiMenuEntry>[],
    this.onPressed,
  });

  /// Text of the item.
  final String label;

  /// Icon before the label, usually an [Icon]. The menu gives it its size and
  /// its color.
  final Widget? icon;

  /// Shortcut of the keyboard at the end of the item, such as `Ctrl+E`. The
  /// menu shows it and the application handles it.
  final String shortcut;

  /// Whether the item is in the color of the errors, for an action that
  /// destroys something.
  final bool danger;

  /// Whether the item cannot be chosen.
  final bool disabled;

  /// Destination: a path of the application, or an address when [linkMode] is
  /// [OhmyuiLinkMode.external].
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode linkMode;

  /// Entries of the submenu that the item opens.
  final List<OhmyuiMenuEntry> children;

  /// Called when the item is chosen, in place of opening [href].
  final VoidCallback? onPressed;
}

/// Item of a menu that turns something on and off.
///
/// The application keeps the state. The menu stays open, unless the item is
/// chosen with Enter.
class OhmyuiMenuCheckbox extends OhmyuiMenuEntry {
  /// Creates an item with a check.
  const OhmyuiMenuCheckbox({
    required this.label,
    required this.checked,
    this.shortcut = '',
    this.disabled = false,
    required this.onChanged,
  });

  /// Text of the item.
  final String label;

  /// Whether the item is checked.
  final bool checked;

  /// Shortcut of the keyboard at the end of the item.
  final String shortcut;

  /// Whether the item cannot be chosen.
  final bool disabled;

  /// Called with the new state. When null, the item cannot be chosen.
  final ValueChanged<bool>? onChanged;
}

/// Item of a menu that is one of more choices.
///
/// The application keeps the choice. The menu stays open, unless the item is
/// chosen with Enter.
///
/// ```dart
/// for (final Density density in Density.values)
///   OhmyuiMenuRadio(
///     label: density.name,
///     selected: density == _density,
///     onSelected: () => setState(() => _density = density),
///   ),
/// ```
class OhmyuiMenuRadio extends OhmyuiMenuEntry {
  /// Creates a choice.
  const OhmyuiMenuRadio({
    required this.label,
    required this.selected,
    this.shortcut = '',
    this.disabled = false,
    required this.onSelected,
  });

  /// Text of the choice.
  final String label;

  /// Whether it is the current choice.
  final bool selected;

  /// Shortcut of the keyboard at the end of the item.
  final String shortcut;

  /// Whether the choice cannot be made.
  final bool disabled;

  /// Called when the user makes the choice. When null, it cannot be made.
  final VoidCallback? onSelected;
}

/// Line between two groups of items of a menu.
class OhmyuiMenuSeparator extends OhmyuiMenuEntry {
  /// Creates a line.
  const OhmyuiMenuSeparator();
}

/// Name of the items of a menu that follow it, up to the next name or line.
class OhmyuiMenuLabel extends OhmyuiMenuEntry {
  /// Creates a name.
  const OhmyuiMenuLabel(this.text);

  /// The name.
  final String text;
}
