// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file image.dart
// @description OhmyuiImage: an image in a frame with an aspect ratio, a shape,
// a border and a shadow, with a caption, a loader while it loads and a message
// when it cannot load.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/media_frame.dart';
import '../utils/motion.dart';
import '../utils/spinning_loader.dart';

/// Shape of the frame of an [OhmyuiImage].
enum OhmyuiImageShape {
  /// Square corners.
  square,

  /// Rounded corners.
  rounded,

  /// Circle, or round ends in a frame that is not a square.
  circle,
}

/// Shadow of the frame of an [OhmyuiImage].
enum OhmyuiImageShadow {
  /// No shadow.
  none,

  /// Small shadow.
  sm,

  /// Medium shadow.
  md,

  /// Large shadow.
  lg,
}

/// Image in a frame, which keeps its place while the image loads.
///
/// It is as wide as its container. Without a [semanticLabel] the image is a
/// decoration, and screen readers skip it.
///
/// ```dart
/// OhmyuiImage(
///   image: const NetworkImage('https://example.com/campus.jpg'),
///   semanticLabel: 'The entrance of the campus',
///   caption: 'The campus of Pesche',
/// )
/// ```
class OhmyuiImage extends StatefulWidget {
  /// Creates an image.
  const OhmyuiImage({
    super.key,
    required this.image,
    this.semanticLabel = '',
    this.description = '',
    this.caption = '',
    this.shape = OhmyuiImageShape.rounded,
    this.ratio = 16 / 9,
    this.fit = BoxFit.cover,
    this.shadow = OhmyuiImageShadow.none,
    this.bordered = false,
    this.onLoaded,
    this.onFailed,
  });

  /// Image, such as a [NetworkImage] or an [AssetImage]. When null, the frame
  /// shows that there is no image.
  final ImageProvider<Object>? image;

  /// What the image shows, for screen readers.
  final String semanticLabel;

  /// Longer description, which screen readers read after the [semanticLabel].
  final String description;

  /// Text below the image.
  final String caption;

  /// Shape of the frame.
  final OhmyuiImageShape shape;

  /// Width of the frame divided by its height. When null, the one of the image.
  final double? ratio;

  /// How the image fills the frame.
  final BoxFit fit;

  /// Shadow of the frame.
  final OhmyuiImageShadow shadow;

  /// Whether the frame has a border.
  final bool bordered;

  /// Called when the image is there.
  final VoidCallback? onLoaded;

  /// Called when the image cannot load.
  final VoidCallback? onFailed;

  @override
  State<OhmyuiImage> createState() => _OhmyuiImageState();
}

enum _ImageStatus { loading, loaded, failed }

class _OhmyuiImageState extends State<OhmyuiImage> {
  late final ImageStreamListener _listener = ImageStreamListener(
    _handleImage,
    onError: _handleError,
  );
  ImageStream? _stream;
  _ImageStatus _status = _ImageStatus.loading;

  /// Whether the state is asking for the image: one that is already in memory
  /// answers at once.
  bool _isResolving = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _resolve();
  }

  @override
  void didUpdateWidget(OhmyuiImage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.image == oldWidget.image) return;
    _status = _ImageStatus.loading;
    _resolve();
  }

  @override
  void dispose() {
    _stream?.removeListener(_listener);
    super.dispose();
  }

  void _resolve() {
    final ImageStream? stream = widget.image?.resolve(
      createLocalImageConfiguration(context),
    );
    if (stream == null) _status = _ImageStatus.failed;
    if (stream?.key == _stream?.key) return;
    _stream?.removeListener(_listener);
    _stream = stream;
    _isResolving = true;
    stream?.addListener(_listener);
    _isResolving = false;
  }

  void _handleImage(ImageInfo info, bool synchronousCall) {
    info.dispose();
    // An animated image calls it for each of its frames.
    if (_status == _ImageStatus.loaded) return;
    _finish(_ImageStatus.loaded, () => widget.onLoaded?.call());
  }

  void _handleError(Object error, StackTrace? stackTrace) {
    if (_status == _ImageStatus.failed) return;
    _finish(_ImageStatus.failed, () => widget.onFailed?.call());
  }

  void _finish(_ImageStatus status, VoidCallback callback) {
    if (_isResolving) {
      _status = status;
      // The application is still building.
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) callback();
      });
    } else {
      setState(() => _status = status);
      callback();
    }
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiImageMessages texts = OhmyuiI18n.of(context).image;
    final Widget frame = _frame(context, texts);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OhmyuiTokens.spacing2,
      children: <Widget>[
        if (widget.semanticLabel == '')
          ExcludeSemantics(child: frame)
        else
          Semantics(
            container: true,
            image: true,
            label: _status == _ImageStatus.failed
                ? '${widget.semanticLabel}, ${texts.unavailable}'
                : widget.semanticLabel,
            hint: widget.description,
            child: ExcludeSemantics(child: frame),
          ),
        if (widget.caption != '')
          Text(
            widget.caption,
            textAlign: TextAlign.center,
            style: TextStyle(
              color: theme.colors.textMuted,
              fontFamily: theme.bodyFontFamily,
              fontSize: OhmyuiTokens.fontSizeSm,
              fontWeight: OhmyuiTokens.fontWeightRegular,
              height: OhmyuiTokens.fontLineHeightNormal,
              leadingDistribution: TextLeadingDistribution.even,
              decoration: TextDecoration.none,
            ),
          ),
      ],
    );
  }

  Widget _frame(BuildContext context, OhmyuiImageMessages texts) {
    final bool isLoaded = _status == _ImageStatus.loaded;
    final double? ratio = widget.ratio;
    final Widget content = Stack(
      children: <Widget>[
        ConstrainedBox(
          // Room for the loader, where the image has not a size yet.
          constraints: BoxConstraints(
            minWidth: double.infinity,
            minHeight: ratio != null
                ? double.infinity
                : isLoaded
                ? 0
                : OhmyuiTokens.spacing32,
          ),
          child: _status == _ImageStatus.failed
              ? null
              : AnimatedOpacity(
                  opacity: isLoaded ? 1 : 0,
                  duration: reducesMotionOf(context)
                      ? Duration.zero
                      : OhmyuiTokens.transitionDurationNormal,
                  curve: OhmyuiTokens.transitionEasingEaseOut,
                  child: Image(
                    image: widget.image!,
                    fit: widget.fit,
                    excludeFromSemantics: true,
                    errorBuilder: (
                      BuildContext context,
                      Object error,
                      StackTrace? stackTrace,
                    ) => const SizedBox.shrink(),
                  ),
                ),
        ),
        if (!isLoaded)
          Positioned.fill(
            child: _status == _ImageStatus.failed
                ? MediaMessage(
                    icon: const Icon(OhmyuiIcons.imageOff),
                    text: texts.unavailable,
                  )
                : const MediaMessage(
                    icon: SpinningLoader(
                      size: OhmyuiTokens.spacing7,
                      slowsDown: true,
                    ),
                  ),
          ),
      ],
    );
    final Widget frame = MediaFrame(
      radius: switch (widget.shape) {
        OhmyuiImageShape.square => OhmyuiTokens.radiusNone,
        OhmyuiImageShape.rounded => OhmyuiTokens.radiusMd,
        OhmyuiImageShape.circle => OhmyuiTokens.radiusFull,
      },
      shadows: switch (widget.shadow) {
        OhmyuiImageShadow.none => const <BoxShadow>[],
        OhmyuiImageShadow.sm => OhmyuiTokens.shadowSm,
        OhmyuiImageShadow.md => OhmyuiTokens.shadowMd,
        OhmyuiImageShadow.lg => OhmyuiTokens.shadowLg,
      },
      bordered: widget.bordered,
      child: content,
    );
    return ratio == null
        ? frame
        : AspectRatio(aspectRatio: ratio, child: frame);
  }
}
