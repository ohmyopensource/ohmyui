// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file speed_dial.dart
// @description OhmyuiSpeedDial: a floating button that opens a few related
// actions, each with an icon and a label, in one of four directions, in eight
// colors and three sizes.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../fab/fab.dart';
import '../fab/fab_options.dart';
import '../fab/fab_style.dart';
import '../i18n/i18n.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../utils/overlay_fit.dart';
import 'dial_keys.dart';
import 'dial_panel.dart';
import 'speed_dial_action.dart';

/// Direction in which the actions of an [OhmyuiSpeedDial] open.
enum OhmyuiSpeedDialDirection {
  /// Above the button.
  up,

  /// Below the button.
  down,

  /// On the side where the lines start: on the left where the text goes from
  /// left to right.
  start,

  /// On the side where the lines end.
  end,
}

/// Side of the actions where their labels show, in an [OhmyuiSpeedDial] that
/// opens up or down.
enum OhmyuiSpeedDialLabelSide {
  /// Toward the middle of the page.
  auto,

  /// On the side where the lines start.
  start,

  /// On the side where the lines end.
  end,
}

/// Floating button that opens a few related actions, such as the ways to create
/// something.
///
/// Each action has its own callback: the actions close and call it. They also
/// close with a tap outside, Escape or the back gesture of Android. With the
/// keyboard, the arrow that points away from the button opens them and moves to
/// the next one, and the opposite arrow moves back.
///
/// The labels are beside the actions that open up or down. In the other
/// directions, or without [showLabels], a label shows with the mouse, with the
/// focus of the keyboard and while the finger is on its action.
///
/// ```dart
/// Stack(
///   children: <Widget>[
///     const NoteList(),
///     OhmyuiSpeedDial(
///       semanticLabel: 'Create',
///       placement: .bottomEnd,
///       actions: <OhmyuiSpeedDialAction>[
///         OhmyuiSpeedDialAction(
///           label: 'Note',
///           icon: const Icon(OhmyuiIcons.pencil),
///           onPressed: createNote,
///         ),
///         OhmyuiSpeedDialAction(
///           label: 'Photo',
///           icon: const Icon(OhmyuiIcons.camera),
///           onPressed: takePhoto,
///         ),
///       ],
///     ),
///   ],
/// )
/// ```
class OhmyuiSpeedDial extends StatefulWidget {
  /// Creates a button with its actions.
  const OhmyuiSpeedDial({
    super.key,
    required this.actions,
    this.icon = const Icon(OhmyuiIcons.plus),
    this.openIcon = const Icon(OhmyuiIcons.x),
    this.direction = OhmyuiSpeedDialDirection.up,
    this.variant = OhmyuiFabVariant.primary,
    this.size = OhmyuiFabSize.md,
    this.placement = OhmyuiFabPlacement.inline,
    this.showLabels = true,
    this.labelSide = OhmyuiSpeedDialLabelSide.auto,
    this.disabled = false,
    this.semanticLabel = '',
    this.controller,
    this.onOpened,
    this.onClosed,
  });

  /// Actions, from the one nearest to the button.
  final List<OhmyuiSpeedDialAction> actions;

  /// Icon of the button while the actions are closed.
  final Widget icon;

  /// Icon of the button while the actions are open.
  final Widget openIcon;

  /// Direction in which the actions open.
  final OhmyuiSpeedDialDirection direction;

  /// Color of the button and of the icons of the actions.
  final OhmyuiFabVariant variant;

  /// Size of the button. The actions are a little smaller.
  final OhmyuiFabSize size;

  /// Place of the button.
  final OhmyuiFabPlacement placement;

  /// Whether the labels of the actions that open up or down always show.
  final bool showLabels;

  /// Side of the actions that open up or down where their labels show.
  final OhmyuiSpeedDialLabelSide labelSide;

  /// Whether the button is disabled.
  final bool disabled;

  /// Name of the button and of the actions that screen readers read. When
  /// empty, the one of the language.
  final String semanticLabel;

  /// Opens and closes the actions from the application.
  final MenuController? controller;

  /// Called when the actions open.
  final VoidCallback? onOpened;

  /// Called when the actions close.
  final VoidCallback? onClosed;

  @override
  State<OhmyuiSpeedDial> createState() => _OhmyuiSpeedDialState();
}

class _OhmyuiSpeedDialState extends State<OhmyuiSpeedDial> {
  final MenuController _ownMenu = MenuController();
  final FocusNode _buttonNode = FocusNode();
  final FocusNode _panelNode = FocusNode();
  final GlobalKey<DialPanelState> _panelKey = GlobalKey<DialPanelState>();
  bool _isOpen = false;

  /// Whether the last press of the button came from the keyboard.
  bool _isWithKeyboard = false;

  /// Whether the first action takes the focus when the actions open.
  bool _focusesFirst = false;

  MenuController get _menu => widget.controller ?? _ownMenu;

  OverlaySide get _side {
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return switch (widget.direction) {
      OhmyuiSpeedDialDirection.up => OverlaySide.top,
      OhmyuiSpeedDialDirection.down => OverlaySide.bottom,
      OhmyuiSpeedDialDirection.start =>
        isLtr ? OverlaySide.left : OverlaySide.right,
      OhmyuiSpeedDialDirection.end =>
        isLtr ? OverlaySide.right : OverlaySide.left,
    };
  }

  @override
  void dispose() {
    _buttonNode.dispose();
    _panelNode.dispose();
    super.dispose();
  }

  void _open({required bool focusesFirst}) {
    _focusesFirst = focusesFirst;
    _menu.open();
  }

  void _toggle() {
    if (_isOpen) {
      _menu.close();
    } else {
      _open(focusesFirst: _isWithKeyboard);
    }
  }

  void _handleOpened() {
    setState(() => _isOpen = true);
    widget.onOpened?.call();
  }

  void _handleClosed() {
    _focusesFirst = false;
    setState(() => _isOpen = false);
    if (_panelNode.hasFocus) _buttonNode.requestFocus();
    widget.onClosed?.call();
  }

  /// Keys on the button.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    _isWithKeyboard = true;
    if (_isOpen && event.logicalKey == LogicalKeyboardKey.escape) {
      _menu.close();
      return KeyEventResult.handled;
    }
    final int? move = dialKeyMove(
      event.logicalKey,
      side: _side,
      disabled: const <bool>[],
      current: -1,
    );
    if (move == null) return KeyEventResult.ignored;
    if (_isOpen) {
      _panelKey.currentState?.focusFirst();
    } else {
      _open(focusesFirst: true);
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      // The back gesture of Android closes the actions, not the page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _menu.close();
      },
      child: FabPlace(
        placement: widget.placement,
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onFocusChange: (bool hasFocus) {
            if (!hasFocus && _isOpen) _menu.close();
          },
          child: RawMenuAnchor(
            controller: _menu,
            onOpen: _handleOpened,
            onClose: _handleClosed,
            overlayBuilder: _panel,
            child: _button(context),
          ),
        ),
      ),
    );
  }

  String _nameOf(BuildContext context) => widget.semanticLabel != ''
      ? widget.semanticLabel
      : OhmyuiI18n.of(context).speedDial.label;

  Widget _button(BuildContext context) {
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: _handleKey,
      child: Listener(
        onPointerDown: (PointerDownEvent event) => _isWithKeyboard = false,
        child: MergeSemantics(
          child: Semantics(
            expanded: _isOpen,
            child: OhmyuiFab(
              label: _nameOf(context),
              icon: _isOpen ? widget.openIcon : widget.icon,
              variant: widget.variant,
              size: widget.size,
              disabled: widget.disabled,
              focusNode: _buttonNode,
              onPressed: _toggle,
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, RawMenuOverlayInfo info) {
    final double diameter = fabDiameterOf(widget.size);
    final OverlaySide side = _side;
    return DialPanel(
      key: _panelKey,
      actions: widget.actions,
      // Without the space that a phone adds around a small button.
      button: Rect.fromCenter(
        center: info.anchorRect.center,
        width: diameter,
        height: diameter,
      ),
      side: side,
      labels: !side.isVertical
          ? DialLabels.above
          : widget.showLabels
          ? DialLabels.visible
          : DialLabels.beside,
      areLabelsAtStart: switch (widget.labelSide) {
        OhmyuiSpeedDialLabelSide.auto => switch (widget.placement) {
          OhmyuiFabPlacement.bottomStart ||
          OhmyuiFabPlacement.topStart => false,
          _ => true,
        },
        OhmyuiSpeedDialLabelSide.start => true,
        OhmyuiSpeedDialLabelSide.end => false,
      },
      semanticLabel: _nameOf(context),
      color: fabColorsOf(OhmyuiTheme.of(context).colors, widget.variant),
      size: widget.size,
      focusesFirst: _focusesFirst,
      focusNode: _panelNode,
      tapRegionGroupId: info.tapRegionGroupId,
      onClosed: _menu.close,
      onLeft: _buttonNode.requestFocus,
    );
  }
}
