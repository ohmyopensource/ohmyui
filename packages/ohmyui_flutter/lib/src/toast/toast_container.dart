// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast_container.dart
// @description OhmyuiToastContainer: draws the toasts of ohmyuiToast above the
// application, in a stack for each place of the screen that has some.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../tokens/tokens.dart';
import 'toast.dart';
import 'toast_item.dart';

/// Shows the toasts of `ohmyuiToast` above the application.
///
/// Put it once, inside the `OhmyuiTheme`, in the `builder` of the application:
/// there it is above the pages and the dialogs, and knows the language and the
/// size of the screen. Its parameters are what a toast takes when it does not
/// say it.
///
/// ```dart
/// OhmyuiTheme(
///   child: MaterialApp(
///     builder: (BuildContext context, Widget? child) =>
///         OhmyuiToastContainer(child: child!),
///     home: const HomePage(),
///   ),
/// )
/// ```
class OhmyuiToastContainer extends StatefulWidget {
  /// Creates the place of the toasts.
  const OhmyuiToastContainer({
    super.key,
    this.controller,
    this.duration = const Duration(seconds: 4),
    this.errorDuration = const Duration(seconds: 6),
    this.position = OhmyuiToastPosition.topEnd,
    this.maxPerPosition = 5,
    required this.child,
  });

  /// Controller of the toasts. When null, `ohmyuiToast`.
  final OhmyuiToastController? controller;

  /// Time before a toast closes, zero for the toasts that stay.
  final Duration duration;

  /// Time before an error toast closes.
  final Duration errorDuration;

  /// Place of the screen.
  final OhmyuiToastPosition position;

  /// Toasts that fit in one place. A new one closes the oldest.
  final int maxPerPosition;

  /// The application.
  final Widget child;

  @override
  State<OhmyuiToastContainer> createState() => _OhmyuiToastContainerState();
}

class _OhmyuiToastContainerState extends State<OhmyuiToastContainer> {
  OhmyuiToastController get _controller => widget.controller ?? ohmyuiToast;

  @override
  void initState() {
    super.initState();
    _configure();
  }

  @override
  void didUpdateWidget(OhmyuiToastContainer oldWidget) {
    super.didUpdateWidget(oldWidget);
    _configure();
  }

  void _configure() => _controller.configure(
    duration: widget.duration,
    errorDuration: widget.errorDuration,
    position: widget.position,
    maxPerPosition: widget.maxPerPosition,
  );

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.passthrough,
      children: <Widget>[
        widget.child,
        Positioned.fill(
          child: ListenableBuilder(
            listenable: _controller,
            builder: _buildStacks,
          ),
        ),
      ],
    );
  }

  Widget _buildStacks(BuildContext context, Widget? _) {
    final List<OhmyuiToast> toasts = _controller.toasts;
    if (toasts.isEmpty) return const SizedBox.shrink();
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.region,
      label: OhmyuiI18n.of(context).toast.label,
      child: Stack(
        fit: StackFit.expand,
        children: <Widget>[
          for (final OhmyuiToastPosition position in OhmyuiToastPosition.values)
            if (toasts.any((OhmyuiToast toast) => toast.position == position))
              _buildStack(context, position, <OhmyuiToast>[
                for (final OhmyuiToast toast in toasts)
                  if (toast.position == position) toast,
              ]),
        ],
      ),
    );
  }

  Widget _buildStack(
    BuildContext context,
    OhmyuiToastPosition position,
    List<OhmyuiToast> toasts,
  ) {
    final bool isNarrow = MediaQuery.sizeOf(context).width <= 480;
    final double edge = isNarrow
        ? OhmyuiTokens.spacing2
        : OhmyuiTokens.spacing4;
    // The parts of the screen that the device covers, with the keyboard.
    final EdgeInsets covered = MediaQuery.paddingOf(context);
    final double keyboard = MediaQuery.viewInsetsOf(context).bottom;
    return Padding(
      key: ValueKey<OhmyuiToastPosition>(position),
      padding: covered.copyWith(bottom: math.max(covered.bottom, keyboard)),
      child: Align(
        alignment: switch (position) {
          OhmyuiToastPosition.topStart => AlignmentDirectional.topStart,
          OhmyuiToastPosition.topCenter => AlignmentDirectional.topCenter,
          OhmyuiToastPosition.topEnd => AlignmentDirectional.topEnd,
          OhmyuiToastPosition.bottomStart => AlignmentDirectional.bottomStart,
          OhmyuiToastPosition.bottomCenter => AlignmentDirectional.bottomCenter,
          OhmyuiToastPosition.bottomEnd => AlignmentDirectional.bottomEnd,
        },
        // Toasts that do not fit in the screen go out of it.
        child: OverflowBox(
          alignment: position.isBottom
              ? Alignment.bottomCenter
              : Alignment.topCenter,
          minHeight: 0,
          maxHeight: double.infinity,
          fit: OverflowBoxFit.deferToChild,
          child: SizedBox(
            width: isNarrow ? double.infinity : 380 + 2 * edge,
            child: Padding(
              // Each toast has half of the space between them on its sides.
              padding: EdgeInsets.symmetric(
                vertical: edge - OhmyuiTokens.spacing2 / 2,
                horizontal: edge,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                // At the bottom of the screen the stack grows upward.
                verticalDirection: position.isBottom
                    ? VerticalDirection.up
                    : VerticalDirection.down,
                children: <Widget>[
                  for (final OhmyuiToast toast in toasts)
                    ToastItem(
                      key: ValueKey<String>(toast.id),
                      toast: toast,
                      controller: _controller,
                      origin: _originOf(context, position, isNarrow: isNarrow),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Side of the screen that the toasts come from.
  Offset _originOf(
    BuildContext context,
    OhmyuiToastPosition position, {
    required bool isNarrow,
  }) {
    const double distance = OhmyuiTokens.spacing6;
    final double start = Directionality.of(context) == TextDirection.ltr
        ? -distance
        : distance;
    return switch (position) {
      _ when isNarrow => Offset(0, position.isBottom ? distance : -distance),
      OhmyuiToastPosition.topCenter => const Offset(0, -distance),
      OhmyuiToastPosition.bottomCenter => const Offset(0, distance),
      OhmyuiToastPosition.topStart ||
      OhmyuiToastPosition.bottomStart => Offset(start, 0),
      OhmyuiToastPosition.topEnd ||
      OhmyuiToastPosition.bottomEnd => Offset(-start, 0),
    };
  }
}
