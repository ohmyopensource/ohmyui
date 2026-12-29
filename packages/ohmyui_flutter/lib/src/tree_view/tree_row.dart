// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_row.dart
// @description Look of a row of OhmyuiTreeView: the guides of its level, the
// arrow, the checkbox, the icon and the texts, on a background that shows its
// state.

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import 'tree_nodes.dart';

/// Measures of the rows of a tree, in pixels.
typedef TreeMetrics = ({
  double fontSize,
  double descriptionFontSize,
  double iconSize,
  double checkSize,

  /// Smallest height of a row.
  double height,

  /// Space of a level.
  double indent,

  /// Width of the area of the arrow.
  double arrow,
});

/// Colors of a tree.
typedef TreeColors = ({
  OhmyuiColorSet color,
  Color icon,
  OhmyuiSpinnerVariant spinner,
});

/// Row of a tree, with an arrow that opens it.
class TreeRowTile extends StatefulWidget {
  /// Creates a row.
  const TreeRowTile({
    super.key,
    required this.row,
    required this.metrics,
    required this.colors,
    required this.hasGuides,
    required this.isSelected,
    required this.check,
    required this.semantics,
    this.value = '',
    required this.focusNode,
    required this.onPressed,
    required this.onToggled,
    required this.isArrowButton,
  });

  /// The row.
  final TreeRow row;

  /// Measures of the tree.
  final TreeMetrics metrics;

  /// Colors of the tree.
  final TreeColors colors;

  /// Whether lines join the nodes of the levels above.
  final bool hasGuides;

  /// Whether the row has the color of the chosen one.
  final bool isSelected;

  /// State of the checkbox, or null without a checkbox.
  final TreeCheck? check;

  /// What the row is for screen readers.
  final SemanticsProperties semantics;

  /// State of the row in words, such as "Loading src".
  final String value;

  /// Focus of the row.
  final FocusNode focusNode;

  /// Called when the row is pressed. When null, the row does not respond.
  final VoidCallback? onPressed;

  /// Called when the arrow is pressed.
  final VoidCallback onToggled;

  /// Whether the arrow is a button of its own for screen readers, as when the
  /// row does something else.
  final bool isArrowButton;

  @override
  State<TreeRowTile> createState() => _TreeRowTileState();
}

class _TreeRowTileState extends State<TreeRowTile> {
  static const double _padding = OhmyuiTokens.spacing1;
  static const double _gap = OhmyuiTokens.spacing1_5;

  /// Space between the arrow and the text.
  static const double _arrowGap = 2;

  /// Whether the mouse is on the row or on its arrow.
  bool _isHovered = false;

  OhmyuiTreeNode get _node => widget.row.node;

  /// Where the arrow is, from the start of the row.
  double get _arrowStart => _padding + widget.row.level * widget.metrics.indent;

  @override
  Widget build(BuildContext context) {
    final TreeMetrics metrics = widget.metrics;
    return MouseRegion(
      onEnter: (_) => setState(() => _isHovered = true),
      onExit: (_) => setState(() => _isHovered = false),
      child: Stack(
        children: <Widget>[
          Pressable(
            label: _node.description == ''
                ? _node.label
                : '${_node.label}, ${_node.description}',
            value: widget.value,
            semantics: widget.semantics,
            // The row has its own space for the fingers.
            enlarged: false,
            // A disabled node takes the focus too, to go past it.
            focusable: true,
            focusNode: widget.focusNode,
            onPressed: widget.onPressed == null
                ? null
                : (Offset? position) => widget.onPressed!(),
            builder: _surface,
          ),
          if (_node.canOpen)
            PositionedDirectional(
              start: _arrowStart,
              top: 0,
              bottom: 0,
              width: metrics.arrow,
              child: _arrow(context),
            ),
        ],
      ),
    );
  }

  Widget _surface(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final TreeMetrics metrics = widget.metrics;
    final Color strong = widget.colors.color.strong;
    final bool isActive =
        !_node.disabled && (_isHovered || states.contains(WidgetState.pressed));
    final double tint = widget.isSelected
        ? (theme.isDark ? 0.22 : 0.16)
        : isActive
        ? (theme.isDark ? 0.12 : 0.08)
        : 0;
    return CustomPaint(
      painter: _GuidesPainter(
        background: strong.withValues(alpha: tint * strong.a),
        lineColor: theme.colors.borderDefault,
        lines: <double>[
          if (widget.hasGuides)
            for (int level = 0; level < widget.row.level; level++)
              _padding + level * metrics.indent + metrics.arrow / 2,
        ],
        direction: Directionality.of(context),
      ),
      foregroundPainter: SurfacePainter(
        radius: OhmyuiTokens.radiusSm,
        ringColor: states.contains(WidgetState.focused) ? strong : null,
        ringWidth: 2,
        ringOffset: -2,
      ),
      child: Opacity(
        opacity: _node.disabled ? 0.5 : 1,
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: metrics.height),
          child: Padding(
            padding: EdgeInsetsDirectional.only(
              start: _arrowStart + metrics.arrow + _arrowGap,
              end: OhmyuiTokens.spacing2,
            ),
            child: _content(theme),
          ),
        ),
      ),
    );
  }

  Widget _content(OhmyuiThemeData theme) {
    final TreeMetrics metrics = widget.metrics;
    final Widget? icon = widget.row.isOpen
        ? _node.openIcon ?? _node.icon
        : _node.icon;
    return Row(
      spacing: _gap,
      children: <Widget>[
        if (widget.check case final TreeCheck check) _checkbox(theme, check),
        if (icon != null)
          IconTheme.merge(
            data: IconThemeData(
              size: metrics.iconSize,
              color: widget.colors.icon,
            ),
            child: icon,
          ),
        Expanded(
          child: Text(
            _node.label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: widget.isSelected
                ? const TextStyle(fontWeight: OhmyuiTokens.fontWeightMedium)
                : null,
          ),
        ),
        if (_node.description != '')
          Text(
            _node.description,
            maxLines: 1,
            style: TextStyle(
              // It keeps its contrast on the color of the chosen row.
              color: widget.isSelected
                  ? theme.colors.textDefault
                  : theme.colors.textSubtle,
              fontSize: metrics.descriptionFontSize,
            ),
          ),
      ],
    );
  }

  Widget _checkbox(OhmyuiThemeData theme, TreeCheck check) {
    final OhmyuiColorSet color = widget.colors.color;
    final bool isOn = check != TreeCheck.unchecked;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusXs,
        color: isOn ? color.strong : theme.colors.surfaceSubtle,
        borderColor: isOn ? color.strong : theme.colors.borderControl,
        borderWidth: 1.5,
      ),
      child: SizedBox.square(
        dimension: widget.metrics.checkSize,
        child: isOn
            ? Center(
                child: Icon(
                  check == TreeCheck.mixed
                      ? OhmyuiIcons.minus
                      : OhmyuiIcons.check,
                  size: OhmyuiTokens.iconSizeXs,
                  color: color.onStrong,
                ),
              )
            : null,
      ),
    );
  }

  Widget _arrow(BuildContext context) {
    final Widget mark = Opacity(
      opacity: _node.disabled ? 0.5 : 1,
      child: Center(child: _arrowMark(context)),
    );
    if (widget.isArrowButton) {
      return Pressable(
        label: _node.label,
        semantics: SemanticsProperties(
          button: true,
          expanded: widget.row.isOpen,
        ),
        // The arrows of the keyboard open the row.
        focusable: false,
        onPressed: (Offset? position) => widget.onToggled(),
        builder: (BuildContext context, Set<WidgetState> states) => mark,
      );
    }
    return MouseRegion(
      cursor: SystemMouseCursors.click,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        excludeFromSemantics: true,
        onTap: widget.onToggled,
        child: ExcludeSemantics(child: mark),
      ),
    );
  }

  Widget _arrowMark(BuildContext context) {
    if (widget.row.isLoading) {
      return OhmyuiSpinner(
        size: OhmyuiSpinnerSize.xs,
        variant: widget.colors.spinner,
      );
    }
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return AnimatedRotation(
      turns: !widget.row.isOpen
          ? 0
          : isLtr
          ? 0.25
          : -0.25,
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      child: Icon(
        isLtr ? OhmyuiIcons.chevronRight : OhmyuiIcons.chevronLeft,
        size: widget.metrics.iconSize,
        color: OhmyuiTheme.of(context).colors.textSubtle,
      ),
    );
  }
}

/// Paints the background of a row and the lines of the levels above it, which
/// join the ones of the rows around.
class _GuidesPainter extends CustomPainter {
  const _GuidesPainter({
    required this.background,
    required this.lineColor,
    required this.lines,
    required this.direction,
  });

  final Color background;
  final Color lineColor;

  /// Center of each line, from the start of the row.
  final List<double> lines;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    SurfacePainter(
      radius: OhmyuiTokens.radiusSm,
      color: background,
    ).paint(canvas, size);
    final Paint paint = Paint()..color = lineColor;
    for (final double line in lines) {
      final double center = direction == TextDirection.ltr
          ? line
          : size.width - line;
      canvas.drawRect(
        Rect.fromLTRB(center - 0.5, -1, center + 0.5, size.height + 1),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(_GuidesPainter oldDelegate) =>
      background != oldDelegate.background ||
      lineColor != oldDelegate.lineColor ||
      direction != oldDelegate.direction ||
      !listEquals(lines, oldDelegate.lines);
}
