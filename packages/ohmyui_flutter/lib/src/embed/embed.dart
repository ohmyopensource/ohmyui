// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file embed.dart
// @description OhmyuiEmbed: an external page, such as a map or a video, in a
// frame with an aspect ratio or a height, with a loader while it loads and a
// message with a link when it cannot load. The application passes the web view.

import 'package:flutter/scheduler.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../router/router.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/media_frame.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/spinning_loader.dart';
import 'embed_url.dart';

/// Shape of the frame of an [OhmyuiEmbed].
enum OhmyuiEmbedShape {
  /// Square corners.
  square,

  /// Rounded corners.
  rounded,
}

/// Shadow of the frame of an [OhmyuiEmbed].
enum OhmyuiEmbedShadow {
  /// No shadow.
  none,

  /// Small shadow.
  sm,

  /// Medium shadow.
  md,

  /// Large shadow.
  lg,
}

/// Page that an [OhmyuiEmbed] shows, for the web view of the application.
@immutable
class OhmyuiEmbedPage {
  /// Creates a page.
  const OhmyuiEmbedPage({
    required this.url,
    required this.onLoaded,
    required this.onFailed,
  });

  /// Address to open, always `http` or `https`.
  final Uri url;

  /// To call when the page is there: the loader goes away.
  final VoidCallback onLoaded;

  /// To call when the page cannot load: the message takes its place.
  final VoidCallback onFailed;
}

/// External page in a frame.
///
/// The package has no plugin of its own, so [builder] builds the web view, for
/// example with `webview_flutter` on Android and iOS, and tells when the page
/// is there. The README has the whole code. The frame is as wide as its
/// container.
///
/// Only `http` and `https` addresses open: with any other address, such as
/// `javascript:`, the frame shows that the page cannot load.
///
/// ```dart
/// OhmyuiEmbed(
///   src: 'https://www.openstreetmap.org/export/embed.html',
///   semanticLabel: 'Map of the campus',
///   builder: (BuildContext context, OhmyuiEmbedPage page) => WebPage(page),
/// )
/// ```
class OhmyuiEmbed extends StatefulWidget {
  /// Creates a frame with a page.
  const OhmyuiEmbed({
    super.key,
    required this.src,
    this.semanticLabel = '',
    this.shape = OhmyuiEmbedShape.rounded,
    this.ratio = 16 / 9,
    this.height,
    this.shadow = OhmyuiEmbedShadow.none,
    this.bordered = true,
    this.errorMessage = '',
    this.onLoaded,
    this.onFailed,
    required this.builder,
  });

  /// Address of the page.
  final String src;

  /// Name of the page for screen readers. When empty, "Embedded content" in the
  /// language of the application.
  final String semanticLabel;

  /// Shape of the frame.
  final OhmyuiEmbedShape shape;

  /// Width of the frame divided by its height, used without a [height]. When
  /// null, the frame is 320 pixels high.
  final double? ratio;

  /// Height of the frame, in place of the [ratio].
  final double? height;

  /// Shadow of the frame.
  final OhmyuiEmbedShadow shadow;

  /// Whether the frame has a border.
  final bool bordered;

  /// Message when the page cannot load. When empty, the one of the language.
  final String errorMessage;

  /// Called when the page is there.
  final VoidCallback? onLoaded;

  /// Called when the page cannot load.
  final VoidCallback? onFailed;

  /// Builds the web view.
  final Widget Function(BuildContext context, OhmyuiEmbedPage page) builder;

  @override
  State<OhmyuiEmbed> createState() => _OhmyuiEmbedState();
}

enum _EmbedStatus { loading, loaded, failed }

class _OhmyuiEmbedState extends State<OhmyuiEmbed> {
  late Uri? _url = embedUrl(widget.src);
  _EmbedStatus _status = _EmbedStatus.loading;

  @override
  void didUpdateWidget(OhmyuiEmbed oldWidget) {
    super.didUpdateWidget(oldWidget);
    final Uri? url = embedUrl(widget.src);
    if (url == _url) return;
    _url = url;
    _status = _EmbedStatus.loading;
  }

  void _finish(Uri url, _EmbedStatus status) {
    // Only the first answer of the current page counts: on Android a page that
    // fails also finishes.
    if (!mounted || url != _url || _status != _EmbedStatus.loading) return;
    if (SchedulerBinding.instance.schedulerPhase ==
        SchedulerPhase.persistentCallbacks) {
      // The web view answered while the application was still building.
      SchedulerBinding.instance.addPostFrameCallback((_) {
        _finish(url, status);
      });
      return;
    }
    setState(() => _status = status);
    if (status == _EmbedStatus.loaded) {
      widget.onLoaded?.call();
    } else {
      widget.onFailed?.call();
    }
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiEmbedMessages texts = OhmyuiI18n.of(context).embed;
    final Uri? url = _url;
    final _EmbedStatus status = url == null ? _EmbedStatus.failed : _status;

    final Widget frame = MediaFrame(
      radius: switch (widget.shape) {
        OhmyuiEmbedShape.square => OhmyuiTokens.radiusNone,
        OhmyuiEmbedShape.rounded => OhmyuiTokens.radiusMd,
      },
      shadows: switch (widget.shadow) {
        OhmyuiEmbedShadow.none => const <BoxShadow>[],
        OhmyuiEmbedShadow.sm => OhmyuiTokens.shadowSm,
        OhmyuiEmbedShadow.md => OhmyuiTokens.shadowMd,
        OhmyuiEmbedShadow.lg => OhmyuiTokens.shadowLg,
      },
      bordered: widget.bordered,
      child: Stack(
        fit: StackFit.expand,
        children: <Widget>[
          if (url != null && status != _EmbedStatus.failed)
            Semantics(
              container: true,
              explicitChildNodes: true,
              label: widget.semanticLabel != ''
                  ? widget.semanticLabel
                  : texts.title,
              child: KeyedSubtree(
                // Another address starts from a new web view.
                key: ValueKey<Uri>(url),
                child: widget.builder(
                  context,
                  OhmyuiEmbedPage(
                    url: url,
                    onLoaded: () => _finish(url, _EmbedStatus.loaded),
                    onFailed: () => _finish(url, _EmbedStatus.failed),
                  ),
                ),
              ),
            ),
          AnimatedSwitcher(
            duration: reducesMotionOf(context)
                ? Duration.zero
                : OhmyuiTokens.transitionDurationNormal,
            switchInCurve: OhmyuiTokens.transitionEasingEaseOut,
            child: KeyedSubtree(
              key: ValueKey<_EmbedStatus>(status),
              child: switch (status) {
                _EmbedStatus.loading => _loader(theme, texts),
                _EmbedStatus.loaded => const SizedBox.shrink(),
                _EmbedStatus.failed => _error(theme, texts, url),
              },
            ),
          ),
        ],
      ),
    );
    final double? height = widget.height ?? (widget.ratio == null ? 320 : null);
    return height != null
        ? SizedBox(width: double.infinity, height: height, child: frame)
        : AspectRatio(aspectRatio: widget.ratio!, child: frame);
  }

  /// Loader above the page, which is already there but still empty.
  Widget _loader(OhmyuiThemeData theme, OhmyuiEmbedMessages texts) {
    return SizedBox.expand(
      child: ExcludeSemantics(
        child: ColoredBox(
          color: MediaFrame.backgroundOf(theme),
          child: MediaMessage(
            icon: const SpinningLoader(
              size: OhmyuiTokens.spacing7,
              slowsDown: true,
            ),
            text: texts.loading,
          ),
        ),
      ),
    );
  }

  Widget _error(OhmyuiThemeData theme, OhmyuiEmbedMessages texts, Uri? url) {
    return SizedBox.expand(
      child: MediaMessage(
        icon: const Icon(OhmyuiIcons.frame),
        text: widget.errorMessage != ''
            ? widget.errorMessage
            : texts.unavailable,
        action: url == null ? null : _link(theme, texts.open, url),
      ),
    );
  }

  /// Link to the page, outside the application.
  Widget _link(OhmyuiThemeData theme, String label, Uri url) {
    final OhmyuiColorSet color = theme.colors.primary;
    return Pressable(
      label: label,
      semantics: SemanticsProperties(link: true, linkUrl: url),
      onPressed: (Offset? position) => openUrl(context, url),
      builder: (BuildContext context, Set<WidgetState> states) {
        final Color textColor =
            states.contains(WidgetState.hovered) ||
                states.contains(WidgetState.pressed)
            ? (theme.isDark ? color.shade200 : color.shade800)
            : (theme.isDark ? color.shade300 : color.shade700);
        return CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusXs,
            ringColor: states.contains(WidgetState.focused)
                ? color.focus
                : null,
            ringWidth: OhmyuiTokens.borderWidthSm,
            ringOffset: OhmyuiTokens.spacing0_5,
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              color: textColor,
              fontFamily: theme.bodyFontFamily,
              fontSize: OhmyuiTokens.fontSizeSm,
              fontWeight: OhmyuiTokens.fontWeightSemibold,
              height: OhmyuiTokens.fontLineHeightSnug,
              decoration: TextDecoration.underline,
              decorationColor: textColor,
            ),
          ),
        );
      },
    );
  }
}
