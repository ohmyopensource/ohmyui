// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file emoji_picker.dart
// @description Emoji that OhmyuiReactions offers in its popover.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'reaction_list.dart';

/// Emoji to choose, on more lines when they do not fit in one.
class EmojiPicker extends StatefulWidget {
  /// Creates the emoji.
  const EmojiPicker({
    super.key,
    required this.options,
    required this.reactions,
    required this.color,
    required this.size,
    required this.fontSize,
    required this.onPicked,
  });

  /// The emoji.
  final List<String> options;

  /// Reactions of now, to mark the ones of the user.
  final List<OhmyuiReaction> reactions;

  /// Color of the ones of the user and of the focus.
  final OhmyuiColorSet color;

  /// Side of an emoji, without its touch area.
  final double size;

  /// Size of the text of an emoji.
  final double fontSize;

  /// Called with the emoji that the user chooses.
  final ValueChanged<String> onPicked;

  @override
  State<EmojiPicker> createState() => _EmojiPickerState();
}

class _EmojiPickerState extends State<EmojiPicker> {
  final List<FocusNode> _nodes = <FocusNode>[];

  @override
  void initState() {
    super.initState();
    _updateNodes();
  }

  @override
  void didUpdateWidget(EmojiPicker oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateNodes();
  }

  @override
  void dispose() {
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateNodes() {
    while (_nodes.length < widget.options.length) {
      _nodes.add(FocusNode());
    }
    while (_nodes.length > widget.options.length) {
      _nodes.removeLast().dispose();
    }
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final int current = _nodes.indexWhere(
      (FocusNode node) => node.hasPrimaryFocus,
    );
    final int? next = current < 0
        ? null
        : reactionMove(
            event,
            current,
            _nodes.length,
            isLtr: Directionality.of(context) == TextDirection.ltr,
            isOnLines: true,
          );
    if (next == null) return KeyEventResult.ignored;
    _nodes[next].requestFocus();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: _handleKey,
      child: Wrap(
        // The space between two emoji is a part of their touch area.
        spacing: isTouchPlatform ? 0 : OhmyuiTokens.spacing0_5,
        runSpacing: isTouchPlatform ? 0 : OhmyuiTokens.spacing0_5,
        alignment: isTouchPlatform ? WrapAlignment.center : WrapAlignment.start,
        children: <Widget>[
          for (final (int index, String emoji) in widget.options.indexed)
            _option(emoji, _nodes[index]),
        ],
      ),
    );
  }

  Widget _option(String emoji, FocusNode node) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final Color strong = widget.color.strong;
    final bool isChosen = hasReacted(widget.reactions, emoji);
    return Pressable(
      label: emoji,
      semantics: SemanticsProperties(button: true, selected: isChosen),
      focusNode: node,
      onPressed: (Offset? position) => widget.onPicked(emoji),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        final double tint =
            (isChosen ? reactionTintOf(theme) : 0) +
            (isActive ? reactionHoverOf(theme) : 0);
        return CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusMd,
            color: strong.withValues(alpha: strong.a * tint),
            borderColor: isChosen ? strong : null,
            borderWidth: OhmyuiTokens.borderWidthXs,
            ringColor: states.contains(WidgetState.focused)
                ? widget.color.focus
                : null,
            ringOffset: 0,
          ),
          child: ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: widget.size,
              minHeight: widget.size,
            ),
            child: Center(
              widthFactor: 1,
              heightFactor: 1,
              child: Text(emoji, style: emojiStyleOf(theme, widget.fontSize)),
            ),
          ),
        );
      },
    );
  }
}

/// How much of the color is in the background of a reaction of the user.
double reactionTintOf(OhmyuiThemeData theme) => theme.isDark ? 0.22 : 0.12;

/// How much of the color is over a reaction under the mouse.
double reactionHoverOf(OhmyuiThemeData theme) => theme.isDark ? 0.14 : 0.08;

/// Style of an emoji.
TextStyle emojiStyleOf(OhmyuiThemeData theme, double fontSize) => TextStyle(
  color: theme.colors.textDefault,
  fontFamily: theme.bodyFontFamily,
  fontSize: fontSize,
  fontWeight: OhmyuiTokens.fontWeightRegular,
  height: OhmyuiTokens.fontLineHeightNone,
  leadingDistribution: TextLeadingDistribution.even,
  decoration: TextDecoration.none,
);
