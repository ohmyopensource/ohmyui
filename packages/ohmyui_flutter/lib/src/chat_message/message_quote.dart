// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file message_quote.dart
// @description Quote of the message that another one replies to.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import 'message_data.dart';
import 'message_style.dart';

/// Author and first lines of a quoted message, with a bar beside them.
class MessageQuote extends StatelessWidget {
  /// Creates a quote.
  const MessageQuote({
    super.key,
    required this.reply,
    required this.label,
    required this.sortKey,
    required this.colors,
    required this.metrics,
    required this.onPressed,
  });

  static const double _bar = 3;

  /// The quoted message.
  final OhmyuiChatReply reply;

  /// Text that screen readers read when the quote is a button.
  final String label;

  /// Place of the button in the order of the screen readers.
  final SemanticsSortKey sortKey;

  /// Colors of the message.
  final MessageColors colors;

  /// Measures of the message.
  final MessageMetrics metrics;

  /// Called when the quote is pressed. When null, it is only a text.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final VoidCallback? onPressed = this.onPressed;
    // The message reads it with its own text.
    if (onPressed == null) {
      return ExcludeSemantics(child: _box(const <WidgetState>{}));
    }
    return Semantics(
      sortKey: sortKey,
      child: Pressable(
        label: label,
        onPressed: (Offset? position) => onPressed(),
        builder: (BuildContext context, Set<WidgetState> states) =>
            _box(states),
      ),
    );
  }

  Widget _box(Set<WidgetState> states) {
    return CustomPaint(
      foregroundPainter: SurfacePainter(
        radius: OhmyuiTokens.radiusXs,
        ringColor: states.contains(WidgetState.focused) ? colors.focus : null,
        ringOffset: 0,
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(OhmyuiTokens.radiusXs),
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: pressedLayerOf(colors, states),
            border: BorderDirectional(
              start: BorderSide(color: colors.accent, width: _bar),
            ),
          ),
          child: Padding(
            padding: const EdgeInsetsDirectional.fromSTEB(
              _bar + OhmyuiTokens.spacing2,
              OhmyuiTokens.spacing1,
              OhmyuiTokens.spacing2,
              OhmyuiTokens.spacing1,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OhmyuiTokens.spacing0_5,
              children: <Widget>[
                Text(
                  reply.author,
                  style: TextStyle(
                    color: colors.accent,
                    fontSize: metrics.small,
                    fontWeight: OhmyuiTokens.fontWeightSemibold,
                  ),
                ),
                Text(
                  reply.text,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: colors.subtle,
                    fontSize: metrics.small,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
