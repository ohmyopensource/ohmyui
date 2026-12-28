// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file option_menu.dart
// @description Control that opens a list of options and shows the chosen one,
// for the selects inside other widgets.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'css_paint.dart';
import 'pressable.dart';
import 'touch_target.dart';

/// Option of an [OptionMenu].
@immutable
class OptionMenuItem<T> {
  /// Creates an option.
  const OptionMenuItem(this.value, this.label, {this.disabled = false});

  /// Value of the option.
  final T value;

  /// Text of the option.
  final String label;

  /// Whether the option cannot be chosen.
  final bool disabled;
}

/// Control that opens a list of options.
class OptionMenu<T> extends StatefulWidget {
  /// Creates a control.
  const OptionMenu({
    super.key,
    required this.label,
    required this.options,
    required this.value,
    required this.fontSize,
    this.focusNode,
    required this.onChanged,
    required this.builder,
  });

  /// Name that screen readers read.
  final String label;

  /// Options to choose from.
  final List<OptionMenuItem<T>> options;

  /// Value of the chosen option.
  final T value;

  /// Size of the text of the options.
  final double fontSize;

  /// Focus of the control.
  final FocusNode? focusNode;

  /// Called with the value of the option that the user chooses. When null, the
  /// control does not respond.
  final ValueChanged<T>? onChanged;

  /// Draws the control from the text of the chosen option. It is active when it
  /// has the focus or the list is open.
  final Widget Function(BuildContext context, String text, bool isActive)
  builder;

  @override
  State<OptionMenu<T>> createState() => _OptionMenuState<T>();
}

class _OptionMenuState<T> extends State<OptionMenu<T>> {
  final MenuController _menu = MenuController();
  final FocusNode _ownFocusNode = FocusNode();
  final FocusScopeNode _listNode = FocusScopeNode();
  bool _isOpen = false;

  FocusNode get _focusNode => widget.focusNode ?? _ownFocusNode;

  String get _text =>
      widget.options
          .where((OptionMenuItem<T> option) => option.value == widget.value)
          .map((OptionMenuItem<T> option) => option.label)
          .firstOrNull ??
      '';

  @override
  void dispose() {
    _ownFocusNode.dispose();
    _listNode.dispose();
    super.dispose();
  }

  void _handleOpened() {
    setState(() => _isOpen = true);
    // The chosen option takes the focus when the list is there.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _isOpen) _listNode.requestFocus();
    });
  }

  void _handleClosed() {
    setState(() => _isOpen = false);
    if (_listNode.hasFocus) _focusNode.requestFocus();
  }

  void _choose(T value) {
    _menu.close();
    if (value != widget.value) widget.onChanged!(value);
  }

  @override
  Widget build(BuildContext context) {
    return PopScope<Object?>(
      // The back gesture of Android closes the list, not the page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _menu.close();
      },
      child: RawMenuAnchor(
        controller: _menu,
        childFocusNode: _focusNode,
        onOpen: _handleOpened,
        onClose: _handleClosed,
        overlayBuilder: _buildList,
        child: Pressable(
          label: widget.label,
          value: _text,
          semantics: SemanticsProperties(button: true, expanded: _isOpen),
          focusNode: _focusNode,
          onPressed: widget.onChanged == null
              ? null
              : (Offset? position) => _isOpen ? _menu.close() : _menu.open(),
          builder: (BuildContext context, Set<WidgetState> states) =>
              widget.builder(
                context,
                _text,
                _isOpen || states.contains(WidgetState.focused),
              ),
        ),
      ),
    );
  }

  Widget _buildList(BuildContext context, RawMenuOverlayInfo info) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    const double border = OhmyuiTokens.borderWidthXs;
    return CustomSingleChildLayout(
      delegate: _ListLayout(
        anchor: info.anchorRect,
        padding: MediaQuery.paddingOf(context),
        direction: Directionality.of(context),
      ),
      child: TapRegion(
        groupId: info.tapRegionGroupId,
        onTapOutside: (PointerDownEvent event) => _menu.close(),
        child: CallbackShortcuts(
          bindings: <ShortcutActivator, VoidCallback>{
            const SingleActivator(LogicalKeyboardKey.arrowDown):
                _listNode.nextFocus,
            const SingleActivator(LogicalKeyboardKey.arrowUp):
                _listNode.previousFocus,
            const SingleActivator(LogicalKeyboardKey.escape): _menu.close,
            const SingleActivator(LogicalKeyboardKey.tab): _menu.close,
          },
          child: FocusScope(
            node: _listNode,
            child: CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusMd,
                color: theme.isDark ? neutral.shade100 : neutral.shade0,
                borderColor: theme.isDark ? neutral.shade300 : neutral.shade200,
                borderWidth: border,
                shadows: OhmyuiTokens.shadowLg,
              ),
              child: Padding(
                padding: const EdgeInsets.all(border),
                child: SingleChildScrollView(
                  primary: false,
                  padding: const EdgeInsets.all(OhmyuiTokens.spacing1),
                  child: IntrinsicWidth(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        for (final OptionMenuItem<T> option in widget.options)
                          _option(theme, option),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _option(OhmyuiThemeData theme, OptionMenuItem<T> option) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color accent = theme.colors.primary.strong;
    final bool isChosen = option.value == widget.value;
    final double font = widget.fontSize;
    return Pressable(
      label: option.label,
      semantics: SemanticsProperties(
        button: true,
        selected: isChosen,
        inMutuallyExclusiveGroup: true,
      ),
      autofocus: isChosen,
      onPressed: option.disabled
          ? null
          : (Offset? position) => _choose(option.value),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed) ||
            states.contains(WidgetState.focused);
        return Opacity(
          opacity: option.disabled ? 0.45 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusSm,
              color: isChosen
                  ? accent.withValues(alpha: isActive ? 0.18 : 0.1)
                  : !isActive
                  ? null
                  : theme.isDark
                  ? neutral.shade200
                  : neutral.shade100,
            ),
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: touchTargetSize),
              child: Padding(
                padding: EdgeInsets.symmetric(
                  vertical: 0.5 * font,
                  horizontal: 0.65 * font,
                ),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  heightFactor: 1,
                  widthFactor: 1,
                  child: Text(
                    option.label,
                    style: TextStyle(
                      color: isChosen ? neutral.shade800 : neutral.shade700,
                      fontFamily: theme.bodyFontFamily,
                      fontSize: font,
                      fontWeight: isChosen
                          ? OhmyuiTokens.fontWeightSemibold
                          : OhmyuiTokens.fontWeightRegular,
                      height: OhmyuiTokens.fontLineHeightTight,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

/// Puts the list below the control, or above it where there is more space.
class _ListLayout extends SingleChildLayoutDelegate {
  const _ListLayout({
    required this.anchor,
    required this.padding,
    required this.direction,
  });

  /// Space between the control and the list, and between the list and the edges
  /// of the screen.
  static const double _gap = OhmyuiTokens.spacing1;

  /// Place of the control on the screen.
  final Rect anchor;

  /// Parts of the screen that the device covers.
  final EdgeInsets padding;

  /// Direction of the text.
  final TextDirection direction;

  double _above() => anchor.top - padding.top - 2 * _gap;

  double _below(double height) =>
      height - padding.bottom - anchor.bottom - 2 * _gap;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    return BoxConstraints(
      minWidth: math.min(anchor.width, constraints.maxWidth),
      maxWidth: constraints.maxWidth,
      maxHeight: math.max(0, math.max(_above(), _below(constraints.maxHeight))),
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    final bool isBelow =
        childSize.height <= _below(size.height) ||
        _below(size.height) >= _above();
    final double start = direction == TextDirection.ltr
        ? anchor.left
        : anchor.right - childSize.width;
    return Offset(
      start.clamp(0, math.max(0, size.width - childSize.width)),
      isBelow ? anchor.bottom + _gap : anchor.top - _gap - childSize.height,
    );
  }

  @override
  bool shouldRelayout(_ListLayout oldDelegate) =>
      anchor != oldDelegate.anchor ||
      padding != oldDelegate.padding ||
      direction != oldDelegate.direction;
}
