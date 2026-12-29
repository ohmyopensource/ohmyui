// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file lightbox_picture.dart
// @description Image of a lightbox at its own size, or as large as the stage,
// with a loader while it comes and a message when it does not.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../icons/icons.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/motion.dart';

/// Image of a lightbox. It keeps the first [image] that it receives.
class LightboxPicture extends StatefulWidget {
  /// Creates an image.
  const LightboxPicture({
    super.key,
    required this.image,
    required this.color,
    required this.onLoaded,
    required this.onFailed,
  });

  /// Image to show.
  final ImageProvider<Object> image;

  /// Color of the loader and of the message.
  final Color color;

  /// Called with the size of the image when it is there.
  final ValueChanged<Size> onLoaded;

  /// Called when the image cannot load.
  final VoidCallback onFailed;

  @override
  State<LightboxPicture> createState() => _LightboxPictureState();
}

enum _PictureStatus { loading, loaded, failed }

class _LightboxPictureState extends State<LightboxPicture> {
  late final ImageStreamListener _listener = ImageStreamListener(
    _handleImage,
    onError: _handleError,
  );
  ImageStream? _stream;
  _PictureStatus _status = _PictureStatus.loading;

  /// Whether the image was already in memory: it appears without a transition.
  bool _isReady = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_stream != null) return;
    _stream = widget.image.resolve(createLocalImageConfiguration(context))
      ..addListener(_listener);
    _isReady = _status == _PictureStatus.loaded;
  }

  @override
  void dispose() {
    _stream?.removeListener(_listener);
    super.dispose();
  }

  void _handleImage(ImageInfo info, bool isSynchronous) {
    final Size size =
        Size(info.image.width.toDouble(), info.image.height.toDouble()) /
        info.scale;
    info.dispose();
    // An animated image calls it for each of its frames.
    if (_status == _PictureStatus.loaded) return;
    _finish(_PictureStatus.loaded, () => widget.onLoaded(size));
  }

  void _handleError(Object error, StackTrace? stackTrace) =>
      _finish(_PictureStatus.failed, widget.onFailed);

  /// An image that is already in memory answers while the lightbox is building.
  void _finish(_PictureStatus status, VoidCallback callback) {
    _status = status;
    WidgetsBinding.instance
      ..addPostFrameCallback((Duration time) {
        if (!mounted) return;
        setState(() {});
        callback();
      })
      ..ensureVisualUpdate();
  }

  @override
  Widget build(BuildContext context) {
    return Center(
      child: switch (_status) {
        _PictureStatus.loading => IconTheme(
          data: IconThemeData(color: widget.color),
          child: const OhmyuiSpinner(
            variant: OhmyuiSpinnerVariant.current,
            size: OhmyuiSpinnerSize.lg,
          ),
        ),
        _PictureStatus.loaded => _appearing(context),
        _PictureStatus.failed => _message(context),
      },
    );
  }

  Widget _appearing(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: _isReady ? 1 : 0, end: 1),
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double opacity, Widget? child) =>
          Opacity(opacity: opacity, child: child),
      child: Image(image: widget.image, fit: BoxFit.contain),
    );
  }

  Widget _message(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing2,
      children: <Widget>[
        Icon(OhmyuiIcons.imageOff, size: 40, color: widget.color),
        Text(
          OhmyuiI18n.of(context).lightbox.error,
          textAlign: TextAlign.center,
          style: TextStyle(
            color: widget.color,
            fontFamily: OhmyuiTheme.of(context).bodyFontFamily,
            fontSize: OhmyuiTokens.fontSizeMd,
            leadingDistribution: TextLeadingDistribution.even,
            decoration: TextDecoration.none,
          ),
        ),
      ],
    );
  }
}
