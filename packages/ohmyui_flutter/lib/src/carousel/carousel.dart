// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file carousel.dart
// @description OhmyuiCarousel: slides in a row, changed with a swipe, the
// arrows, the dots or the keyboard, or by themselves after some time, with one
// or more slides in view.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/neutral_set.dart';
import '../utils/round_button.dart';
import '../utils/touch_target.dart';
import '../utils/wrap_index.dart';
import 'carousel_track.dart';

/// Color of the current dot and of the focus of an [OhmyuiCarousel].
enum OhmyuiCarouselVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Place of the arrows of an [OhmyuiCarousel].
enum OhmyuiCarouselArrowPlacement {
  /// Over the sides of the slides.
  sides,

  /// Under the slides, after the dots, where they cover no content.
  below,
}

/// Slide of an [OhmyuiCarousel].
@immutable
class OhmyuiCarouselSlide {
  /// Creates a slide.
  const OhmyuiCarouselSlide({this.id, this.label = '', required this.child});

  /// Key of the slide, so that its content keeps its state when other slides are
  /// added or removed before it. When null, its position.
  final Object? id;

  /// Name of the slide, which screen readers read before its position.
  final String label;

  /// Content of the slide.
  final Widget child;
}

/// Slides in a row, as wide as the container and as high as the highest slide.
///
/// A swipe, the arrows and the dots move by one slide. The row takes the focus
/// too, and moves with the left and right arrows, Home and End.
///
/// With [autoplay] the slides change by themselves, unless the user reduces the
/// motion or uses a screen reader. They wait while the mouse is over them and
/// while the page is hidden, and stop when the focus enters them or the user
/// asks for a slide. A button starts and stops them.
///
/// ```dart
/// OhmyuiCarousel(
///   semanticLabel: 'Campus places',
///   slides: <OhmyuiCarouselSlide>[
///     for (final Place place in places)
///       OhmyuiCarouselSlide(label: place.name, child: PlaceCard(place)),
///   ],
/// )
/// ```
class OhmyuiCarousel extends StatefulWidget {
  /// Creates a carousel.
  const OhmyuiCarousel({
    super.key,
    required this.slides,
    this.semanticLabel = '',
    this.index = 0,
    this.perView = 1,
    this.gap = OhmyuiTokens.spacing4,
    this.peek = 0,
    this.loop = false,
    this.autoplay,
    this.showArrows = true,
    this.arrowPlacement = OhmyuiCarouselArrowPlacement.sides,
    this.showIndicators = true,
    this.variant = OhmyuiCarouselVariant.primary,
    this.onIndexChanged,
  }) : assert(perView > 0, 'At least one slide is in view.');

  /// Slides, in order.
  final List<OhmyuiCarouselSlide> slides;

  /// Name of the carousel for screen readers. When empty, "Slide show" in the
  /// language of the application.
  final String semanticLabel;

  /// Position shown: the first slide in view, from 0. The carousel keeps the
  /// position by itself, and moves when the application changes this value.
  final int index;

  /// Number of slides in view.
  final int perView;

  /// Space between two slides.
  final double gap;

  /// Part of the next slide that shows at the end of the row, in pixels.
  final double peek;

  /// Whether the arrows go from the last position to the first.
  final bool loop;

  /// Time between two slides when they change by themselves. When null, they do
  /// not.
  final Duration? autoplay;

  /// Whether the arrows show.
  final bool showArrows;

  /// Place of the arrows.
  final OhmyuiCarouselArrowPlacement arrowPlacement;

  /// Whether the dots show: one for each position.
  final bool showIndicators;

  /// Color of the current dot and of the focus.
  final OhmyuiCarouselVariant variant;

  /// Called with the new position when the user, the time or a change of the
  /// slides moves the carousel.
  final ValueChanged<int>? onIndexChanged;

  @override
  State<OhmyuiCarousel> createState() => _OhmyuiCarouselState();
}

class _OhmyuiCarouselState extends State<OhmyuiCarousel> {
  static const double _dotSize = 8;
  static const double _currentDotWidth = 24;

  /// Side of the area of a dot, with a mouse.
  static const double _dotArea = 24;

  final FocusNode _node = FocusNode();
  ScrollController? _scroll;
  Timer? _timer;

  /// Position shown.
  late int _current;

  /// Position that the application knows.
  late int _reported;

  /// Position that the application asks while the user scrolls the row.
  int? _wanted;

  /// Distance between the starts of two slides.
  double _step = 0;

  /// Whether the row goes to [_current] by itself.
  bool _isMoving = false;

  /// Whether the user scrolls the row.
  bool _isSwiped = false;

  /// Whether screen readers read the position, asked with a control.
  bool _isAnnounced = false;
  bool _hasStarted = false;
  bool _isPlaying = false;
  bool _isHovered = false;
  bool _isFocused = false;
  int? _hoveredDot;

  int get _positions => math.max(widget.slides.length - widget.perView, 0) + 1;

  int _pageOf(int index) => wrapIndex(index, _positions, loops: widget.loop);

  @override
  void initState() {
    super.initState();
    _node.addListener(_handleFocus);
    _reported = widget.index;
    _current = _pageOf(widget.index);
    _later(_report);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_hasStarted) return;
    _hasStarted = true;
    _isPlaying = _canStart;
    _schedule();
  }

  @override
  void didUpdateWidget(OhmyuiCarousel oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.slides.length != oldWidget.slides.length) _isAnnounced = false;
    if (_current >= _positions) {
      _current = _positions - 1;
      _later(_report);
    }
    if (widget.autoplay != oldWidget.autoplay) _isPlaying = _canStart;
    if (widget.autoplay != oldWidget.autoplay ||
        widget.perView != oldWidget.perView ||
        widget.slides.length != oldWidget.slides.length) {
      _schedule();
    }
    if (widget.index != oldWidget.index) _later(() => _show(widget.index));
  }

  @override
  void dispose() {
    _timer?.cancel();
    _node.dispose();
    _scroll?.dispose();
    super.dispose();
  }

  /// Does something after the current frame, when the widgets can change.
  void _later(VoidCallback action) {
    WidgetsBinding.instance
      ..addPostFrameCallback((Duration time) {
        if (mounted) action();
      })
      ..ensureVisualUpdate();
  }

  // Position.

  /// Tells the application a position that it does not know.
  void _report() {
    if (_current == _reported) return;
    _reported = _current;
    widget.onIndexChanged?.call(_current);
  }

  /// Shows a position asked by the application. While the user scrolls the row,
  /// it waits: the application can still be behind the scroll.
  void _show(int index) {
    final int page = _pageOf(index);
    _reported = index;
    _wanted = _isSwiped && page != _current ? index : null;
    if (_wanted == null) _moveTo(page, isAnnounced: false);
  }

  /// Shows a position asked by the user.
  void _goTo(int index) {
    _stopRotation();
    _moveTo(_pageOf(index), isAnnounced: true);
  }

  void _moveTo(int page, {required bool isAnnounced}) {
    _wanted = null;
    if (page != _current) {
      setState(() {
        _current = page;
        _isAnnounced = isAnnounced;
      });
    }
    _scrollTo(page);
    _report();
  }

  // Scroll.

  /// Offset of the last position, which can be less than a whole slide after the
  /// one before it.
  double get _lastOffset => math.max(0, (_positions - 1) * _step - widget.peek);

  double _offsetOf(int page) => math.min(page * _step, _lastOffset);

  /// Position closest to an offset of the row.
  int _pageAt(double offset) {
    if (_step <= 0) return _current;
    if (offset >= _lastOffset - 1) return _positions - 1;
    return (offset / _step).round().clamp(0, _positions - 1);
  }

  /// Offset where a swipe stops: it goes on by half a slide, so that a short one
  /// is enough.
  double _snap(double offset, int direction) =>
      _offsetOf(_pageAt(offset + direction * _step / 2));

  /// Keeps the position in its place when the width of the slides changes.
  void _fit(double step) {
    if (step == _step) return;
    _step = step;
    final double offset = _offsetOf(_current);
    final ScrollController? scroll = _scroll;
    if (scroll == null) {
      _scroll = ScrollController(
        initialScrollOffset: offset,
        keepScrollOffset: false,
      );
    } else if (scroll.hasClients) {
      // The row is not laid out yet with its new width.
      scroll.position.correctPixels(offset);
    }
  }

  void _scrollTo(int page) {
    final ScrollController? scroll = _scroll;
    if (scroll == null || !scroll.hasClients) return;
    final double offset = _offsetOf(page);
    if ((scroll.offset - offset).abs() < 1) return;
    if (reducesMotionOf(context)) {
      scroll.jumpTo(offset);
      return;
    }
    _isMoving = true;
    scroll.animateTo(
      offset,
      duration: OhmyuiTokens.transitionDurationSlow,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    );
  }

  bool _handleScroll(ScrollNotification notification) {
    // Not the scroll of the content of a slide.
    if (notification.depth != 0) return false;
    switch (notification) {
      case ScrollStartNotification(dragDetails: DragStartDetails()):
        _isMoving = false;
        _isSwiped = true;
        _schedule();
      case ScrollUpdateNotification() when !_isMoving:
        _follow();
      case ScrollEndNotification():
        _isMoving = false;
        if (_isSwiped) {
          _isSwiped = false;
          _schedule();
        }
        _later(_settle);
    }
    return false;
  }

  /// Keeps the position where a scroll ends, or goes to the one that the
  /// application asked in the meantime.
  void _settle() {
    if (_isSwiped || _isMoving) return;
    if (_wanted case final int index) {
      _show(index);
    } else {
      _follow();
    }
  }

  /// Follows the scroll of the user.
  void _follow() {
    final int page = _pageAt(_scroll!.offset);
    if (page == _current) return;
    setState(() {
      _current = page;
      _isAnnounced = false;
    });
    _report();
  }

  // Rotation.

  bool get _canStart =>
      widget.autoplay != null &&
      !reducesMotionOf(context) &&
      !MediaQuery.accessibleNavigationOf(context);

  void _schedule() {
    _timer?.cancel();
    final Duration? time = widget.autoplay;
    if (time == null || !_isPlaying || _isHovered || _isSwiped) return;
    _timer = Timer.periodic(time, (Timer timer) => _rotate());
  }

  void _rotate() {
    final AppLifecycleState? state = WidgetsBinding.instance.lifecycleState;
    final bool isInBackground =
        state != null &&
        state != AppLifecycleState.resumed &&
        state != AppLifecycleState.inactive;
    // Under another page the animations are off.
    if (isInBackground || !TickerMode.valuesOf(context).enabled) return;
    _moveTo(
      wrapIndex(_current + 1, _positions, loops: true),
      isAnnounced: false,
    );
  }

  void _toggleRotation() {
    setState(() => _isPlaying = !_isPlaying);
    _schedule();
  }

  void _stopRotation() {
    if (_isPlaying) _toggleRotation();
  }

  void _handleHover({required bool isHovered}) {
    _isHovered = isHovered;
    _schedule();
  }

  // Focus.

  /// Not when a control inside a slide has the focus.
  void _handleFocus() {
    if (_node.hasPrimaryFocus == _isFocused) return;
    setState(() => _isFocused = _node.hasPrimaryFocus);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent || !node.hasPrimaryFocus) {
      return KeyEventResult.ignored;
    }
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    // Alt and an arrow go back in the pages of a browser.
    if (keyboard.isAltPressed ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed) {
      return KeyEventResult.ignored;
    }
    final int forward = _isLtr ? 1 : -1;
    final int? index = switch (event.logicalKey) {
      LogicalKeyboardKey.arrowLeft => _current - forward,
      LogicalKeyboardKey.arrowRight => _current + forward,
      LogicalKeyboardKey.home => 0,
      LogicalKeyboardKey.end => _positions - 1,
      _ => null,
    };
    if (index == null) return KeyEventResult.ignored;
    _goTo(index);
    return KeyEventResult.handled;
  }

  bool get _isLtr => Directionality.of(context) == TextDirection.ltr;

  /// Shows the slide whose content takes the focus.
  void _reveal(int slide) {
    final int page = _pageOf(
      _current.clamp(math.max(0, slide - widget.perView + 1), slide),
    );
    if (page != _current) _moveTo(page, isAnnounced: false);
  }

  /// Part of the carousel that stops the rotation when it takes the focus.
  Widget _stopping(Widget child) => Focus(
    canRequestFocus: false,
    skipTraversal: true,
    includeSemantics: false,
    onFocusChange: (bool hasFocus) {
      if (hasFocus) _stopRotation();
    },
    child: child,
  );

  // Look.

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiCarouselMessages texts = OhmyuiI18n.of(context).carousel;
    final bool moves = _positions > 1;
    final bool isBelow =
        widget.arrowPlacement == OhmyuiCarouselArrowPlacement.below;
    final bool hasArrows = widget.showArrows && moves;
    final bool hasRotation = widget.autoplay != null && moves;
    final bool hasDots = widget.showIndicators && moves;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: MouseRegion(
        opaque: false,
        onEnter: (PointerEnterEvent event) => _handleHover(isHovered: true),
        onExit: (PointerExitEvent event) => _handleHover(isHovered: false),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          // The touch area of the controls is a part of the space.
          spacing: math.max(
            0,
            OhmyuiTokens.spacing3 - math.max(0, touchTargetSize - _dotArea) / 2,
          ),
          children: <Widget>[
            Flexible(
              child: _stopping(
                Stack(
                  fit: StackFit.passthrough,
                  children: <Widget>[
                    _track(theme, texts, moves: moves),
                    if (hasArrows && !isBelow) ...<Widget>[
                      PositionedDirectional(
                        start: _arrowInset,
                        top: 0,
                        bottom: 0,
                        child: Center(child: _arrow(theme, texts, -1)),
                      ),
                      PositionedDirectional(
                        end: _arrowInset,
                        top: 0,
                        bottom: 0,
                        child: Center(child: _arrow(theme, texts, 1)),
                      ),
                    ],
                  ],
                ),
              ),
            ),
            if (hasRotation || hasDots || hasArrows && isBelow)
              Row(
                spacing: isBelow ? OhmyuiTokens.spacing2 : 0,
                children: <Widget>[
                  if (hasRotation) _rotation(theme, texts),
                  Expanded(
                    child: !hasDots
                        ? const SizedBox.shrink()
                        : _dots(
                            theme,
                            isBelow
                                ? WrapAlignment.start
                                : WrapAlignment.center,
                          ),
                  ),
                  if (hasArrows && isBelow) ...<Widget>[
                    _stopping(_arrow(theme, texts, -1)),
                    _stopping(_arrow(theme, texts, 1)),
                  ] else if (hasRotation)
                    // Keeps the dots in the center.
                    SizedBox(width: _rotationWidth),
                ],
              ),
          ],
        ),
      ),
    );
  }

  /// Row of the slides.
  Widget _track(
    OhmyuiThemeData theme,
    OhmyuiCarouselMessages texts, {
    required bool moves,
  }) {
    final int count = widget.slides.length;
    final bool hasRing =
        _isFocused &&
        FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: moves ? texts.slides : null,
      value: !moves
          ? null
          : interpolate(texts.status, <String, Object>{
              'index': _current + 1,
              'count': count,
            }),
      liveRegion: _isAnnounced ? true : null,
      child: Focus(
        focusNode: _node,
        canRequestFocus: moves,
        includeSemantics: false,
        onKeyEvent: _handleKey,
        child: CustomPaint(
          foregroundPainter: SurfacePainter(
            radius: OhmyuiTokens.radiusLg,
            ringColor: hasRing ? _colorOf(theme).focus : null,
            ringOffset: 2,
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(OhmyuiTokens.radiusLg),
            child: NotificationListener<ScrollNotification>(
              onNotification: _handleScroll,
              child: LayoutBuilder(
                builder: (BuildContext context, BoxConstraints constraints) {
                  final double gaps = (widget.perView - 1) * widget.gap;
                  final double width = math.max(
                    0,
                    (constraints.maxWidth - gaps - widget.peek) /
                        widget.perView,
                  );
                  _fit(width + widget.gap);
                  return SingleChildScrollView(
                    controller: _scroll,
                    scrollDirection: Axis.horizontal,
                    physics: SlidePhysics(_snap),
                    child: SlideRow(
                      slideWidth: width,
                      gap: widget.gap,
                      children: <Widget>[
                        for (final (int index, OhmyuiCarouselSlide slide)
                            in widget.slides.indexed)
                          _slide(texts, slide, index),
                      ],
                    ),
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _slide(
    OhmyuiCarouselMessages texts,
    OhmyuiCarouselSlide slide,
    int index,
  ) {
    return Semantics(
      key: ValueKey<Object>(slide.id ?? index),
      container: true,
      explicitChildNodes: true,
      label: interpolate(
        slide.label != '' ? texts.slideNamed : texts.slideLabel,
        <String, Object>{
          'name': slide.label,
          'index': index + 1,
          'count': widget.slides.length,
        },
      ),
      child: Focus(
        canRequestFocus: false,
        skipTraversal: true,
        includeSemantics: false,
        onFocusChange: (bool hasFocus) {
          if (hasFocus) _reveal(index);
        },
        child: slide.child,
      ),
    );
  }

  /// One dot for each position. Screen readers read the position of the row and
  /// use the arrows, so the dots are only for the eyes.
  Widget _dots(OhmyuiThemeData theme, WrapAlignment alignment) {
    final Color strong = _colorOf(theme).strong;
    return ExcludeSemantics(
      child: Wrap(
        alignment: alignment,
        children: <Widget>[
          for (int page = 0; page < _positions; page++)
            MouseRegion(
              cursor: SystemMouseCursors.click,
              onEnter: (PointerEnterEvent event) =>
                  setState(() => _hoveredDot = page),
              onExit: (PointerExitEvent event) =>
                  setState(() => _hoveredDot = null),
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => _goTo(page),
                child: Container(
                  constraints: const BoxConstraints(minWidth: _dotArea),
                  height: math.max(_dotArea, touchTargetSize),
                  padding: const EdgeInsets.symmetric(horizontal: 2),
                  child: Center(
                    widthFactor: 1,
                    child: AnimatedContainer(
                      duration: reducesMotionOf(context)
                          ? Duration.zero
                          : OhmyuiTokens.transitionDurationNormal,
                      curve: OhmyuiTokens.transitionEasingEaseOut,
                      width: page == _current ? _currentDotWidth : _dotSize,
                      height: _dotSize,
                      decoration: BoxDecoration(
                        color: page == _current || page == _hoveredDot
                            ? strong
                            : theme.colors.textMuted,
                        borderRadius: BorderRadius.circular(_dotSize / 2),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }

  // Buttons.

  static double get _rotationWidth =>
      math.max(OhmyuiTokens.controlHeightSm, touchTargetSize);

  /// Space between an arrow, with its touch area, and the side of the row.
  static double get _arrowInset =>
      OhmyuiTokens.spacing2 -
      math.max(0, touchTargetSize - OhmyuiTokens.controlHeightMd) / 2;

  /// Arrow that goes to the previous position or to the next one.
  Widget _arrow(OhmyuiThemeData theme, OhmyuiCarouselMessages texts, int step) {
    final bool isBelow =
        widget.arrowPlacement == OhmyuiCarouselArrowPlacement.below;
    final bool isEnd =
        !widget.loop && _current == (step < 0 ? 0 : _positions - 1);
    return _button(
      theme,
      label: step < 0 ? texts.previous : texts.next,
      icon: (step < 0) == _isLtr
          ? OhmyuiIcons.chevronLeft
          : OhmyuiIcons.chevronRight,
      size: isBelow
          ? OhmyuiTokens.controlHeightSm
          : OhmyuiTokens.controlHeightMd,
      iconSize: isBelow ? OhmyuiTokens.iconSizeMd : OhmyuiTokens.iconSizeXl,
      hasShadow: !isBelow,
      onPressed: isEnd ? null : () => _goTo(_current + step),
    );
  }

  Widget _rotation(OhmyuiThemeData theme, OhmyuiCarouselMessages texts) {
    return _button(
      theme,
      label: _isPlaying ? texts.stop : texts.start,
      icon: _isPlaying ? OhmyuiIcons.pause : OhmyuiIcons.play,
      size: OhmyuiTokens.controlHeightSm,
      iconSize: OhmyuiTokens.iconSizeMd,
      onPressed: _toggleRotation,
    );
  }

  Widget _button(
    OhmyuiThemeData theme, {
    required String label,
    required IconData icon,
    required double size,
    required double iconSize,
    bool hasShadow = false,
    required VoidCallback? onPressed,
  }) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet color = _colorOf(theme);
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    return RoundButton(
      label: label,
      icon: icon,
      size: size,
      iconSize: iconSize,
      iconColor: colors.textDefault,
      color: background,
      activeColor: Color.alphaBlend(
        color.strong.withValues(
          alpha: color.strong.a * (theme.isDark ? 0.16 : 0.1),
        ),
        background,
      ),
      borderColor: colors.borderDefault,
      shadows: <BoxShadow>[
        if (hasShadow)
          cssShadow(
            Color.fromRGBO(0, 0, 0, theme.isDark ? 0.5 : 0.16),
            y: 2,
            blur: 8,
          ),
      ],
      ringColor: color.focus,
      onPressed: onPressed,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    return switch (widget.variant) {
      OhmyuiCarouselVariant.primary => colors.primary,
      OhmyuiCarouselVariant.secondary => colors.secondary,
      OhmyuiCarouselVariant.tertiary => colors.tertiary,
      OhmyuiCarouselVariant.success => colors.success,
      OhmyuiCarouselVariant.warning => colors.warning,
      OhmyuiCarouselVariant.error => colors.error,
      OhmyuiCarouselVariant.info => colors.info,
      OhmyuiCarouselVariant.neutral => neutralSetOf(colors),
    };
  }
}
