// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file modal.dart
// @description showOhmyuiModal: a dialog above the page, centered, as a drawer
// on one side or on the full screen, with a header, a body that scrolls and a
// footer.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../button/button.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Place of a modal.
enum OhmyuiModalType {
  /// In the center of the screen, or at the bottom of a screen up to 480 pixels
  /// wide, as a phone.
  center,

  /// On the side where the text starts, as high as the screen.
  drawerStart,

  /// On the side where the text ends, as high as the screen.
  drawerEnd,

  /// At the top, as wide as the screen.
  drawerTop,

  /// At the bottom, as wide as the screen.
  drawerBottom,

  /// On the full screen.
  fullscreen,
}

/// Largest width of a modal in the center of the screen.
enum OhmyuiModalSize {
  /// 320 pixels.
  xs,

  /// 480 pixels.
  sm,

  /// 600 pixels.
  md,

  /// 780 pixels.
  lg,

  /// 980 pixels.
  xl,
}

/// Opens a modal above the page, and completes when it closes.
///
/// The close button, the backdrop, the Escape key and the back gesture of
/// Android close it with null. Its content closes it with a value through
/// [Navigator.pop].
///
/// With a [confirmLabel] the footer has the cancel and the confirm button. The
/// confirm button closes the modal with the value that [onConfirmed] returns:
///
/// ```dart
/// final bool? confirmed = await showOhmyuiModal<bool>(
///   context: context,
///   title: 'Withdraw from the exam?',
///   confirmLabel: 'Withdraw',
///   confirmVariant: .error,
///   onConfirmed: () => true,
///   builder: (BuildContext context) => const Text('You can enroll again.'),
/// );
/// ```
///
/// - [type] and [size] set its place and its width. [drawerSize] is the width of
///   the drawers on the sides, [sheetSize] the height of the ones at the top and
///   at the bottom, which without it are as high as their content.
/// - [title] and [subtitle] are in the header, with the close button when
///   [showCloseButton] is true. [semanticLabel] is the name that screen readers
///   read for a modal without a title.
/// - With [closeOnBackdrop] false a tap on the backdrop does not close it. A
///   [persistent] modal closes only from its buttons. When it stays open, it
///   shakes.
/// - With [closeOnConfirm] false the confirm button only calls [onConfirmed].
/// - [footerBuilder] builds other content of the footer. A [Row] with
///   [MainAxisSize.min] keeps its buttons as wide as their labels.
/// - [useRootNavigator] shows it above the whole application, and not only above
///   the closest [Navigator].
Future<T?> showOhmyuiModal<T extends Object?>({
  required BuildContext context,
  OhmyuiModalType type = OhmyuiModalType.center,
  OhmyuiModalSize size = OhmyuiModalSize.md,
  double drawerSize = 480,
  double? sheetSize,
  String title = '',
  String subtitle = '',
  String semanticLabel = '',
  bool showCloseButton = true,
  bool closeOnBackdrop = true,
  bool persistent = false,
  String confirmLabel = '',
  String cancelLabel = '',
  OhmyuiButtonVariant confirmVariant = OhmyuiButtonVariant.primary,
  ValueGetter<T?>? onConfirmed,
  bool closeOnConfirm = true,
  WidgetBuilder? footerBuilder,
  bool useRootNavigator = true,
  required WidgetBuilder builder,
}) {
  final NavigatorState navigator = Navigator.of(
    context,
    rootNavigator: useRootNavigator,
  );
  final CapturedThemes themes = InheritedTheme.capture(
    from: context,
    to: navigator.context,
  );
  final GlobalKey<_ModalState<T>> modal = GlobalKey<_ModalState<T>>();
  return navigator.push<T>(
    RawDialogRoute<T>(
      barrierLabel: OhmyuiI18n.of(context).modal.close,
      barrierColor: Color.fromRGBO(
        0,
        0,
        0,
        OhmyuiTheme.of(context).isDark ? 0.7 : 0.5,
      ),
      transitionDuration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationNormal,
      traversalEdgeBehavior: TraversalEdgeBehavior.closedLoop,
      barrierBuilder:
          (BuildContext context, RouteBarrierDetails details, Widget barrier) {
            return FadeTransition(
              opacity: details.animation.drive(
                CurveTween(curve: OhmyuiTokens.transitionEasingEaseInOut),
              ),
              child: ModalBarrier(
                color: details.barrierColor,
                semanticsLabel: details.barrierLabel,
                barrierSemanticsDismissible: closeOnBackdrop && !persistent,
                onDismiss: () {
                  if (closeOnBackdrop) {
                    // A persistent modal does not let the route close.
                    Navigator.maybePop(context);
                  } else {
                    modal.currentState?.shake();
                  }
                },
              ),
            );
          },
      // The modal has its own transitions.
      transitionBuilder: (
        BuildContext context,
        Animation<double> animation,
        Animation<double> secondaryAnimation,
        Widget child,
      ) => child,
      pageBuilder:
          (
            BuildContext context,
            Animation<double> animation,
            Animation<double> secondaryAnimation,
          ) => themes.wrap(
            _Modal<T>(
              key: modal,
              animation: animation,
              type: type,
              size: size,
              drawerSize: drawerSize,
              sheetSize: sheetSize,
              title: title,
              subtitle: subtitle,
              semanticLabel: semanticLabel,
              showCloseButton: showCloseButton,
              persistent: persistent,
              confirmLabel: confirmLabel,
              cancelLabel: cancelLabel,
              confirmVariant: confirmVariant,
              onConfirmed: onConfirmed,
              closeOnConfirm: closeOnConfirm,
              footerBuilder: footerBuilder,
              builder: builder,
            ),
          ),
    ),
  );
}

/// Content of the route of a modal: its place, its transitions and its parts.
class _Modal<T extends Object?> extends StatefulWidget {
  const _Modal({
    super.key,
    required this.animation,
    required this.type,
    required this.size,
    required this.drawerSize,
    required this.sheetSize,
    required this.title,
    required this.subtitle,
    required this.semanticLabel,
    required this.showCloseButton,
    required this.persistent,
    required this.confirmLabel,
    required this.cancelLabel,
    required this.confirmVariant,
    required this.onConfirmed,
    required this.closeOnConfirm,
    required this.footerBuilder,
    required this.builder,
  });

  /// Transition of the route.
  final Animation<double> animation;
  final OhmyuiModalType type;
  final OhmyuiModalSize size;
  final double drawerSize;
  final double? sheetSize;
  final String title;
  final String subtitle;
  final String semanticLabel;
  final bool showCloseButton;
  final bool persistent;
  final String confirmLabel;
  final String cancelLabel;
  final OhmyuiButtonVariant confirmVariant;
  final ValueGetter<T?>? onConfirmed;
  final bool closeOnConfirm;
  final WidgetBuilder? footerBuilder;
  final WidgetBuilder builder;

  @override
  State<_Modal<T>> createState() => _ModalState<T>();
}

class _ModalState<T extends Object?> extends State<_Modal<T>>
    with SingleTickerProviderStateMixin {
  /// Side of the close button.
  static const double _closeSize = OhmyuiTokens.spacing7;

  /// Width of the lines of the header and of the footer.
  static const double _lineWidth = 1.5;

  /// Position of a modal that shakes, as a part of the distance.
  static final Animatable<double> _shakes = TweenSequence<double>(
    <TweenSequenceItem<double>>[
      for (final (double begin, double end, double weight)
          in <(double, double, double)>[
            (0, -1, 15),
            (-1, 1, 15),
            (1, -0.625, 15),
            (-0.625, 0.625, 15),
            (0.625, -0.375, 15),
            (-0.375, 0, 25),
          ])
        TweenSequenceItem<double>(
          tween: Tween<double>(
            begin: begin,
            end: end,
          ).chain(CurveTween(curve: const Cubic(0.36, 0.07, 0.19, 0.97))),
          weight: weight,
        ),
    ],
  );

  late final CurvedAnimation _entrance = CurvedAnimation(
    parent: widget.animation,
    curve: OhmyuiTokens.transitionEasingEaseInOut,
    reverseCurve: OhmyuiTokens.transitionEasingEaseInOut.flipped,
  );
  late final AnimationController _shake = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 400),
  );

  @override
  void dispose() {
    _entrance.dispose();
    _shake.dispose();
    super.dispose();
  }

  /// Tells that the modal stays open.
  void shake() {
    if (!reducesMotionOf(context)) _shake.forward(from: 0);
  }

  void _confirm() {
    final T? result = widget.onConfirmed?.call();
    if (!widget.closeOnConfirm || !mounted) return;
    // The application can have closed the modal by itself.
    if (ModalRoute.isCurrentOf(context) ?? false) {
      Navigator.pop<T>(context, result);
    }
  }

  @override
  Widget build(BuildContext context) {
    final bool isPhone = MediaQuery.sizeOf(context).width <= 480;
    final bool isSheet = widget.type == OhmyuiModalType.center && isPhone;
    final bool isFloating = widget.type == OhmyuiModalType.center && !isPhone;
    return PopScope<Object?>(
      canPop: !widget.persistent,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) shake();
      },
      child: Padding(
        // The keyboard does not cover the modal.
        padding:
            MediaQuery.viewInsetsOf(context) +
            (isFloating ? MediaQuery.paddingOf(context) : EdgeInsets.zero),
        child: MediaQuery.removeViewInsets(
          context: context,
          removeLeft: true,
          removeTop: true,
          removeRight: true,
          removeBottom: true,
          child: LayoutBuilder(
            builder: (BuildContext context, BoxConstraints constraints) {
              final _ModalPlace place = _placeOf(
                context,
                constraints.biggest,
                isPhone: isPhone,
              );
              return Align(
                alignment: place.alignment,
                child: ConstrainedBox(
                  constraints: place.constraints,
                  child: _moving(
                    _dialog(OhmyuiTheme.of(context), place),
                    isSheet: isSheet,
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }

  /// Side, size and corners of the modal in the [space] of the screen.
  _ModalPlace _placeOf(
    BuildContext context,
    Size space, {
    required bool isPhone,
  }) {
    const Radius corner = Radius.circular(OhmyuiTokens.radiusLg);
    final double drawerWidth = isPhone
        ? space.width
        : math.min(widget.drawerSize, space.width);
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;

    BoxConstraints sheet(double part) {
      final double most = space.height * part;
      final double? height = widget.sheetSize;
      return BoxConstraints(
        minWidth: space.width,
        maxWidth: space.width,
        minHeight: height == null ? 0 : math.min(height, most),
        maxHeight: height == null ? most : math.min(height, most),
      );
    }

    return switch (widget.type) {
      OhmyuiModalType.center when isPhone => (
        alignment: Alignment.bottomCenter,
        constraints: BoxConstraints(
          minWidth: space.width,
          maxWidth: space.width,
          maxHeight: space.height * 0.92,
        ),
        corners: const BorderRadius.vertical(top: corner),
        touches: (left: true, top: false, right: true, bottom: true),
      ),
      OhmyuiModalType.center => (
        alignment: Alignment.center,
        constraints:
            BoxConstraints.tightFor(
              width: math.max(
                0,
                math.min(switch (widget.size) {
                  OhmyuiModalSize.xs => 320,
                  OhmyuiModalSize.sm => 480,
                  OhmyuiModalSize.md => 600,
                  OhmyuiModalSize.lg => 780,
                  OhmyuiModalSize.xl => 980,
                }, space.width - OhmyuiTokens.spacing8),
              ),
            ).copyWith(
              maxHeight: math.max(0, space.height - OhmyuiTokens.spacing16),
            ),
        corners: const BorderRadius.all(corner),
        touches: (left: false, top: false, right: false, bottom: false),
      ),
      OhmyuiModalType.drawerStart => (
        alignment: AlignmentDirectional.centerStart,
        constraints: BoxConstraints.tight(Size(drawerWidth, space.height)),
        corners: isPhone
            ? BorderRadius.zero
            : const BorderRadiusDirectional.horizontal(end: corner),
        touches: (
          left: isPhone || isLtr,
          top: true,
          right: isPhone || !isLtr,
          bottom: true,
        ),
      ),
      OhmyuiModalType.drawerEnd => (
        alignment: AlignmentDirectional.centerEnd,
        constraints: BoxConstraints.tight(Size(drawerWidth, space.height)),
        corners: isPhone
            ? BorderRadius.zero
            : const BorderRadiusDirectional.horizontal(start: corner),
        touches: (
          left: isPhone || !isLtr,
          top: true,
          right: isPhone || isLtr,
          bottom: true,
        ),
      ),
      OhmyuiModalType.drawerTop => (
        alignment: Alignment.topCenter,
        constraints: sheet(0.5),
        corners: const BorderRadius.vertical(bottom: corner),
        touches: (left: true, top: true, right: true, bottom: false),
      ),
      OhmyuiModalType.drawerBottom => (
        alignment: Alignment.bottomCenter,
        constraints: sheet(0.9),
        corners: const BorderRadius.vertical(top: corner),
        touches: (left: true, top: false, right: true, bottom: true),
      ),
      OhmyuiModalType.fullscreen => (
        alignment: Alignment.center,
        constraints: BoxConstraints.tight(space),
        corners: BorderRadius.zero,
        touches: (left: true, top: true, right: true, bottom: true),
      ),
    };
  }

  /// Moves the modal while it opens and closes, and when it shakes.
  Widget _moving(Widget dialog, {required bool isSheet}) {
    Widget slide(Offset from) => SlideTransition(
      position: _entrance.drive(Tween<Offset>(begin: from, end: Offset.zero)),
      textDirection: Directionality.of(context),
      child: dialog,
    );
    // The same widgets on every screen, so that the content keeps its state when
    // the phone turns.
    Widget appear({double scale = 1, double distance = 0}) => FadeTransition(
      opacity: _entrance,
      child: AnimatedBuilder(
        animation: _entrance,
        builder: (BuildContext context, Widget? child) {
          final double left = 1 - _entrance.value;
          return Transform.translate(
            offset: Offset(0, distance * left),
            child: Transform.scale(scale: 1 - (1 - scale) * left, child: child),
          );
        },
        child: dialog,
      ),
    );
    final bool isVertical =
        isSheet ||
        widget.type == OhmyuiModalType.drawerTop ||
        widget.type == OhmyuiModalType.drawerBottom;
    return AnimatedBuilder(
      animation: _shake,
      builder: (BuildContext context, Widget? child) {
        final double distance =
            _shakes.evaluate(_shake) * OhmyuiTokens.spacing2;
        return Transform.translate(
          offset: isVertical ? Offset(0, distance) : Offset(distance, 0),
          child: child,
        );
      },
      child: switch (widget.type) {
        OhmyuiModalType.center =>
          isSheet
              ? appear(distance: OhmyuiTokens.spacing5)
              : appear(scale: 0.95),
        OhmyuiModalType.fullscreen => appear(scale: 0.98),
        OhmyuiModalType.drawerStart => slide(const Offset(-1, 0)),
        OhmyuiModalType.drawerEnd => slide(const Offset(1, 0)),
        OhmyuiModalType.drawerTop => slide(const Offset(0, -1)),
        OhmyuiModalType.drawerBottom => slide(const Offset(0, 1)),
      },
    );
  }

  Widget _dialog(OhmyuiThemeData theme, _ModalPlace place) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiModalMessages texts = OhmyuiI18n.of(context).modal;
    final bool hasHeader = widget.title != '' || widget.showCloseButton;
    final bool isBare = widget.title == '' && widget.subtitle == '';
    return Semantics(
      container: true,
      explicitChildNodes: true,
      scopesRoute: true,
      namesRoute: true,
      role: SemanticsRole.dialog,
      label: widget.title != ''
          ? widget.title
          : widget.semanticLabel != ''
          ? widget.semanticLabel
          : texts.label,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: theme.isDark ? colors.neutral.shade100 : colors.neutral.shade0,
          borderRadius: place.corners,
          boxShadow: <BoxShadow>[
            cssShadow(const Color.fromRGBO(0, 0, 0, 0.15), y: 20, blur: 60),
            cssShadow(const Color.fromRGBO(0, 0, 0, 0.08), y: 4, blur: 16),
          ],
        ),
        child: ClipRRect(
          borderRadius: place.corners,
          child: SafeArea(
            left: place.touches.left,
            top: place.touches.top,
            right: place.touches.right,
            bottom: place.touches.bottom,
            child: DefaultTextStyle(
              style: TextStyle(
                color: colors.textDefault,
                fontFamily: theme.bodyFontFamily,
                fontSize: OhmyuiTokens.typescaleBodySizeMax,
                leadingDistribution: TextLeadingDistribution.even,
              ),
              child: IconTheme.merge(
                data: IconThemeData(color: colors.textDefault),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    if (hasHeader) _header(theme, texts, isBare: isBare),
                    Flexible(
                      // The footer stays at the bottom of a drawer.
                      fit: place.constraints.hasTightHeight
                          ? FlexFit.tight
                          : FlexFit.loose,
                      child: SingleChildScrollView(
                        primary: true,
                        padding: EdgeInsets.fromLTRB(
                          OhmyuiTokens.spacing6,
                          OhmyuiTokens.spacing5 -
                              (hasHeader && isBare ? _closeInset : 0),
                          OhmyuiTokens.spacing6,
                          OhmyuiTokens.spacing5,
                        ),
                        child: Builder(builder: widget.builder),
                      ),
                    ),
                    if (widget.footerBuilder != null ||
                        widget.confirmLabel != '')
                      _footer(theme, texts),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Space around the close button that responds to the fingers too.
  double get _closeInset => math.max(0, (touchTargetSize - _closeSize) / 2);

  Color _lineColorOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade300
      : theme.colors.neutral.shade200;

  Widget _header(
    OhmyuiThemeData theme,
    OhmyuiModalMessages texts, {
    required bool isBare,
  }) {
    final Widget heading = Padding(
      padding: EdgeInsetsDirectional.fromSTEB(
        OhmyuiTokens.spacing6,
        OhmyuiTokens.spacing5,
        OhmyuiTokens.spacing6 +
            (widget.showCloseButton ? _closeSize + OhmyuiTokens.spacing4 : 0),
        // Without a title, the space for the fingers is a part of the body.
        isBare ? _closeInset : OhmyuiTokens.spacing4 + _lineWidth,
      ),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: _closeSize),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing1,
          children: <Widget>[
            if (widget.title != '')
              Semantics(
                container: true,
                header: true,
                headingLevel: 2,
                child: Text(
                  widget.title,
                  style: TextStyle(
                    fontFamily: theme.headingFontFamily,
                    fontSize: OhmyuiTokens.fontSizeLg,
                    fontWeight: OhmyuiTokens.fontWeightBold,
                    height: OhmyuiTokens.fontLineHeightTight,
                  ),
                ),
              ),
            if (widget.subtitle != '')
              Text(
                widget.subtitle,
                style: TextStyle(
                  color: theme.colors.textMuted,
                  fontSize: OhmyuiTokens.fontSizeSm,
                  height: OhmyuiTokens.fontLineHeightNormal,
                ),
              ),
          ],
        ),
      ),
    );
    return DecoratedBox(
      decoration: BoxDecoration(
        border: isBare
            ? null
            : Border(
                bottom: BorderSide(
                  color: _lineColorOf(theme),
                  width: _lineWidth,
                ),
              ),
      ),
      child: Stack(
        children: <Widget>[
          heading,
          if (widget.showCloseButton)
            PositionedDirectional(
              top: OhmyuiTokens.spacing5 - _closeInset,
              end: OhmyuiTokens.spacing6 - _closeInset,
              child: _closeButton(theme, texts),
            ),
        ],
      ),
    );
  }

  Widget _closeButton(OhmyuiThemeData theme, OhmyuiModalMessages texts) {
    final OhmyuiColors colors = theme.colors;
    return Pressable(
      label: texts.close,
      onPressed: (Offset? position) => Navigator.pop<T>(context),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.pressed) ||
            states.contains(WidgetState.hovered) && !isTouchPlatform;
        return CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusSm,
            color: !isActive
                ? null
                : theme.isDark
                ? colors.neutral.shade300
                : colors.neutral.shade100,
            ringColor: states.contains(WidgetState.focused)
                ? colors.primary.focus
                : null,
            ringWidth: 2,
            ringOffset: 2,
          ),
          child: SizedBox.square(
            dimension: _closeSize,
            child: Center(
              child: Icon(
                OhmyuiIcons.x,
                size: OhmyuiTokens.iconSizeLg,
                color: isActive ? colors.neutral.shade600 : colors.textMuted,
              ),
            ),
          ),
        );
      },
    );
  }

  Widget _footer(OhmyuiThemeData theme, OhmyuiModalMessages texts) {
    return DecoratedBox(
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(color: _lineColorOf(theme), width: _lineWidth),
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(
          OhmyuiTokens.spacing6,
          OhmyuiTokens.spacing4 + _lineWidth,
          OhmyuiTokens.spacing6,
          OhmyuiTokens.spacing4,
        ),
        child: Wrap(
          alignment: WrapAlignment.end,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: OhmyuiTokens.spacing3,
          runSpacing: OhmyuiTokens.spacing3,
          children: <Widget>[
            if (widget.footerBuilder case final WidgetBuilder footerBuilder)
              Builder(builder: footerBuilder),
            if (widget.confirmLabel != '') ...<Widget>[
              IntrinsicWidth(
                child: OhmyuiButton(
                  variant: OhmyuiButtonVariant.ghost,
                  label: widget.cancelLabel != ''
                      ? widget.cancelLabel
                      : texts.cancel,
                  onPressed: () => Navigator.pop<T>(context),
                ),
              ),
              IntrinsicWidth(
                child: OhmyuiButton(
                  variant: widget.confirmVariant,
                  label: widget.confirmLabel,
                  onPressed: _confirm,
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Place of a modal on the screen. [touches] tells the edges of the screen that
/// the modal touches, where the device can cover its content.
typedef _ModalPlace = ({
  AlignmentGeometry alignment,
  BoxConstraints constraints,
  BorderRadiusGeometry corners,
  ({bool left, bool top, bool right, bool bottom}) touches,
});
