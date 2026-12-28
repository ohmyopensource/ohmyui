// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dropdown_menu.dart
// @description OhmyuiDropdownMenu: a menu that opens from a control, with
// actions, links, submenus, items with a check, choices, labels and
// separators, in eight colors and four sizes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/neutral_set.dart';
import '../utils/overlay_fit.dart';
import 'menu_entry.dart';
import 'menu_panel.dart';

/// Color of the highlighted item, of the checks and of the focus of an
/// [OhmyuiDropdownMenu].
enum OhmyuiDropdownMenuVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Size of the text of an [OhmyuiDropdownMenu].
enum OhmyuiDropdownMenuSize {
  /// 11 pixels.
  xs,

  /// 13 pixels.
  sm,

  /// 15 pixels.
  md,

  /// 17 pixels.
  lg,
}

/// Side of the trigger where an [OhmyuiDropdownMenu] opens.
enum OhmyuiDropdownMenuSide {
  /// Above the trigger.
  top,

  /// Below the trigger.
  bottom,

  /// Before the trigger: on the left where the text goes from left to right.
  start,

  /// After the trigger.
  end,
}

/// Alignment of an [OhmyuiDropdownMenu] along the side of its trigger.
enum OhmyuiDropdownMenuAlign {
  /// With the start of the trigger, or with its top edge when the menu is
  /// beside it.
  start,

  /// With the center.
  center,

  /// With the end of the trigger, or with its bottom edge.
  end,
}

/// Menu that opens from a control.
///
/// Each item has its own callback: the menu closes and calls it. The items with
/// a check and the choices keep the menu open. It also closes with a tap
/// outside, Escape or the back gesture of Android, which closes one submenu at
/// a time.
///
/// With the keyboard, the arrows open the menu from its trigger and move
/// through the items, a typed letter goes to the item that starts with it, and
/// Enter and Space choose it.
///
/// ```dart
/// OhmyuiDropdownMenu(
///   trigger: (BuildContext context, VoidCallback toggle) =>
///       OhmyuiButton(label: 'Notes', onPressed: toggle),
///   items: <OhmyuiMenuEntry>[
///     OhmyuiMenuItem(
///       label: 'Rename',
///       icon: const Icon(OhmyuiIcons.pencil),
///       onPressed: rename,
///     ),
///     OhmyuiMenuItem(
///       label: 'Share',
///       children: <OhmyuiMenuEntry>[
///         OhmyuiMenuItem(label: 'Email', onPressed: shareByEmail),
///         OhmyuiMenuItem(label: 'Copy the link', onPressed: copyLink),
///       ],
///     ),
///     const OhmyuiMenuSeparator(),
///     OhmyuiMenuItem(label: 'Delete', danger: true, onPressed: delete),
///   ],
/// )
/// ```
class OhmyuiDropdownMenu extends StatefulWidget {
  /// Creates a control with its menu.
  const OhmyuiDropdownMenu({
    super.key,
    required this.trigger,
    required this.items,
    this.variant = OhmyuiDropdownMenuVariant.primary,
    this.size = OhmyuiDropdownMenuSize.md,
    this.side = OhmyuiDropdownMenuSide.bottom,
    this.align = OhmyuiDropdownMenuAlign.start,
    this.semanticLabel = '',
    this.controller,
    this.onOpened,
    this.onClosed,
  });

  /// Builds the control that opens and closes the menu: it calls `toggle` when
  /// it is pressed.
  final Widget Function(BuildContext context, VoidCallback toggle) trigger;

  /// Entries of the menu.
  final List<OhmyuiMenuEntry> items;

  /// Color of the highlighted item, of the checks and of the focus.
  final OhmyuiDropdownMenuVariant variant;

  /// Size of the text.
  final OhmyuiDropdownMenuSize size;

  /// Side of the trigger where the menu opens. It moves to the other side when
  /// it has no room.
  final OhmyuiDropdownMenuSide side;

  /// Alignment along the side of the trigger.
  final OhmyuiDropdownMenuAlign align;

  /// Name of the menu that screen readers read. When empty, there is none.
  final String semanticLabel;

  /// Opens and closes the menu from the application.
  final MenuController? controller;

  /// Called when the menu opens.
  final VoidCallback? onOpened;

  /// Called when the menu closes.
  final VoidCallback? onClosed;

  @override
  State<OhmyuiDropdownMenu> createState() => _OhmyuiDropdownMenuState();
}

class _OhmyuiDropdownMenuState extends State<OhmyuiDropdownMenu> {
  final MenuController _ownMenu = MenuController();
  final FocusNode _triggerNode = FocusNode();
  final FocusScopeNode _panelNode = FocusScopeNode();
  final GlobalKey<MenuPanelState> _panelKey = GlobalKey<MenuPanelState>();
  bool _isOpen = false;

  /// Whether the last press of the trigger came from the keyboard.
  bool _isWithKeyboard = false;

  /// What takes the focus when the menu opens.
  MenuFocus _focus = MenuFocus.menu;

  MenuController get _menu => widget.controller ?? _ownMenu;

  @override
  void dispose() {
    _triggerNode.dispose();
    _panelNode.dispose();
    super.dispose();
  }

  void _openWith(MenuFocus focus) {
    _focus = focus;
    _menu.open();
  }

  void _toggle() {
    if (_isOpen) {
      _menu.close();
    } else {
      _openWith(_isWithKeyboard ? MenuFocus.first : MenuFocus.menu);
    }
  }

  void _handleOpened() {
    setState(() => _isOpen = true);
    widget.onOpened?.call();
  }

  void _handleClosed() {
    _focus = MenuFocus.menu;
    setState(() => _isOpen = false);
    if (_panelNode.hasFocus) {
      _triggerNode.traversalDescendants.firstOrNull?.requestFocus();
    }
    widget.onClosed?.call();
  }

  /// Opens the menu with the arrows.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    _isWithKeyboard = true;
    final MenuFocus? focus = switch (event.logicalKey) {
      LogicalKeyboardKey.arrowDown => MenuFocus.first,
      LogicalKeyboardKey.arrowUp => MenuFocus.last,
      _ => null,
    };
    if (focus == null || _isOpen) return KeyEventResult.ignored;
    _openWith(focus);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      // The back gesture of Android closes a submenu, or else the menu, not the
      // page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (didPop || (_panelKey.currentState?.goBack() ?? false)) return;
        _menu.close();
      },
      child: RawMenuAnchor(
        controller: _menu,
        onOpen: _handleOpened,
        onClose: _handleClosed,
        overlayBuilder: _panel,
        child: Focus(
          focusNode: _triggerNode,
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onKeyEvent: _handleKey,
          child: Listener(
            onPointerDown: (PointerDownEvent event) => _isWithKeyboard = false,
            child: MergeSemantics(
              child: Semantics(
                expanded: _isOpen,
                child: widget.trigger(context, _toggle),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, RawMenuOverlayInfo info) {
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final OverlaySide side = switch (widget.side) {
      OhmyuiDropdownMenuSide.top => OverlaySide.top,
      OhmyuiDropdownMenuSide.bottom => OverlaySide.bottom,
      OhmyuiDropdownMenuSide.start =>
        isLtr ? OverlaySide.left : OverlaySide.right,
      OhmyuiDropdownMenuSide.end =>
        isLtr ? OverlaySide.right : OverlaySide.left,
    };
    final bool isMirrored = side.isVertical && !isLtr;
    return MenuPanel(
      key: _panelKey,
      entries: widget.items,
      anchor: info.anchorRect,
      side: side,
      align: switch (widget.align) {
        OhmyuiDropdownMenuAlign.start =>
          isMirrored ? OverlayAlign.end : OverlayAlign.start,
        OhmyuiDropdownMenuAlign.center => OverlayAlign.center,
        OhmyuiDropdownMenuAlign.end =>
          isMirrored ? OverlayAlign.start : OverlayAlign.end,
      },
      offset: OhmyuiTokens.spacing1,
      minWidth: side.isVertical ? info.anchorRect.width : 0,
      semanticLabel: widget.semanticLabel,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      fontSize: switch (widget.size) {
        OhmyuiDropdownMenuSize.xs => OhmyuiTokens.fontSizeXs,
        OhmyuiDropdownMenuSize.sm => OhmyuiTokens.fontSizeSm,
        OhmyuiDropdownMenuSize.md => OhmyuiTokens.fontSizeMd,
        OhmyuiDropdownMenuSize.lg => OhmyuiTokens.fontSizeLg,
      },
      focus: _focus,
      focusNode: _panelNode,
      tapRegionGroupId: info.tapRegionGroupId,
      onClosed: _menu.close,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiDropdownMenuVariant.primary => colors.primary,
    OhmyuiDropdownMenuVariant.secondary => colors.secondary,
    OhmyuiDropdownMenuVariant.tertiary => colors.tertiary,
    OhmyuiDropdownMenuVariant.success => colors.success,
    OhmyuiDropdownMenuVariant.warning => colors.warning,
    OhmyuiDropdownMenuVariant.error => colors.error,
    OhmyuiDropdownMenuVariant.info => colors.info,
    OhmyuiDropdownMenuVariant.neutral => neutralSetOf(colors),
  };
}
