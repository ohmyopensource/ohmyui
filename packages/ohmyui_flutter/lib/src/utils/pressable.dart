// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pressable.dart
// @description Behavior that every control to press shares: tap, mouse,
// keyboard, focus, screen readers, the feedback of the platform and the
// smallest touch area. Each control draws itself from the current states.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import 'touch_target.dart';

/// Draws a control from its current states.
typedef PressableBuilder = Widget Function(
  BuildContext context,
  Set<WidgetState> states,
);

/// Control that calls [onPressed] when it is tapped, clicked, activated with
/// Enter or Space, or by a screen reader.
///
/// Screen readers read [label] and [value], not what [builder] draws. Without a
/// [label] they read the texts of its content, as one.
class Pressable extends StatefulWidget {
  /// Creates a control to press.
  const Pressable({
    super.key,
    this.label,
    this.value = '',
    this.semantics = const SemanticsProperties(button: true),
    this.enlarged = true,
    required this.onPressed,
    bool? focusable,
    this.focusNode,
    this.autofocus = false,
    required this.builder,
  }) : focusable = focusable ?? onPressed != null;

  /// Name of the control. When null, the texts of its content.
  final String? label;

  /// State of the control in words, such as "Loading".
  final String value;

  /// What the control is for screen readers: a button by default.
  final SemanticsProperties semantics;

  /// Whether the control takes at least the touch area of the platform.
  final bool enlarged;

  /// Called with the position of the tap on the screen, or null when the
  /// control is activated without a pointer. When null, the control does not
  /// respond.
  final ValueChanged<Offset?>? onPressed;

  /// Whether the control takes the focus. By default only when it responds.
  final bool focusable;

  /// Focus of the control.
  final FocusNode? focusNode;

  /// Whether the control takes the focus when it appears.
  final bool autofocus;

  /// Draws the control.
  final PressableBuilder builder;

  @override
  State<Pressable> createState() => _PressableState();
}

class _PressableState extends State<Pressable> {
  bool _hovered = false;
  bool _focused = false;
  bool _pressed = false;
  Offset? _tapPosition;

  late final Map<Type, Action<Intent>> _actions = <Type, Action<Intent>>{
    ActivateIntent: CallbackAction<ActivateIntent>(
      onInvoke: (ActivateIntent intent) => _activate(),
    ),
    ButtonActivateIntent: CallbackAction<ButtonActivateIntent>(
      onInvoke: (ButtonActivateIntent intent) => _activate(),
    ),
  };

  void _activate([Offset? position]) {
    final ValueChanged<Offset?>? onPressed = widget.onPressed;
    if (onPressed == null) return;
    // Click sound on Android, nothing on iOS, as the native controls.
    Feedback.forTap(context);
    onPressed(position);
  }

  void _setPressed(bool value) {
    if (_pressed != value) setState(() => _pressed = value);
  }

  @override
  void didUpdateWidget(Pressable oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.onPressed == null) _pressed = false;
  }

  @override
  Widget build(BuildContext context) {
    final bool enabled = widget.onPressed != null;
    final Set<WidgetState> states = <WidgetState>{
      if (!enabled) WidgetState.disabled,
      if (enabled && _hovered) WidgetState.hovered,
      if (enabled && _pressed) WidgetState.pressed,
      if (_focused) WidgetState.focused,
    };
    final Widget control = Semantics(
      container: true,
      enabled: enabled,
      label: widget.label,
      value: widget.value,
      onTap: enabled ? _activate : null,
      child: Semantics.fromProperties(
        properties: widget.semantics,
        child: FocusableActionDetector(
          enabled: widget.focusable,
          focusNode: widget.focusNode,
          autofocus: widget.autofocus,
          mouseCursor: WidgetStateMouseCursor.adaptiveClickable.resolve(states),
          actions: _actions,
          onShowHoverHighlight: (bool value) =>
              setState(() => _hovered = value),
          onShowFocusHighlight: (bool value) =>
              setState(() => _focused = value),
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            onTapDown: enabled
                ? (TapDownDetails details) {
                    _tapPosition = details.globalPosition;
                    _setPressed(true);
                  }
                : null,
            onTapUp: enabled
                ? (TapUpDetails details) => _setPressed(false)
                : null,
            onTapCancel: enabled ? () => _setPressed(false) : null,
            onTap: enabled ? () => _activate(_tapPosition) : null,
            child: TouchTarget(
              size: widget.enlarged ? touchTargetSize : 0,
              child: ExcludeSemantics(
                excluding: widget.label != null,
                child: widget.builder(context, states),
              ),
            ),
          ),
        ),
      ),
    );
    return widget.label == null ? MergeSemantics(child: control) : control;
  }
}
