// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast.dart
// @description ohmyuiToast: shows success, error, warning, info and neutral
// toasts from anywhere in the application, in one of six places of the screen,
// and closes them. OhmyuiToastContainer draws them.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';

/// Meaning and color of a toast.
enum OhmyuiToastVariant {
  /// Something went well.
  success,

  /// Something went wrong.
  error,

  /// Something needs attention.
  warning,

  /// Something to know.
  info,

  /// Any other message.
  neutral,
}

/// Place of the screen where a toast appears. On a screen up to 480 pixels wide
/// the toasts take its whole width, at the top or at the bottom.
enum OhmyuiToastPosition {
  /// At the top, on the side where the text starts.
  topStart,

  /// At the top, in the center.
  topCenter,

  /// At the top, on the side where the text ends.
  topEnd,

  /// At the bottom, on the side where the text starts.
  bottomStart,

  /// At the bottom, in the center.
  bottomCenter,

  /// At the bottom, on the side where the text ends.
  bottomEnd;

  /// Whether the toasts are at the bottom of the screen.
  bool get isBottom => switch (this) {
    topStart || topCenter || topEnd => false,
    bottomStart || bottomCenter || bottomEnd => true,
  };
}

/// Button inside a toast. It closes the toast.
@immutable
class OhmyuiToastAction {
  /// Creates a button.
  const OhmyuiToastAction({required this.label, required this.onPressed});

  /// Text of the button.
  final String label;

  /// Called when the button is pressed, before the toast closes.
  final VoidCallback onPressed;
}

/// Toast on the screen.
@immutable
class OhmyuiToast {
  /// Creates a toast.
  const OhmyuiToast({
    required this.id,
    required this.message,
    required this.variant,
    required this.title,
    required this.duration,
    required this.position,
    required this.dismissible,
    this.action,
    this.isPaused = false,
    this.isLeaving = false,
  });

  /// Identifier that [OhmyuiToastController.show] returned.
  final String id;

  /// Text of the toast.
  final String message;

  /// Meaning and color.
  final OhmyuiToastVariant variant;

  /// Bold text above the message.
  final String title;

  /// Time before the toast closes, zero for one that stays.
  final Duration duration;

  /// Place of the screen.
  final OhmyuiToastPosition position;

  /// Whether the user can close the toast.
  final bool dismissible;

  /// Button inside the toast.
  final OhmyuiToastAction? action;

  /// Whether the application stopped its time.
  final bool isPaused;

  /// Whether the toast is going away.
  final bool isLeaving;

  OhmyuiToast _copyWith({bool? isPaused, bool? isLeaving}) => OhmyuiToast(
    id: id,
    message: message,
    variant: variant,
    title: title,
    duration: duration,
    position: position,
    dismissible: dismissible,
    action: action,
    isPaused: isPaused ?? this.isPaused,
    isLeaving: isLeaving ?? this.isLeaving,
  );
}

/// Toasts of the application.
///
/// It needs no context, so any code can call it, with one
/// `OhmyuiToastContainer` around the application:
///
/// ```dart
/// ohmyuiToast.success('Your exam plan is saved.');
/// ```
final OhmyuiToastController ohmyuiToast = OhmyuiToastController();

/// Shows and closes toasts. [ohmyuiToast] is the one of the application.
///
/// A toast closes when its time ends, with its close button, with a swipe, with
/// Escape or with [dismiss]. Its time stops under the mouse, with the focus
/// inside and while the user drags it.
class OhmyuiToastController extends ChangeNotifier {
  /// Creates a controller without toasts.
  OhmyuiToastController();

  static int _lastId = 0;

  Duration _duration = const Duration(seconds: 4);
  Duration _errorDuration = const Duration(seconds: 6);
  OhmyuiToastPosition _position = OhmyuiToastPosition.topEnd;
  int _maxPerPosition = 5;
  List<OhmyuiToast> _toasts = const <OhmyuiToast>[];

  /// Toasts on the screen, from the oldest to the newest.
  List<OhmyuiToast> get toasts => _toasts;

  /// Sets what the next toasts take when they do not say it.
  @internal
  void configure({
    required Duration duration,
    required Duration errorDuration,
    required OhmyuiToastPosition position,
    required int maxPerPosition,
  }) {
    _duration = duration;
    _errorDuration = errorDuration;
    _position = position;
    _maxPerPosition = maxPerPosition;
  }

  /// Shows a toast, and returns its identifier.
  ///
  /// The oldest toast of a full [position] closes. A toast with a [duration] of
  /// zero stays until it is closed. The toasts take the [duration] and the
  /// [position] of the container when they do not have their own.
  String show(
    String message, {
    OhmyuiToastVariant variant = OhmyuiToastVariant.neutral,
    String title = '',
    Duration? duration,
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) {
    final OhmyuiToast toast = OhmyuiToast(
      id: 'ohmyui-toast-${++_lastId}',
      message: message,
      variant: variant,
      title: title,
      duration:
          duration ??
          (variant == OhmyuiToastVariant.error ? _errorDuration : _duration),
      position: position ?? _position,
      dismissible: dismissible,
      action: action,
    );
    final List<OhmyuiToast> present = <OhmyuiToast>[
      for (final OhmyuiToast other in _toasts)
        if (other.position == toast.position && !other.isLeaving) other,
    ];
    // The new toast needs a place among the ones that fit.
    final int free = math.max(1, _maxPerPosition) - 1;
    for (final OhmyuiToast other in present.take(
      math.max(0, present.length - free),
    )) {
      dismiss(other.id);
    }
    _update(<OhmyuiToast>[..._toasts, toast]);
    return toast.id;
  }

  /// Shows a success toast, as [show].
  String success(
    String message, {
    String title = '',
    Duration? duration,
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) => show(
    message,
    variant: OhmyuiToastVariant.success,
    title: title,
    duration: duration,
    position: position,
    dismissible: dismissible,
    action: action,
  );

  /// Shows an error toast, as [show]. It stays longer than the others.
  String error(
    String message, {
    String title = '',
    Duration? duration,
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) => show(
    message,
    variant: OhmyuiToastVariant.error,
    title: title,
    duration: duration,
    position: position,
    dismissible: dismissible,
    action: action,
  );

  /// Shows a warning toast, as [show].
  String warning(
    String message, {
    String title = '',
    Duration? duration,
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) => show(
    message,
    variant: OhmyuiToastVariant.warning,
    title: title,
    duration: duration,
    position: position,
    dismissible: dismissible,
    action: action,
  );

  /// Shows an info toast, as [show].
  String info(
    String message, {
    String title = '',
    Duration? duration,
    OhmyuiToastPosition? position,
    bool dismissible = true,
    OhmyuiToastAction? action,
  }) => show(
    message,
    variant: OhmyuiToastVariant.info,
    title: title,
    duration: duration,
    position: position,
    dismissible: dismissible,
    action: action,
  );

  /// Closes the toast [id], with its exit.
  void dismiss(String id) {
    // Without a container there is no exit to wait for.
    if (!hasListeners) return remove(id);
    _change(id, (OhmyuiToast toast) => toast._copyWith(isLeaving: true));
  }

  /// Closes every toast.
  void dismissAll() {
    for (final OhmyuiToast toast in _toasts) {
      dismiss(toast.id);
    }
  }

  /// Closes every toast in one [position].
  void dismissPosition(OhmyuiToastPosition position) {
    for (final OhmyuiToast toast in _toasts) {
      if (toast.position == position) dismiss(toast.id);
    }
  }

  /// Stops the time of the toast [id].
  void pause(String id) =>
      _change(id, (OhmyuiToast toast) => toast._copyWith(isPaused: true));

  /// Starts again the time of the toast [id], from where it stopped.
  void resume(String id) =>
      _change(id, (OhmyuiToast toast) => toast._copyWith(isPaused: false));

  /// Takes the toast [id] away at once, at the end of its exit.
  @internal
  void remove(String id) => _update(<OhmyuiToast>[
    for (final OhmyuiToast toast in _toasts)
      if (toast.id != id) toast,
  ]);

  /// Changes the toast [id], unless it is going away.
  void _change(String id, OhmyuiToast Function(OhmyuiToast toast) change) {
    if (!_toasts.any((OhmyuiToast toast) => toast.id == id)) return;
    _update(<OhmyuiToast>[
      for (final OhmyuiToast toast in _toasts)
        toast.id == id && !toast.isLeaving ? change(toast) : toast,
    ]);
  }

  void _update(List<OhmyuiToast> toasts) {
    _toasts = List<OhmyuiToast>.unmodifiable(toasts);
    notifyListeners();
  }
}
