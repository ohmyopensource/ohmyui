// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_step_button.dart
// @description Button that changes a number by one step, and goes on while it
// stays pressed.

import 'dart:async';

import 'package:flutter/widgets.dart';

import '../field/field_box.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';

/// Button at one end of the box of a number field, as high as the box.
///
/// The keyboard does not stop on it: in the field the arrows do the same.
class NumberStepButton extends StatefulWidget {
  /// Creates a button.
  const NumberStepButton({
    super.key,
    required this.icon,
    required this.iconSize,
    required this.label,
    required this.width,
    required this.inset,
    this.isAtStart = false,
    this.isAtEnd = false,
    required this.onStep,
  });

  /// Icon of the button.
  final IconData icon;

  /// Size of the icon.
  final double iconSize;

  /// Name that screen readers read.
  final String label;

  /// Width of the button, without the border of the box.
  final double width;

  /// Space above and below the box that responds to the fingers too.
  final double inset;

  /// Whether the button is at the start of the box. Its line is after it, and
  /// before the other buttons.
  final bool isAtStart;

  /// Whether the button is at the end of the box.
  final bool isAtEnd;

  /// Called for each step. When null, the button is disabled.
  final VoidCallback? onStep;

  @override
  State<NumberStepButton> createState() => _NumberStepButtonState();
}

class _NumberStepButtonState extends State<NumberStepButton> {
  /// Time before a button that stays pressed goes on, and between its steps.
  static const Duration _delay = Duration(milliseconds: 400);
  static const Duration _interval = Duration(milliseconds: 60);

  Timer? _timer;
  bool _isHovered = false;
  bool _isPressed = false;

  @override
  void didUpdateWidget(NumberStepButton oldWidget) {
    super.didUpdateWidget(oldWidget);
    // The number is at its limit.
    if (widget.onStep == null) {
      _timer?.cancel();
      _isPressed = false;
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _start() {
    final VoidCallback? onStep = widget.onStep;
    if (onStep == null) return;
    setState(() => _isPressed = true);
    // Click sound on Android, as the native controls.
    Feedback.forTap(context);
    onStep();
    _goOnAfter(_delay);
  }

  void _goOnAfter(Duration time) {
    _timer?.cancel();
    _timer = Timer(time, () {
      final VoidCallback? onStep = widget.onStep;
      if (onStep == null) return;
      onStep();
      _goOnAfter(_interval);
    });
  }

  void _stop() {
    _timer?.cancel();
    setState(() => _isPressed = false);
  }

  @override
  Widget build(BuildContext context) {
    final bool isEnabled = widget.onStep != null;
    return Semantics(
      container: true,
      button: true,
      enabled: isEnabled,
      label: widget.label,
      onTap: widget.onStep,
      child: MouseRegion(
        cursor: WidgetStateMouseCursor.adaptiveClickable.resolve(<WidgetState>{
          if (!isEnabled) WidgetState.disabled,
        }),
        onEnter: (_) => setState(() => _isHovered = true),
        onExit: (_) => setState(() => _isHovered = false),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onTapDown: (TapDownDetails details) => _start(),
          onTapUp: (TapUpDetails details) => _stop(),
          onTapCancel: _stop,
          child: Opacity(
            opacity: isEnabled ? 1 : 0.4,
            child: _content(
              context,
              isActive: isEnabled && (_isHovered || _isPressed),
            ),
          ),
        ),
      ),
    );
  }

  Widget _content(BuildContext context, {required bool isActive}) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    const double border = FieldBox.borderWidth;
    const Radius corner = Radius.circular(OhmyuiTokens.radiusMd - border);
    final Widget line = SizedBox(
      width: border,
      child: ColoredBox(
        color: theme.isDark ? neutral.shade300 : neutral.shade200,
      ),
    );
    return Padding(
      padding: EdgeInsetsDirectional.only(
        top: widget.inset + border,
        bottom: widget.inset + border,
        start: widget.isAtStart ? border : 0,
        end: widget.isAtEnd ? border : 0,
      ),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: !isActive
              ? null
              : theme.isDark
              ? neutral.shade300
              : neutral.shade100,
          borderRadius: BorderRadiusDirectional.horizontal(
            start: widget.isAtStart ? corner : Radius.zero,
            end: widget.isAtEnd ? corner : Radius.zero,
          ),
        ),
        child: SizedBox(
          width: widget.width,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              if (!widget.isAtStart) line,
              Expanded(
                child: Icon(
                  widget.icon,
                  size: widget.iconSize,
                  color: !isActive
                      ? theme.colors.textSubtle
                      : theme.isDark
                      ? neutral.shade800
                      : neutral.shade700,
                ),
              ),
              if (widget.isAtStart) line,
            ],
          ),
        ),
      ),
    );
  }
}
