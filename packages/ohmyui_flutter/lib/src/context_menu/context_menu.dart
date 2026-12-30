// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file context_menu.dart
// @description OhmyuiContextMenu: an area with a menu that opens at the mouse
// with a right click, at the finger with a long press, and below the control
// that has the focus with the keyboard.

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../dropdown_menu/menu_entry.dart';
import '../dropdown_menu/menu_options.dart';
import '../dropdown_menu/menu_panel.dart';
import '../dropdown_menu/menu_style.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/no_browser_menu.dart';
import '../utils/overlay_fit.dart';

/// Area with a menu of its own.
///
/// The menu has the entries of an `OhmyuiDropdownMenu`. It opens at the mouse
/// with a right click, and at the finger with a long press. With the keyboard,
/// Shift+F10 and the Menu key open it below the control of the area that has the
/// focus. An area inside another one opens its own menu, so each row of a list
/// can have one.
///
/// A menu that only opens like this is easy to miss: keep a button for the same
/// actions, such as an `OhmyuiDropdownMenu` with the same entries.
///
/// ```dart
/// OhmyuiContextMenu(
///   semanticLabel: 'Actions of ${note.title}',
///   items: <OhmyuiMenuEntry>[
///     OhmyuiMenuItem(label: 'Rename', onPressed: () => rename(note)),
///     const OhmyuiMenuSeparator(),
///     OhmyuiMenuItem(
///       label: 'Delete',
///       danger: true,
///       onPressed: () => delete(note),
///     ),
///   ],
///   child: NoteRow(note),
/// )
/// ```
class OhmyuiContextMenu extends StatefulWidget {
  /// Creates an area with its menu.
  const OhmyuiContextMenu({
    super.key,
    required this.items,
    required this.semanticLabel,
    this.variant = OhmyuiDropdownMenuVariant.primary,
    this.size = OhmyuiDropdownMenuSize.md,
    this.disabled = false,
    this.onOpened,
    this.onClosed,
    required this.child,
  });

  /// Entries of the menu.
  final List<OhmyuiMenuEntry> items;

  /// Name of the menu that screen readers read: it has no button to name it.
  final String semanticLabel;

  /// Color of the highlighted item, of the checks and of the focus.
  final OhmyuiDropdownMenuVariant variant;

  /// Size of the text.
  final OhmyuiDropdownMenuSize size;

  /// Whether the area does not open the menu.
  final bool disabled;

  /// Called when the menu opens.
  final VoidCallback? onOpened;

  /// Called when the menu closes.
  final VoidCallback? onClosed;

  /// The area.
  final Widget child;

  @override
  State<OhmyuiContextMenu> createState() => _OhmyuiContextMenuState();
}

class _OhmyuiContextMenuState extends State<OhmyuiContextMenu> {
  /// What opens the menu with a long press. A mouse has its right button.
  static const Set<PointerDeviceKind> _fingers = <PointerDeviceKind>{
    PointerDeviceKind.touch,
    PointerDeviceKind.stylus,
    PointerDeviceKind.invertedStylus,
  };

  final GlobalKey _areaKey = GlobalKey();
  final MenuController _menu = MenuController();
  final FocusScopeNode _panelNode = FocusScopeNode();

  /// The panel of each opening is a new one, also when the menu moves to
  /// another point.
  GlobalKey<MenuPanelState> _panelKey = GlobalKey<MenuPanelState>();
  MenuFocus _focus = MenuFocus.menu;

  /// Control that had the focus before the menu.
  FocusNode? _lastNode;

  bool get _isLtr => Directionality.of(context) == TextDirection.ltr;

  RenderBox get _area =>
      _areaKey.currentContext!.findRenderObject()! as RenderBox;

  @override
  void dispose() {
    _panelNode.dispose();
    super.dispose();
  }

  /// Opens the menu at a point of the area.
  void _openAt(Offset point, MenuFocus focus) {
    if (!_panelNode.hasFocus) {
      final FocusNode? focused = FocusManager.instance.primaryFocus;
      _lastNode = focused is FocusScopeNode ? null : focused;
    }
    _focus = focus;
    _panelKey = GlobalKey<MenuPanelState>();
    _menu.open(position: point);
  }

  /// Opens the menu below a part of the area.
  void _openBelow(Rect part, MenuFocus focus) =>
      _openAt(_isLtr ? part.bottomLeft : part.bottomRight, focus);

  void _handleClosed() {
    final FocusNode? node = _lastNode;
    if (_panelNode.hasFocus && node?.context != null) node!.requestFocus();
    widget.onClosed?.call();
  }

  void _handleLongPress(LongPressStartDetails details) {
    Feedback.forLongPress(context);
    _openAt(details.localPosition, MenuFocus.menu);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final bool isMenuKey =
        event.logicalKey == LogicalKeyboardKey.contextMenu ||
        (event.logicalKey == LogicalKeyboardKey.f10 &&
            HardwareKeyboard.instance.isShiftPressed);
    final FocusNode? focused = FocusManager.instance.primaryFocus;
    if (event is! KeyDownEvent ||
        !isMenuKey ||
        widget.disabled ||
        _menu.isOpen ||
        focused == null) {
      return KeyEventResult.ignored;
    }
    final Offset origin = _area.localToGlobal(Offset.zero);
    _openBelow(focused.rect.shift(-origin), MenuFocus.first);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final bool isEnabled = !widget.disabled;
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: _handleKey,
      child: NoBrowserMenu(
        enabled: isEnabled,
        child: Semantics(
          // A screen reader opens the menu below the area.
          onLongPress: isEnabled
              ? () => _openBelow(Offset.zero & _area.size, MenuFocus.menu)
              : null,
          child: GestureDetector(
            key: _areaKey,
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            onSecondaryTapUp: isEnabled
                ? (TapUpDetails details) =>
                      _openAt(details.localPosition, MenuFocus.menu)
                : null,
            child: GestureDetector(
              behavior: HitTestBehavior.opaque,
              excludeFromSemantics: true,
              supportedDevices: _fingers,
              onLongPressStart: isEnabled ? _handleLongPress : null,
              child: Stack(
                fit: StackFit.passthrough,
                children: <Widget>[
                  widget.child,
                  // Not around the area: a press on it closes the menu.
                  Positioned(
                    left: 0,
                    top: 0,
                    child: RawMenuAnchor(
                      controller: _menu,
                      onOpen: widget.onOpened,
                      onClose: _handleClosed,
                      overlayBuilder: _panel,
                      child: const SizedBox.shrink(),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, RawMenuOverlayInfo info) {
    return PopScope<Object?>(
      // The back gesture of Android closes a submenu, or else the menu, not the
      // page.
      canPop: false,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (didPop || (_panelKey.currentState?.goBack() ?? false)) return;
        _menu.close();
      },
      child: NoBrowserMenu(
        child: MenuPanel(
          key: _panelKey,
          entries: widget.items,
          anchor: (info.anchorRect.topLeft + info.position!) & Size.zero,
          side: OverlaySide.bottom,
          align: _isLtr ? OverlayAlign.start : OverlayAlign.end,
          offset: OhmyuiTokens.spacing0_5,
          semanticLabel: widget.semanticLabel,
          color: menuColorsOf(OhmyuiTheme.of(context).colors, widget.variant),
          fontSize: menuFontSizeOf(widget.size),
          focus: _focus,
          focusNode: _panelNode,
          tapRegionGroupId: info.tapRegionGroupId,
          onClosed: _menu.close,
        ),
      ),
    );
  }
}
