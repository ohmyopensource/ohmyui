// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file qr_code.dart
// @description OhmyuiQrCode: a QR code made from a text, dark on light in both
// themes, with a logo in the center, a frame, a caption and buttons to download
// it and to copy it, in eight colors and three sizes.

import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/widgets.dart';

import '../button/button.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import 'qr_encode.dart';
import 'qr_image.dart';
import 'qr_paths.dart';

export 'qr_encode.dart' show OhmyuiQrCodeErrorCorrection;
export 'qr_paths.dart' show OhmyuiQrCodeEyeShape, OhmyuiQrCodeModuleShape;

/// Color of an [OhmyuiQrCode].
enum OhmyuiQrCodeVariant {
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

/// Parts of an [OhmyuiQrCode] in a dark tone of its color.
enum OhmyuiQrCodeColored {
  /// None: the code is black.
  none,

  /// The finder patterns in the corners.
  eyes,

  /// The whole code.
  all,
}

/// Size of an [OhmyuiQrCode].
enum OhmyuiQrCodeSize {
  /// 128 pixels wide.
  sm,

  /// 176 pixels wide.
  md,

  /// 240 pixels wide.
  lg,
}

/// Saves, shares or copies the PNG image of an [OhmyuiQrCode].
typedef OhmyuiQrCodeExport = FutureOr<void> Function(Uint8List png);

/// Gives the image of an [OhmyuiQrCode], for the buttons of the application.
class OhmyuiQrCodeController {
  /// Creates a controller, to give to one code.
  OhmyuiQrCodeController();

  Future<Uint8List> Function()? _toPng;

  /// The code as a PNG image of at least 1024 pixels, with its colors and its
  /// logo. It fails while no code has this controller, or when there is no code
  /// for the text.
  Future<Uint8List> toPng() async {
    final Future<Uint8List> Function()? toPng = _toPng;
    if (toPng == null) throw StateError('No QR code has this controller.');
    return toPng();
  }
}

/// QR code of a text: a link, a contact, a Wi-Fi network.
///
/// The code is dark on a light square in both themes, since many readers cannot
/// read the opposite. With a [logo] the error correction is the highest, so
/// that the code can be read under it.
///
/// The package has no access to the files and to the images of the clipboard:
/// [onDownload] and [onCopy] receive the PNG image, and their buttons appear
/// only with them.
///
/// ```dart
/// OhmyuiQrCode(
///   'https://ohmyopensource.org',
///   caption: 'Scan me',
///   onDownload: (Uint8List png) => gallery.save(png),
/// )
/// ```
class OhmyuiQrCode extends StatefulWidget {
  /// Creates the code of a text.
  const OhmyuiQrCode(
    this.value, {
    super.key,
    this.errorCorrection = OhmyuiQrCodeErrorCorrection.medium,
    this.variant = OhmyuiQrCodeVariant.primary,
    this.colored = OhmyuiQrCodeColored.eyes,
    this.moduleShape = OhmyuiQrCodeModuleShape.square,
    this.eyeShape = OhmyuiQrCodeEyeShape.rounded,
    this.size = OhmyuiQrCodeSize.md,
    this.framed = true,
    this.caption = '',
    this.logo,
    this.logoSize = 0.2,
    this.semanticLabel = '',
    this.controller,
    this.onDownload,
    this.onCopy,
  });

  /// Text in the code.
  final String value;

  /// Part of the code that can be covered. The highest with a [logo].
  final OhmyuiQrCodeErrorCorrection errorCorrection;

  /// Color of the frame and of the [colored] parts.
  final OhmyuiQrCodeVariant variant;

  /// Parts of the code in a dark tone of the [variant].
  final OhmyuiQrCodeColored colored;

  /// Shape of the modules.
  final OhmyuiQrCodeModuleShape moduleShape;

  /// Shape of the three finder patterns.
  final OhmyuiQrCodeEyeShape eyeShape;

  /// Width of the code.
  final OhmyuiQrCodeSize size;

  /// Whether the code, the caption and the buttons are in a frame.
  final bool framed;

  /// Text under the code.
  final String caption;

  /// Image in the center of the code.
  final ImageProvider<Object>? logo;

  /// Part of the side of the code that the [logo] takes, from 0.1 to 0.3.
  final double logoSize;

  /// Name of the code for screen readers. When empty, "QR code: " and the
  /// [value], in the language of the application.
  final String semanticLabel;

  /// Gives the image of the code to the application.
  final OhmyuiQrCodeController? controller;

  /// Saves or shares the image after a tap on the download button. When null,
  /// there is no button. If it throws, screen readers read that it failed.
  final OhmyuiQrCodeExport? onDownload;

  /// Copies the image after a tap on the copy button. When null, there is no
  /// button. If it throws, screen readers read that it failed.
  final OhmyuiQrCodeExport? onCopy;

  @override
  State<OhmyuiQrCode> createState() => _OhmyuiQrCodeState();
}

/// Result of a button.
enum _QrResult { copied, copyFailed, downloadFailed }

typedef _QrMetrics = ({double width, double padding, double fontSize});

class _OhmyuiQrCodeState extends State<OhmyuiQrCode> {
  static const double _border = 1.5;

  /// Time during which the copy button shows that the code has been copied.
  static const Duration _copiedDuration = Duration(seconds: 2);

  QrPaths? _paths;
  _QrResult? _result;
  bool _justCopied = false;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _draw();
    widget.controller?._toPng = _toPng;
  }

  @override
  void didUpdateWidget(OhmyuiQrCode oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.controller != oldWidget.controller) {
      _release(oldWidget.controller);
      widget.controller?._toPng = _toPng;
    }
    if (widget.value != oldWidget.value ||
        widget.errorCorrection != oldWidget.errorCorrection ||
        widget.moduleShape != oldWidget.moduleShape ||
        widget.eyeShape != oldWidget.eyeShape ||
        widget.logoSize != oldWidget.logoSize ||
        (widget.logo == null) != (oldWidget.logo == null)) {
      _draw();
    }
  }

  @override
  void dispose() {
    _release(widget.controller);
    _timer?.cancel();
    super.dispose();
  }

  void _release(OhmyuiQrCodeController? controller) {
    if (controller?._toPng == _toPng) controller?._toPng = null;
  }

  void _draw() => _paths = drawQrCode(
    widget.value,
    errorCorrection: widget.errorCorrection,
    moduleShape: widget.moduleShape,
    eyeShape: widget.eyeShape,
    logoRatio: widget.logo == null ? null : widget.logoSize,
  );

  // Image.

  Future<Uint8List> _toPng() async {
    final QrPaths? paths = _paths;
    if (paths == null) throw StateError('There is no QR code for the text.');
    final QrColors colors = _colorsOf(OhmyuiTheme.of(context));
    final ImageProvider<Object>? logo = widget.logo;
    if (logo == null) return qrPng(paths, colors);
    final ImageInfo info = await loadImage(
      logo,
      createLocalImageConfiguration(context),
    );
    try {
      return await qrPng(paths, colors, logo: info);
    } finally {
      info.dispose();
    }
  }

  Future<void> _download() async {
    final bool isDone = await _export(widget.onDownload);
    if (!mounted) return;
    setState(() => _result = isDone ? null : _QrResult.downloadFailed);
  }

  Future<void> _copy() async {
    final bool isDone = await _export(widget.onCopy);
    if (!mounted) return;
    setState(() {
      _justCopied = isDone;
      _result = isDone ? _QrResult.copied : _QrResult.copyFailed;
    });
    _timer?.cancel();
    if (!isDone) return;
    _timer = Timer(_copiedDuration, () => setState(() => _justCopied = false));
  }

  /// Gives the image to the application, and returns whether it worked.
  Future<bool> _export(OhmyuiQrCodeExport? action) async {
    try {
      await action?.call(await _toPng());
      return true;
    } on Object {
      return false;
    }
  }

  // Look.

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiQrCodeMessages texts = OhmyuiI18n.of(context).qrCode;
    final bool hasActions =
        _paths != null && (widget.onDownload != null || widget.onCopy != null);
    final Widget content = Column(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing3,
      children: <Widget>[
        SizedBox(width: _metrics.width, child: _code(theme, texts)),
        if (widget.caption != '')
          ConstrainedBox(
            constraints: BoxConstraints(maxWidth: _metrics.width),
            child: Text(
              widget.caption,
              textAlign: TextAlign.center,
              style: TextStyle(
                color: theme.colors.textDefault,
                fontFamily: theme.headingFontFamily,
                fontSize: _metrics.fontSize,
                fontWeight: OhmyuiTokens.fontWeightSemibold,
                height: OhmyuiTokens.fontLineHeightSnug,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
        if (hasActions) _actions(texts),
      ],
    );
    return Align(
      // It keeps its width where the container asks to fill it.
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: widget.framed ? _frame(theme, content) : content,
    );
  }

  Widget _frame(OhmyuiThemeData theme, Widget content) {
    final OhmyuiColors colors = theme.colors;
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    final Color? tint = _variantOf(colors)?.light;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusLg,
        gradient: DiagonalGradient(
          tint == null
              ? background
              : Color.alphaBlend(
                  tint.withValues(alpha: tint.a * (theme.isDark ? 0.2 : 0.3)),
                  background,
                ),
          background,
        ),
        borderColor:
            tint ??
            (theme.isDark ? colors.neutral.shade300 : colors.neutral.shade200),
        borderWidth: _border,
        shadows: OhmyuiTokens.shadowSm,
      ),
      child: Padding(
        padding: EdgeInsets.all(_metrics.padding + _border),
        child: content,
      ),
    );
  }

  /// The code, or the message for a text that is too long.
  Widget _code(OhmyuiThemeData theme, OhmyuiQrCodeMessages texts) {
    final QrPaths? paths = _paths;
    if (paths == null) {
      return ConstrainedBox(
        constraints: BoxConstraints(minHeight: _metrics.width),
        child: Center(
          heightFactor: 1,
          child: Padding(
            padding: const EdgeInsets.all(OhmyuiTokens.spacing3),
            child: Text(
              widget.value == '' ? '' : texts.tooLong,
              textAlign: TextAlign.center,
              style: TextStyle(
                color: theme.colors.error.strong,
                fontFamily: theme.bodyFontFamily,
                fontSize: OhmyuiTokens.fontSizeSm,
                height: OhmyuiTokens.fontLineHeightNormal,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
        ),
      );
    }
    final double logoRatio = (paths.logo?.width ?? 0) / paths.extent;
    return Semantics(
      container: true,
      image: true,
      label: widget.semanticLabel != ''
          ? widget.semanticLabel
          : interpolate(texts.label, <String, Object>{'value': widget.value}),
      child: AspectRatio(
        aspectRatio: 1,
        child: CustomPaint(
          painter: QrPainter(
            paths,
            _colorsOf(theme),
            radius: OhmyuiTokens.radiusMd,
          ),
          child: switch (widget.logo) {
            null => null,
            final ImageProvider<Object> logo => FractionallySizedBox(
              widthFactor: logoRatio,
              heightFactor: logoRatio,
              child: Image(
                image: logo,
                fit: BoxFit.contain,
                filterQuality: FilterQuality.medium,
                excludeFromSemantics: true,
                errorBuilder: (
                  BuildContext context,
                  Object error,
                  StackTrace? stackTrace,
                ) => const SizedBox.shrink(),
              ),
            ),
          },
        ),
      ),
    );
  }

  Widget _actions(OhmyuiQrCodeMessages texts) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      liveRegion: _result == null ? null : true,
      label: switch (_result) {
        null => '',
        _QrResult.copied => texts.copied,
        _QrResult.copyFailed => texts.copyFailed,
        _QrResult.downloadFailed => texts.downloadFailed,
      },
      child: Wrap(
        alignment: WrapAlignment.center,
        spacing: OhmyuiTokens.spacing2,
        runSpacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          if (widget.onDownload != null)
            _button(texts.download, OhmyuiIcons.download, _download),
          if (widget.onCopy != null)
            _justCopied
                ? _button(texts.copiedShort, OhmyuiIcons.check, _copy)
                : _button(texts.copy, OhmyuiIcons.copy, _copy),
        ],
      ),
    );
  }

  static Widget _button(String label, IconData icon, VoidCallback onPressed) {
    return IntrinsicWidth(
      child: OhmyuiButton(
        label: label,
        icon: Icon(icon),
        variant: OhmyuiButtonVariant.outline,
        size: OhmyuiButtonSize.sm,
        onPressed: onPressed,
      ),
    );
  }

  _QrMetrics get _metrics => switch (widget.size) {
    OhmyuiQrCodeSize.sm => (
      width: 128,
      padding: OhmyuiTokens.spacing3,
      fontSize: OhmyuiTokens.fontSizeSm,
    ),
    OhmyuiQrCodeSize.md => (
      width: 176,
      padding: OhmyuiTokens.spacing4,
      fontSize: OhmyuiTokens.fontSizeMd,
    ),
    OhmyuiQrCodeSize.lg => (
      width: 240,
      padding: OhmyuiTokens.spacing5,
      fontSize: OhmyuiTokens.fontSizeLg,
    ),
  };

  QrColors _colorsOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    // The gray scale of the dark theme goes from dark to light.
    final Color dark = theme.isDark
        ? colors.neutral.shade50
        : colors.neutral.shade900;
    final Color accent = _variantOf(colors)?.shade800 ?? dark;
    return (
      light: colors.neutral.shade0,
      modules: widget.colored == OhmyuiQrCodeColored.all ? accent : dark,
      eyes: widget.colored == OhmyuiQrCodeColored.none ? dark : accent,
    );
  }

  /// Colors of the variant, or null for gray.
  OhmyuiColorSet? _variantOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiQrCodeVariant.primary => colors.primary,
    OhmyuiQrCodeVariant.secondary => colors.secondary,
    OhmyuiQrCodeVariant.tertiary => colors.tertiary,
    OhmyuiQrCodeVariant.success => colors.success,
    OhmyuiQrCodeVariant.warning => colors.warning,
    OhmyuiQrCodeVariant.error => colors.error,
    OhmyuiQrCodeVariant.info => colors.info,
    OhmyuiQrCodeVariant.neutral => null,
  };
}
