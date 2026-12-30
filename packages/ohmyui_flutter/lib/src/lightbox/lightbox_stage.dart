// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox_stage.dart
// @description Place of the image of a lightbox under the fingers or the mouse:
// the zoom with the buttons, two fingers, a double tap or the wheel, the moves
// of the zoomed image, the swipes and the taps beside the image.

import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter/foundation.dart';

/// Tells the [distance] of a swipe when the finger leaves the screen, and the
/// image that it asks: 1 for the next one, -1 for the previous one, or 0 when it
/// is too short.
typedef LightboxSwipe = void Function(double distance, int step);

/// Start of a drag, with the move that the image has there.
typedef _Drag = ({Offset point, Offset pan});

/// Start of a pinch, with the zoom that the image has there.
typedef _Pinch = ({double distance, double zoom});

/// First tap of a double tap.
typedef _Tap = ({Offset point, Duration time});

/// Place of the image of a lightbox. The points are in the stage, from its top
/// left corner.
class LightboxStage extends ChangeNotifier {
  /// Creates the place of an image that fits its stage.
  LightboxStage({
    required this.isZoomable,
    required this.maxZoom,
    required this.canSwipe,
    required this.onSwiped,
    required this.onTappedBeside,
  });

  /// Factor of the zoom buttons.
  static const double _zoomStep = 1.5;

  /// Zoom of a double tap.
  static const double _doubleTapZoom = 2;

  /// Shortest swipe that changes image.
  static const double _swipeDistance = 60;

  /// Movement after which a press is not a tap.
  static const double _tapDistance = 4;

  /// Longest time between the taps of a double tap.
  static const Duration _doubleTapTime = Duration(milliseconds: 300);

  /// Longest distance between the taps of a double tap.
  static const double _doubleTapDistance = 30;

  /// Whether the image can be zoomed once it is there.
  final bool isZoomable;

  /// Largest zoom.
  final double maxZoom;

  /// Whether a swipe changes image.
  final bool canSwipe;

  /// Called at the end of a swipe.
  final LightboxSwipe onSwiped;

  /// Called on a tap beside the image.
  final VoidCallback onTappedBeside;

  /// Whether the next image is on the left.
  bool isRtl = false;

  Size _size = Size.zero;
  Size? _image;
  double _zoom = 1;
  Offset _pan = Offset.zero;
  double _swipe = 0;
  bool _isDragging = false;

  final Map<int, Offset> _fingers = <int, Offset>{};
  _Drag? _drag;
  _Pinch? _pinch;
  _Tap? _lastTap;
  bool _hasMoved = false;

  /// Zoom of the image, 1 when it fits the stage.
  double get zoom => _zoom;

  /// Move of the zoomed image from the center of the stage.
  Offset get pan => _pan;

  /// Move of the image during a swipe, towards the right.
  double get swipe => _swipe;

  /// Whether the image follows the fingers or the mouse.
  bool get isDragging => _isDragging;

  /// Whether the image can be zoomed now.
  bool get canZoom => isZoomable && _image != null;

  /// Width of the stage.
  double get width => _size.width;

  /// Sets the [size] of the stage and the one of the image that fits it, or null
  /// while there is no [image]. It is for the layout, so it calls no listener.
  void resize(Size size, Size? image) {
    _size = size;
    _image = image;
    _pan = _within(_pan);
  }

  /// Zooms in by a step.
  void zoomIn() => _zoomTo(_zoom * _zoomStep);

  /// Zooms out by a step.
  void zoomOut() => _zoomTo(_zoom / _zoomStep);

  /// Zooms by a [factor], and keeps in its place what is at a [point].
  void zoomBy(double factor, Offset point) =>
      _zoomTo(_zoom * factor, _fromCenter(point));

  /// Fits the image to the stage again.
  void fit() {
    _zoom = 1;
    _pan = Offset.zero;
    notifyListeners();
  }

  /// Starts a drag, a swipe or a pinch.
  void press(int finger, Offset point) {
    _fingers[finger] = point;
    if (_fingers.length == 1) {
      _hasMoved = false;
      _startDrag(point);
      return;
    }
    _hasMoved = true;
    _drag = null;
    _endSwipe(canChange: false);
    if (_fingers.length == 2 && canZoom) {
      _pinch = (distance: _fingersDistance, zoom: _zoom);
    }
  }

  /// Moves the zoomed image or the swiped one, or zooms with two fingers.
  void move(int finger, Offset point) {
    if (!_fingers.containsKey(finger)) return;
    _fingers[finger] = point;
    if (_pinch case final _Pinch pinch when _fingers.length == 2) {
      final Offset center = (_fingers.values.first + _fingers.values.last) / 2;
      _isDragging = true;
      _zoomTo(
        pinch.zoom * _fingersDistance / math.max(pinch.distance, 1),
        _fromCenter(center),
      );
      return;
    }
    final _Drag? drag = _drag;
    if (drag == null) return;
    final Offset distance = point - drag.point;
    if (!_hasMoved && distance.distance < _tapDistance) return;
    _hasMoved = true;
    _isDragging = true;
    if (_zoom > 1) {
      _pan = _within(drag.pan + distance);
    } else if (canSwipe) {
      _swipe = distance.dx;
    }
    notifyListeners();
  }

  /// Ends a drag, a swipe, a pinch or a tap, at a [time].
  void release(int finger, Duration time) {
    final Offset? point = _fingers.remove(finger);
    if (point == null || _continues()) return;
    if (_swipe != 0) {
      _endSwipe(canChange: true);
    } else if (!_hasMoved) {
      _tap(point, time);
    }
  }

  /// Drops a drag that the device interrupts, as with its own gestures.
  void cancel(int finger) {
    if (_fingers.remove(finger) == null || _continues()) return;
    _endSwipe(canChange: false);
  }

  /// Whether another finger goes on after one has left the screen.
  bool _continues() {
    if (_fingers.length < 2) _pinch = null;
    if (_fingers.isNotEmpty) {
      _startDrag(_fingers.values.first);
      return true;
    }
    _drag = null;
    if (_isDragging) {
      _isDragging = false;
      notifyListeners();
    }
    return false;
  }

  void _startDrag(Offset point) => _drag = (point: point, pan: _pan);

  double get _fingersDistance =>
      (_fingers.values.first - _fingers.values.last).distance;

  void _endSwipe({required bool canChange}) {
    final double distance = _swipe;
    if (distance == 0) return;
    _swipe = 0;
    final bool isLong = canChange && distance.abs() >= _swipeDistance;
    onSwiped(
      distance,
      !isLong
          ? 0
          : (distance < 0) == isRtl
          ? -1
          : 1,
    );
    notifyListeners();
  }

  /// On the image a second tap zooms in at its point, or fits it again.
  void _tap(Offset point, Duration time) {
    final _Tap? last = _lastTap;
    _lastTap = null;
    if (!_isOnImage(point)) {
      onTappedBeside();
      return;
    }
    if (!canZoom) return;
    if (last == null ||
        time - last.time >= _doubleTapTime ||
        (point - last.point).distance >= _doubleTapDistance) {
      _lastTap = (point: point, time: time);
    } else if (_zoom > 1) {
      fit();
    } else {
      _zoomTo(_doubleTapZoom, _fromCenter(point));
    }
  }

  bool _isOnImage(Offset point) {
    final Size? image = _image;
    if (image == null) return false;
    final Offset distance = _fromCenter(point) - _pan;
    return distance.dx.abs() <= image.width * _zoom / 2 &&
        distance.dy.abs() <= image.height * _zoom / 2;
  }

  /// Sets the zoom within its limits, and keeps in its place the [point] at a
  /// distance from the center of the stage.
  void _zoomTo(double value, [Offset point = Offset.zero]) {
    if (!canZoom) return;
    final double zoom = math.min(value, maxZoom);
    if (zoom <= 1) {
      fit();
      return;
    }
    final Offset pan = point - (point - _pan) * (zoom / _zoom);
    _zoom = zoom;
    _pan = _within(pan);
    notifyListeners();
  }

  /// Move of the image that keeps it over the stage.
  Offset _within(Offset pan) {
    final Size? image = _image;
    if (image == null) return pan;
    final double x = math.max(0, (image.width * _zoom - _size.width) / 2);
    final double y = math.max(0, (image.height * _zoom - _size.height) / 2);
    return Offset(clampDouble(pan.dx, -x, x), clampDouble(pan.dy, -y, y));
  }

  Offset _fromCenter(Offset point) => point - _size.center(Offset.zero);
}
