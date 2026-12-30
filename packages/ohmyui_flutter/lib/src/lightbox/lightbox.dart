// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox.dart
// @description showOhmyuiLightbox: images one at a time over the whole screen,
// with arrows, swipes, keys, thumbnails, captions and a zoom with the buttons, a
// double tap, two fingers or the wheel.

import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/round_button.dart';
import '../utils/touch_target.dart';
import '../utils/wrap_index.dart';
import 'lightbox_picture.dart';
import 'lightbox_stage.dart';

/// Image of a lightbox.
@immutable
class OhmyuiLightboxImage {
  /// Creates an image.
  const OhmyuiLightboxImage({
    required this.image,
    required this.semanticLabel,
    this.caption = '',
    this.thumbnail,
  });

  /// Image, such as a [NetworkImage] or an [AssetImage].
  final ImageProvider<Object> image;

  /// What the image shows, for screen readers.
  final String semanticLabel;

  /// Text under the image.
  final String caption;

  /// Small copy of the image for its thumbnail. When null, the [image].
  final ImageProvider<Object>? thumbnail;
}

/// Opens [images] over the whole screen, one at a time, and completes when it
/// closes. Without images it does not open.
///
/// The close button, a tap beside the image, the Escape key and the back gesture
/// of Android close it. The arrows, a swipe, the thumbnails, and the left and
/// right arrows, Home and End of the keyboard change image.
///
/// ```dart
/// showOhmyuiLightbox(
///   context: context,
///   images: <OhmyuiLightboxImage>[
///     for (final Photo photo in photos)
///       OhmyuiLightboxImage(
///         image: NetworkImage(photo.url),
///         semanticLabel: photo.description,
///       ),
///   ],
///   initialIndex: 2,
/// );
/// ```
///
/// - [initialIndex] is the first image shown. [onIndexChanged] is called with
///   the position of the others.
/// - [semanticLabel] is the name that screen readers read. When empty, "Image
///   viewer" in the language of the application.
/// - With [loop] the arrows go from the last image to the first.
/// - [showThumbnails] shows the thumbnails, where the screen is high enough.
/// - When [zoomable], the buttons, a double tap, two fingers, the `+` and `-`
///   keys, and Ctrl with the wheel zoom the image up to [maxZoom]. The `0` key
///   fits it again.
/// - [useRootNavigator] shows it above the whole application, and not only above
///   the closest [Navigator].
Future<void> showOhmyuiLightbox({
  required BuildContext context,
  required List<OhmyuiLightboxImage> images,
  int initialIndex = 0,
  String semanticLabel = '',
  bool loop = true,
  bool showThumbnails = true,
  bool zoomable = true,
  double maxZoom = 4,
  ValueChanged<int>? onIndexChanged,
  bool useRootNavigator = true,
}) async {
  if (images.isEmpty) return;
  final NavigatorState navigator = Navigator.of(
    context,
    rootNavigator: useRootNavigator,
  );
  final CapturedThemes themes = InheritedTheme.capture(
    from: context,
    to: navigator.context,
  );
  await navigator.push<void>(
    RawDialogRoute<void>(
      barrierLabel: OhmyuiI18n.of(context).lightbox.close,
      transitionDuration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationNormal,
      traversalEdgeBehavior: TraversalEdgeBehavior.closedLoop,
      // The lightbox covers the screen and has its own background.
      barrierBuilder: (
        BuildContext context,
        RouteBarrierDetails details,
        Widget barrier,
      ) => const ModalBarrier(dismissible: false),
      pageBuilder:
          (
            BuildContext context,
            Animation<double> animation,
            Animation<double> secondaryAnimation,
          ) => themes.wrap(
            _Lightbox(
              images: images,
              initialIndex: wrapIndex(
                initialIndex,
                images.length,
                loops: false,
              ),
              semanticLabel: semanticLabel,
              loop: loop,
              showThumbnails: showThumbnails,
              zoomable: zoomable,
              maxZoom: maxZoom,
              onIndexChanged: onIndexChanged,
            ),
          ),
    ),
  );
}

/// Content of the route of a lightbox.
class _Lightbox extends StatefulWidget {
  const _Lightbox({
    required this.images,
    required this.initialIndex,
    required this.semanticLabel,
    required this.loop,
    required this.showThumbnails,
    required this.zoomable,
    required this.maxZoom,
    required this.onIndexChanged,
  });

  final List<OhmyuiLightboxImage> images;
  final int initialIndex;
  final String semanticLabel;
  final bool loop;
  final bool showThumbnails;
  final bool zoomable;
  final double maxZoom;
  final ValueChanged<int>? onIndexChanged;

  @override
  State<_Lightbox> createState() => _LightboxState();
}

/// Zoom and move of an image on the stage.
typedef _Place = ({double zoom, Offset pan});

class _PlaceTween extends Tween<_Place> {
  _PlaceTween(_Place end) : super(end: end);

  @override
  _Place lerp(double t) => (
    zoom: begin!.zoom + (end!.zoom - begin!.zoom) * t,
    pan: Offset.lerp(begin!.pan, end!.pan, t)!,
  );
}

class _LightboxState extends State<_Lightbox>
    with SingleTickerProviderStateMixin {
  // The colors are the same in both themes.
  static const Color _background = Color.fromRGBO(8, 10, 16, 0.97);
  static const Color _text = Color(0xFFFFFFFF);
  static const Color _subtleText = Color.fromRGBO(255, 255, 255, 0.78);
  static const Color _focus = Color.fromRGBO(255, 255, 255, 0.75);

  static const double _thumbnailSize = 56;

  /// Space before the first thumbnail.
  static const double _thumbnailInset = OhmyuiTokens.spacing5;

  /// Height of a screen without the thumbnails, such as a phone on its side.
  static const double _lowScreen = 480;

  late final LightboxStage _stage;
  late final AnimationController _slide;
  final ScrollController _thumbnails = ScrollController();
  late int _index;

  /// Sizes of the images that are there, or null for the ones that failed.
  final Map<int, Size?> _sizes = <int, Size?>{};

  int get _count => widget.images.length;

  bool get _isLtr => Directionality.of(context) == TextDirection.ltr;

  @override
  void initState() {
    super.initState();
    _index = widget.initialIndex;
    _slide = AnimationController.unbounded(value: 0, vsync: this);
    _stage = LightboxStage(
      isZoomable: widget.zoomable,
      maxZoom: widget.maxZoom,
      canSwipe: _count > 1,
      onSwiped: _endSwipe,
      onTappedBeside: _close,
    );
    WidgetsBinding.instance.addPostFrameCallback((Duration time) => _follow());
  }

  @override
  void dispose() {
    _stage.dispose();
    _slide.dispose();
    _thumbnails.dispose();
    super.dispose();
  }

  void _close() {
    // Not twice, while it closes.
    if (ModalRoute.isCurrentOf(context) ?? false) Navigator.pop(context);
  }

  // Changes of image.

  /// Shows an image. The one after or before it, with a [step] of 1 or -1, comes
  /// from its side, where a swipe has left it at a [distance] from its place.
  void _goTo(int target, {int step = 0, double distance = 0}) {
    final int next = wrapIndex(target, _count, loops: widget.loop);
    if (next == _index) {
      _slideFrom(distance);
      return;
    }
    _stage.fit();
    setState(() => _index = next);
    _slideFrom(distance + step * _stage.width * (_isLtr ? 1 : -1));
    widget.onIndexChanged?.call(next);
    _follow();
  }

  void _step(int step, {double distance = 0}) =>
      _goTo(_index + step, step: step, distance: distance);

  void _endSwipe(double distance, int step) =>
      step == 0 ? _slideFrom(distance) : _step(step, distance: distance);

  /// Brings the image to its place from a [distance].
  void _slideFrom(double distance) {
    if (distance == 0 || reducesMotionOf(context)) {
      _slide.value = 0;
      return;
    }
    _slide.value = distance;
    _slide.animateTo(
      0,
      duration: OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseOut,
    );
  }

  /// Loads the images on the two sides of the one shown, so that they are ready
  /// for a swipe, and scrolls to its thumbnail.
  void _follow() {
    if (!mounted) return;
    for (final int step in <int>[1, -1]) {
      final int neighbor = wrapIndex(_index + step, _count, loops: true);
      if (neighbor == _index) continue;
      precacheImage(
        widget.images[neighbor].image,
        context,
        // The lightbox says it when it shows the image.
        onError: (Object error, StackTrace? stackTrace) {},
      );
    }
    if (!_thumbnails.hasClients) return;
    final ScrollPosition position = _thumbnails.position;
    final double center =
        _thumbnailInset +
        _index * (_thumbnailSize + OhmyuiTokens.spacing2) +
        _thumbnailSize / 2;
    final double offset = (center - position.viewportDimension / 2).clamp(
      0,
      position.maxScrollExtent,
    );
    if (reducesMotionOf(context)) {
      position.jumpTo(offset);
    } else {
      position.animateTo(
        offset,
        duration: OhmyuiTokens.transitionDurationNormal,
        curve: OhmyuiTokens.transitionEasingEaseOut,
      );
    }
  }

  // Keyboard, mouse and touchpad.

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    // The other ones are for the browser or for the device.
    if (event is KeyUpEvent ||
        keyboard.isAltPressed ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed) {
      return KeyEventResult.ignored;
    }
    final int forward = _isLtr ? 1 : -1;
    final VoidCallback? action = switch (event.logicalKey) {
      LogicalKeyboardKey.arrowLeft => () => _step(-forward),
      LogicalKeyboardKey.arrowRight => () => _step(forward),
      LogicalKeyboardKey.home => () => _goTo(0),
      LogicalKeyboardKey.end => () => _goTo(_count - 1),
      _ => switch (event.character) {
        '+' || '=' => _stage.zoomIn,
        '-' => _stage.zoomOut,
        '0' => _stage.fit,
        _ => null,
      },
    };
    if (action == null) return KeyEventResult.ignored;
    action();
    return KeyEventResult.handled;
  }

  void _handleSignal(PointerSignalEvent event) {
    final double? factor = switch (event) {
      // A browser sends the wheel with Ctrl in this way.
      PointerScaleEvent() => event.scale,
      PointerScrollEvent() when HardwareKeyboard.instance.isControlPressed =>
        math.exp(-event.scrollDelta.dy / 200),
      _ => null,
    };
    if (factor == null) return;
    GestureBinding.instance.pointerSignalResolver.register(
      event,
      (PointerSignalEvent event) => _stage.zoomBy(factor, event.localPosition),
    );
  }

  /// Zoom when two fingers touch the touchpad of a computer.
  double _touchpadScale = 1;

  void _handleTouchpad(PointerPanZoomUpdateEvent event) {
    _stage.zoomBy(event.scale / _touchpadScale, event.localPosition);
    _touchpadScale = event.scale;
  }

  // Look.

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiLightboxMessages texts = OhmyuiI18n.of(context).lightbox;
    final Size screen = MediaQuery.sizeOf(context);
    final OhmyuiLightboxImage image = widget.images[_index];
    final bool hasThumbnails =
        widget.showThumbnails && _count > 1 && screen.height >= _lowScreen;
    _stage.isRtl = !_isLtr;
    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: SystemUiOverlayStyle.light,
      child: Semantics(
        container: true,
        explicitChildNodes: true,
        scopesRoute: true,
        namesRoute: true,
        role: SemanticsRole.dialog,
        label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onKeyEvent: _handleKey,
          child: ColoredBox(
            color: _background,
            child: SafeArea(
              child: DefaultTextStyle(
                style: TextStyle(
                  color: _subtleText,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeMd,
                  height: OhmyuiTokens.fontLineHeightNormal,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
                child: Stack(
                  children: <Widget>[
                    Column(
                      children: <Widget>[
                        _bar(texts),
                        Expanded(child: _stageArea(texts, image)),
                        if (image.caption != '')
                          _caption(image.caption, screen.height),
                        if (hasThumbnails)
                          _thumbnailRow(texts)
                        else
                          const SizedBox(height: OhmyuiTokens.spacing4),
                      ],
                    ),
                    if (_count > 1) ...<Widget>[
                      _arrow(texts, -1, isSmall: screen.width <= 600),
                      _arrow(texts, 1, isSmall: screen.width <= 600),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The counter, the zoom buttons and the close button.
  Widget _bar(OhmyuiLightboxMessages texts) {
    return Padding(
      padding: const EdgeInsets.symmetric(
        horizontal: OhmyuiTokens.spacing4,
        vertical: OhmyuiTokens.spacing3,
      ),
      child: Row(
        // The touch area of the buttons is a part of the space.
        spacing: math.max(
          0,
          OhmyuiTokens.spacing2 -
              math.max(0, touchTargetSize - OhmyuiTokens.controlHeightMd),
        ),
        children: <Widget>[
          Expanded(
            // Screen readers read it with the image.
            child: ExcludeSemantics(
              child: Text(
                '${_index + 1} / $_count',
                style: const TextStyle(
                  fontSize: OhmyuiTokens.fontSizeSm,
                  fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
                ),
              ),
            ),
          ),
          if (widget.zoomable)
            ListenableBuilder(
              listenable: _stage,
              builder: (BuildContext context, Widget? child) => _button(
                texts.zoomOut,
                OhmyuiIcons.zoomOut,
                _stage.zoom > 1 ? _stage.zoomOut : null,
              ),
            ),
          if (widget.zoomable)
            ListenableBuilder(
              listenable: _stage,
              builder: (BuildContext context, Widget? child) => _button(
                texts.zoomIn,
                OhmyuiIcons.zoomIn,
                _sizes[_index] != null && _stage.zoom < widget.maxZoom - 0.001
                    ? _stage.zoomIn
                    : null,
              ),
            ),
          _button(texts.close, OhmyuiIcons.x, _close, autofocus: true),
        ],
      ),
    );
  }

  Widget _button(
    String label,
    IconData icon,
    VoidCallback? onPressed, {
    bool autofocus = false,
  }) => RoundButton(
    label: label,
    icon: icon,
    size: OhmyuiTokens.controlHeightMd,
    iconSize: OhmyuiTokens.iconSizeXl,
    iconColor: _text,
    color: const Color.fromRGBO(255, 255, 255, 0.12),
    activeColor: const Color.fromRGBO(255, 255, 255, 0.22),
    ringColor: _focus,
    autofocus: autofocus,
    onPressed: onPressed,
  );

  /// Arrow that shows the previous image or the next one.
  Widget _arrow(
    OhmyuiLightboxMessages texts,
    int step, {
    required bool isSmall,
  }) {
    final double size = isSmall
        ? OhmyuiTokens.controlHeightMd
        : OhmyuiTokens.controlHeightLg;
    final double inset =
        (isSmall ? OhmyuiTokens.spacing2 : OhmyuiTokens.spacing4) -
        math.max(0, touchTargetSize - size) / 2;
    final bool isEnd = !widget.loop && _index == (step < 0 ? 0 : _count - 1);
    return PositionedDirectional(
      start: step < 0 ? inset : null,
      end: step < 0 ? null : inset,
      top: 0,
      bottom: 0,
      child: Center(
        child: RoundButton(
          label: step < 0 ? texts.previous : texts.next,
          icon: (step < 0) == _isLtr
              ? OhmyuiIcons.chevronLeft
              : OhmyuiIcons.chevronRight,
          size: size,
          iconSize: OhmyuiTokens.iconSizeXl,
          iconColor: _text,
          color: const Color.fromRGBO(12, 14, 20, 0.6),
          activeColor: const Color.fromRGBO(12, 14, 20, 0.8),
          borderColor: const Color.fromRGBO(255, 255, 255, 0.24),
          ringColor: _focus,
          onPressed: isEnd ? null : () => _step(step),
        ),
      ),
    );
  }

  /// The image, which the fingers and the mouse zoom and move.
  Widget _stageArea(OhmyuiLightboxMessages texts, OhmyuiLightboxImage image) {
    final bool hasFailed = _sizes.containsKey(_index) && _sizes[_index] == null;
    return Semantics(
      container: true,
      image: true,
      liveRegion: true,
      label: <String>[
        interpolate(texts.image, <String, Object>{
          'index': _index + 1,
          'count': _count,
          'alt': image.semanticLabel,
        }),
        if (hasFailed) texts.error,
      ].join(', '),
      child: ExcludeSemantics(
        child: LayoutBuilder(
          builder: (BuildContext context, BoxConstraints constraints) {
            final Size size = constraints.biggest;
            _stage.resize(size, _fittedSize(size));
            return Listener(
              behavior: HitTestBehavior.opaque,
              onPointerDown: (PointerDownEvent event) {
                if (event.kind == PointerDeviceKind.mouse &&
                    event.buttons != kPrimaryButton) {
                  return;
                }
                _stage.press(event.pointer, event.localPosition);
              },
              onPointerMove: (PointerMoveEvent event) =>
                  _stage.move(event.pointer, event.localPosition),
              onPointerUp: (PointerUpEvent event) =>
                  _stage.release(event.pointer, event.timeStamp),
              onPointerCancel: (PointerCancelEvent event) =>
                  _stage.cancel(event.pointer),
              onPointerSignal: _handleSignal,
              onPointerPanZoomStart: (PointerPanZoomStartEvent event) =>
                  _touchpadScale = 1,
              onPointerPanZoomUpdate: _handleTouchpad,
              child: ClipRect(
                child: ListenableBuilder(
                  listenable: Listenable.merge(<Listenable>[_stage, _slide]),
                  builder: (BuildContext context, Widget? child) =>
                      _pictures(size),
                ),
              ),
            );
          },
        ),
      ),
    );
  }

  /// Size of the image that fits the stage, or null while it is not there.
  Size? _fittedSize(Size stage) {
    final Size? size = _sizes[_index];
    if (size == null) return null;
    final Size space = Size(
      math.max(0, stage.width - 2 * OhmyuiTokens.spacing4),
      stage.height,
    );
    return applyBoxFit(BoxFit.scaleDown, size, space).destination;
  }

  /// The image shown and, while it moves, the one that comes or leaves.
  Widget _pictures(Size stage) {
    final double x = _slide.value + _stage.swipe;
    final int side = x == 0
        ? 0
        : (x > 0) == _isLtr
        ? -1
        : 1;
    final int other = wrapIndex(_index + side, _count, loops: widget.loop);
    return MouseRegion(
      cursor: _stage.isDragging
          ? SystemMouseCursors.grabbing
          : _stage.zoom > 1
          ? SystemMouseCursors.grab
          : _stage.canZoom
          ? SystemMouseCursors.zoomIn
          : MouseCursor.defer,
      child: Stack(
        fit: StackFit.expand,
        children: <Widget>[
          if (other != _index)
            _picture(other, x - x.sign * stage.width, (
              zoom: 1,
              pan: Offset.zero,
            )),
          _picture(_index, x, (zoom: _stage.zoom, pan: _stage.pan)),
        ],
      ),
    );
  }

  Widget _picture(int index, double x, _Place place) {
    return Transform.translate(
      key: ValueKey<int>(index),
      offset: Offset(x, 0),
      child: TweenAnimationBuilder<_Place>(
        tween: _PlaceTween(place),
        duration: _stage.isDragging || reducesMotionOf(context)
            ? Duration.zero
            : OhmyuiTokens.transitionDurationNormal,
        curve: OhmyuiTokens.transitionEasingEaseOut,
        builder: (BuildContext context, _Place place, Widget? child) =>
            Transform.translate(
              offset: place.pan,
              child: Transform.scale(scale: place.zoom, child: child),
            ),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: OhmyuiTokens.spacing4,
          ),
          child: LightboxPicture(
            image: widget.images[index].image,
            color: _subtleText,
            onLoaded: (Size size) => setState(() => _sizes[index] = size),
            onFailed: () => setState(() => _sizes[index] = null),
          ),
        ),
      ),
    );
  }

  Widget _caption(String caption, double height) {
    return ConstrainedBox(
      // A long caption scrolls, so that it leaves space to the image.
      constraints: BoxConstraints(maxWidth: 640, maxHeight: height * 0.25),
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(
          OhmyuiTokens.spacing4,
          OhmyuiTokens.spacing3,
          OhmyuiTokens.spacing4,
          0,
        ),
        child: Text(caption, textAlign: TextAlign.center),
      ),
    );
  }

  /// One button for each image.
  Widget _thumbnailRow(OhmyuiLightboxMessages texts) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: texts.thumbnails,
      child: SingleChildScrollView(
        controller: _thumbnails,
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.fromLTRB(
          _thumbnailInset,
          OhmyuiTokens.spacing4,
          _thumbnailInset,
          OhmyuiTokens.spacing5,
        ),
        child: Row(
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            for (final (int index, OhmyuiLightboxImage image)
                in widget.images.indexed)
              _thumbnail(texts, image, index),
          ],
        ),
      ),
    );
  }

  Widget _thumbnail(
    OhmyuiLightboxMessages texts,
    OhmyuiLightboxImage image,
    int index,
  ) {
    final bool isCurrent = index == _index;
    return Pressable(
      label: interpolate(texts.thumbnail, <String, Object>{'index': index + 1}),
      semantics: SemanticsProperties(button: true, selected: isCurrent),
      onPressed: (Offset? position) => _goTo(index),
      builder: (BuildContext context, Set<WidgetState> states) {
        return CustomPaint(
          foregroundPainter: SurfacePainter(
            radius: OhmyuiTokens.radiusSm,
            borderColor: isCurrent ? _text : null,
            borderWidth: 2,
            ringColor: states.contains(WidgetState.focused) ? _focus : null,
            ringOffset: 0,
          ),
          child: AnimatedOpacity(
            opacity: isCurrent
                ? 1
                : states.contains(WidgetState.hovered)
                ? 0.85
                : 0.55,
            duration: OhmyuiTokens.transitionDurationFast,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
              child: ColoredBox(
                color: const Color.fromRGBO(255, 255, 255, 0.12),
                child: Image(
                  image: image.thumbnail ?? _smallCopyOf(image.image),
                  width: _thumbnailSize,
                  height: _thumbnailSize,
                  fit: BoxFit.cover,
                  errorBuilder: (
                    BuildContext context,
                    Object error,
                    StackTrace? stackTrace,
                  ) => const SizedBox.square(dimension: _thumbnailSize),
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  /// The image with fewer pixels, since many large photos do not fit the memory
  /// of a phone.
  ImageProvider<Object> _smallCopyOf(ImageProvider<Object> image) =>
      ResizeImage(
        image,
        height: (2 * _thumbnailSize * MediaQuery.devicePixelRatioOf(context))
            .round(),
      );
}
