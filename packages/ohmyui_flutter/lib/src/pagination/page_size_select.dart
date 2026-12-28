// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file page_size_select.dart
// @description Choice of the number of items per page of a pagination: a box
// that opens a list of numbers.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Box with a number, which opens the list of the others.
class PageSizeSelect extends StatefulWidget {
  /// Creates a choice between [options].
  const PageSizeSelect({
    super.key,
    required this.label,
    required this.value,
    required this.options,
    required this.fontSize,
    required this.onChanged,
  });

  /// Name that screen readers read.
  final String label;

  /// Chosen number.
  final int value;

  /// Numbers to choose from.
  final List<int> options;

  /// Size of the text.
  final double fontSize;

  /// Called with the number that the user chooses. When null, the box does not
  /// respond.
  final ValueChanged<int>? onChanged;

  @override
  State<PageSizeSelect> createState() => _PageSizeSelectState();
}

class _PageSizeSelectState extends State<PageSizeSelect> {
  final MenuController _menu = MenuController();
  final FocusNode _focusNode = FocusNode();
  final FocusScopeNode _listNode = FocusScopeNode();
  bool _isOpen = false;

  @override
  void dispose() {
    _focusNode.dispose();
    _listNode.dispose();
    super.dispose();
  }

  void _handleOpened() {
    setState(() => _isOpen = true);
    // The chosen number takes the focus when the list is there.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _isOpen) _listNode.requestFocus();
    });
  }

  void _handleClosed() {
    setState(() => _isOpen = false);
    if (_listNode.hasFocus) _focusNode.requestFocus();
  }

  void _choose(int value) {
    _menu.close();
    if (value != widget.value) widget.onChanged!(value);
  }

  @override
  Widget build(BuildContext context) {
    return RawMenuAnchor(
      controller: _menu,
      childFocusNode: _focusNode,
      onOpen: _handleOpened,
      onClose: _handleClosed,
      overlayBuilder: _buildList,
      child: Pressable(
        label: widget.label,
        value: '${widget.value}',
        semantics: SemanticsProperties(button: true, expanded: _isOpen),
        focusNode: _focusNode,
        onPressed: widget.onChanged == null
            ? null
            : (Offset? position) => _isOpen ? _menu.close() : _menu.open(),
        builder: _buildBox,
      ),
    );
  }

  Widget _buildBox(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final double font = widget.fontSize;
    final bool isActive = _isOpen || states.contains(WidgetState.focused);
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusSm,
      color: colors.neutral.shade100,
      borderColor: isActive ? colors.primary.strong : colors.borderControl,
      ringColor: isActive
          ? colors.primary.focus
          : colors.primary.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
      child: Padding(
        padding: EdgeInsetsDirectional.only(
          start: 0.6 * font + _borderWidth,
          end: 0.5 * font + _borderWidth,
          top: 0.3 * font + _borderWidth,
          bottom: 0.3 * font + _borderWidth,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 1.3 * font - OhmyuiTokens.iconSizeXs,
          children: <Widget>[
            // As wide as the widest number, so that it does not change.
            IndexedStack(
              alignment: AlignmentDirectional.centerStart,
              children: <Widget>[
                for (final int option in <int>{widget.value, ...widget.options})
                  Text(
                    '$option',
                    style: _textStyle(
                      theme,
                      font,
                      color: colors.neutral.shade600,
                      weight: OhmyuiTokens.fontWeightSemibold,
                    ),
                  ),
              ],
            ),
            Icon(
              OhmyuiIcons.chevronDown,
              size: OhmyuiTokens.iconSizeXs,
              color: colors.textSubtle,
            ),
          ],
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
                  padding: const EdgeInsets.all(OhmyuiTokens.spacing1),
                  child: IntrinsicWidth(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        for (final int option in widget.options)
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

  Widget _option(OhmyuiThemeData theme, int option) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final Color accent = theme.colors.primary.strong;
    final bool isChosen = option == widget.value;
    final double font = widget.fontSize;
    return Pressable(
      label: '$option',
      semantics: SemanticsProperties(
        button: true,
        selected: isChosen,
        inMutuallyExclusiveGroup: true,
      ),
      autofocus: isChosen,
      onPressed: (Offset? position) => _choose(option),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed) ||
            states.contains(WidgetState.focused);
        return CustomPaint(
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
                  '$option',
                  style: _textStyle(
                    theme,
                    font,
                    color: isChosen ? neutral.shade800 : neutral.shade700,
                    weight: isChosen
                        ? OhmyuiTokens.fontWeightSemibold
                        : OhmyuiTokens.fontWeightRegular,
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  TextStyle _textStyle(
    OhmyuiThemeData theme,
    double fontSize, {
    required Color color,
    required FontWeight weight,
  }) => TextStyle(
    color: color,
    fontFamily: theme.bodyFontFamily,
    fontSize: fontSize,
    fontWeight: weight,
    height: OhmyuiTokens.fontLineHeightTight,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );
}

const double _borderWidth = 1.5;

/// Puts the list below the box, or above it where there is more space.
class _ListLayout extends SingleChildLayoutDelegate {
  const _ListLayout({
    required this.anchor,
    required this.padding,
    required this.direction,
  });

  /// Space between the box and the list, and between the list and the edges of
  /// the screen.
  static const double _gap = OhmyuiTokens.spacing1;

  /// Place of the box on the screen.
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
