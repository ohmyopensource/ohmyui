// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_message.dart
// @description OhmyuiChatMessage: a message of a conversation in a bubble, from
// someone else or from the user, grouped with the messages around it, with the
// name and the avatar of the author, a quote, attachments, the time, the
// delivery, reactions and actions, in eight colors and three sizes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../calendar/date_language.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../time_picker/clock.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../tooltip/tooltip.dart';
import '../utils/bubble.dart';
import '../utils/css_paint.dart';
import '../utils/neutral_set.dart';
import '../utils/pressable.dart';
import '../utils/shrink_column.dart';
import '../utils/touch_target.dart';
import 'message_attachments.dart';
import 'message_data.dart';
import 'message_footer.dart';
import 'message_quote.dart';
import 'message_style.dart';

export 'message_data.dart';

/// Color of an [OhmyuiChatMessage]: the bubble of the user, the quotes and the
/// focus.
enum OhmyuiChatMessageVariant {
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

/// Size of an [OhmyuiChatMessage].
enum OhmyuiChatMessageSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Message of a conversation in a bubble.
///
/// The messages of the others are at the start, with the avatar and the name of
/// the author, and the ones of the user at the end, in the color of the
/// [variant]. With [groupPosition] the messages of the same author in a row
/// share the name and the avatar, and their bubbles join.
///
/// Screen readers read the author, the text, the time and the delivery as one,
/// then the controls of the message. The widget does not send anything: the
/// functions tell the application what the user does.
///
/// ```dart
/// OhmyuiChatMessage(
///   text: message.text,
///   author: message.author.name,
///   avatar: NetworkImage(message.author.picture),
///   time: message.sentAt,
/// )
/// ```
class OhmyuiChatMessage extends StatefulWidget {
  /// Creates a message.
  const OhmyuiChatMessage({
    super.key,
    this.text = '',
    this.direction = OhmyuiChatMessageDirection.incoming,
    this.author = '',
    this.avatar,
    this.showAvatar = true,
    this.time,
    this.status,
    this.edited = false,
    this.deleted = false,
    this.reply,
    this.attachments = const <OhmyuiChatAttachment>[],
    this.groupPosition = OhmyuiChatGroupPosition.single,
    this.highlighted = false,
    this.variant = OhmyuiChatMessageVariant.primary,
    this.size = OhmyuiChatMessageSize.md,
    this.reactions,
    this.actions = const <Widget>[],
    this.onRetried,
    this.onReplyPressed,
    this.onAttachmentPressed,
    this.child,
  });

  /// Text of the message, with its line breaks.
  final String text;

  /// Who wrote the message.
  final OhmyuiChatMessageDirection direction;

  /// Name of the author.
  final String author;

  /// Picture of the author. When null, the initials.
  final ImageProvider<Object>? avatar;

  /// Whether the messages of the others have the space of the avatar.
  final bool showAvatar;

  /// When the message was written.
  final DateTime? time;

  /// Delivery of a message of the user.
  final OhmyuiChatMessageStatus? status;

  /// Whether the message was edited.
  final bool edited;

  /// Whether the message was deleted: only a note and the time remain.
  final bool deleted;

  /// Message that this one replies to.
  final OhmyuiChatReply? reply;

  /// Files attached to the message. The ones with a preview are before the
  /// others.
  final List<OhmyuiChatAttachment> attachments;

  /// Place of the message among the ones of the same author in a row.
  final OhmyuiChatGroupPosition groupPosition;

  /// Whether the message has a ring, as after a jump to it from a quote.
  final bool highlighted;

  /// Color of the bubble of the user, of the quotes and of the focus.
  final OhmyuiChatMessageVariant variant;

  /// Size of the text and of the bubble.
  final OhmyuiChatMessageSize size;

  /// Reactions under the bubble, such as an `OhmyuiReactions`.
  final Widget? reactions;

  /// Buttons beside the bubble. With a mouse they show while it is over the
  /// message, or while the focus is in it.
  final List<Widget> actions;

  /// Called to send again a message that failed. Without it there is no button.
  final VoidCallback? onRetried;

  /// Called when the quote is pressed, for example to show the quoted message.
  final VoidCallback? onReplyPressed;

  /// Called with an attachment and its position when it is pressed, in place of
  /// opening its address: for example to show the images in a lightbox.
  final void Function(OhmyuiChatAttachment attachment, int index)?
  onAttachmentPressed;

  /// Other content of the bubble, after the text.
  final Widget? child;

  @override
  State<OhmyuiChatMessage> createState() => _OhmyuiChatMessageState();
}

class _OhmyuiChatMessageState extends State<OhmyuiChatMessage> {
  /// Part of the width that a bubble can take.
  static const double _widthFactor = 0.8;

  bool _isHovered = false;
  bool _hasFocus = false;

  bool get _isOutgoing =>
      widget.direction == OhmyuiChatMessageDirection.outgoing;

  /// Delivery, only for the messages that the user did not delete.
  OhmyuiChatMessageStatus? get _status =>
      _isOutgoing && !widget.deleted ? widget.status : null;

  /// Whether the bubble has a text, or the time or the delivery in its place.
  bool get _hasWords =>
      widget.deleted ||
      widget.edited ||
      widget.text != '' ||
      widget.time != null ||
      _status != null && _status != OhmyuiChatMessageStatus.failed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiChatMessageMessages texts = OhmyuiI18n.of(context).chatMessage;
    final MessageMetrics metrics = _metricsOf(widget.size);
    final bool isStart = widget.groupPosition.isStart;
    final bool hasAvatar = !_isOutgoing && widget.showAvatar;
    Widget aligned(Widget child, {double top = 0, double bottom = 0}) =>
        Padding(
          padding: EdgeInsetsDirectional.only(
            start: hasAvatar ? metrics.avatarBox + OhmyuiTokens.spacing2 : 0,
            top: top,
            bottom: bottom,
          ),
          child: Align(
            alignment: _isOutgoing
                ? AlignmentDirectional.centerEnd
                : AlignmentDirectional.centerStart,
            heightFactor: 1,
            child: child,
          ),
        );
    // The touch area of the controls is a part of the space above them.
    final double controlTop = isTouchPlatform ? 0 : OhmyuiTokens.spacing1;

    return Semantics(
      container: true,
      explicitChildNodes: true,
      // Only attachments: there is no other part to read it with.
      label: _hasWords ? null : _labelOf(context, texts),
      child: MouseRegion(
        opaque: false,
        onEnter: (_) => setState(() => _isHovered = true),
        onExit: (_) => setState(() => _isHovered = false),
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onFocusChange: (bool hasFocus) =>
              setState(() => _hasFocus = hasFocus),
          child: Padding(
            padding: EdgeInsets.only(
              top: isStart ? OhmyuiTokens.spacing3 : OhmyuiTokens.spacing0_5,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                if (!_isOutgoing && isStart && widget.author != '')
                  aligned(
                    _author(theme, metrics),
                    bottom: OhmyuiTokens.spacing1,
                  ),
                _row(context, theme, texts, metrics, hasAvatar: hasAvatar),
                if (_status == OhmyuiChatMessageStatus.failed)
                  aligned(
                    _failure(theme, texts, metrics),
                    top: widget.onRetried == null
                        ? OhmyuiTokens.spacing1
                        : controlTop,
                  ),
                if (widget.reactions case final Widget reactions)
                  aligned(_ordered(5, reactions), top: controlTop),
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// A part of the message in the order of the screen readers.
  Widget _ordered(double order, Widget child) =>
      Semantics(sortKey: OrdinalSortKey(order), child: child);

  Widget _author(OhmyuiThemeData theme, MessageMetrics metrics) => Padding(
    padding: const EdgeInsets.symmetric(horizontal: OhmyuiTokens.spacing1),
    // Screen readers read it with the text.
    child: ExcludeSemantics(
      child: Text(
        widget.author,
        maxLines: 1,
        overflow: TextOverflow.ellipsis,
        style: _styleOf(
          theme,
          metrics.small,
          theme.colors.textSubtle,
          weight: OhmyuiTokens.fontWeightSemibold,
        ),
      ),
    ),
  );

  /// The avatar, the bubble and the actions.
  Widget _row(
    BuildContext context,
    OhmyuiThemeData theme,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics, {
    required bool hasAvatar,
  }) {
    final Widget bubble = _bubble(context, theme, texts, metrics);
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: <Widget>[
        if (hasAvatar) ...<Widget>[
          SizedBox(
            width: metrics.avatarBox,
            child: !widget.groupPosition.isEnd
                ? null
                : ExcludeSemantics(
                    child: OhmyuiAvatar(
                      image: widget.avatar,
                      name: widget.author,
                      size: metrics.avatar,
                    ),
                  ),
          ),
          const SizedBox(width: OhmyuiTokens.spacing2),
        ],
        Expanded(
          child: LayoutBuilder(
            builder: (BuildContext context, BoxConstraints constraints) {
              final List<Widget> children = <Widget>[
                Flexible(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(
                      maxWidth: _widthFactor * constraints.maxWidth,
                    ),
                    child: bubble,
                  ),
                ),
                if (widget.actions.isNotEmpty) _actions(),
              ];
              return Row(
                mainAxisAlignment: _isOutgoing
                    ? MainAxisAlignment.end
                    : MainAxisAlignment.start,
                spacing: OhmyuiTokens.spacing1,
                children: _isOutgoing ? children.reversed.toList() : children,
              );
            },
          ),
        ),
      ],
    );
  }

  Widget _actions() => _ordered(
    6,
    AnimatedOpacity(
      opacity: isTouchPlatform || _isHovered || _hasFocus ? 1 : 0,
      // The user of a screen reader has no mouse over the message.
      alwaysIncludeSemantics: true,
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: isTouchPlatform ? 0 : OhmyuiTokens.spacing0_5,
        children: widget.actions,
      ),
    ),
  );

  Widget _bubble(
    BuildContext context,
    OhmyuiThemeData theme,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics,
  ) {
    final OhmyuiColors palette = theme.colors;
    final OhmyuiColorSet set = _colorOf(palette);
    final bool isColored = _isOutgoing && !widget.deleted;
    final Color subtle = isColored ? set.text : palette.textSubtle;
    final MessageColors colors = (
      text: isColored
          ? set.text
          : widget.deleted
          ? palette.textSubtle
          : palette.textDefault,
      subtle: subtle,
      accent: isColored ? set.text : set.strong,
      strong: set.strong,
      focus: set.focus,
      hover: theme.isDark ? 0.14 : 0.08,
    );
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    // The gray of the web is lighter in the light theme.
    final bool isGray =
        widget.variant == OhmyuiChatMessageVariant.neutral && !theme.isDark;
    final Color light = isGray ? palette.neutral.shade200 : set.light;
    final Color dark = isGray ? palette.neutral.shade200 : set.dark;

    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: widget.highlighted ? 1 : 0),
      duration: OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      builder: (BuildContext context, double highlight, Widget? child) =>
          CustomPaint(
            painter: BubblePainter(
              corners: bubbleCorners(
                isLeft: _isOutgoing != isLtr,
                isJoined: !widget.groupPosition.isStart,
              ),
              color: _isOutgoing || widget.deleted
                  ? null
                  : palette.surfaceDefault,
              gradient: isColored ? DiagonalGradient(light, dark) : null,
              borderColor: widget.deleted
                  ? palette.borderControl
                  : _isOutgoing
                  ? null
                  : palette.borderDefault,
              isDashed: widget.deleted,
              ringColor: set.focus,
              ringWidth: 3 * highlight,
            ),
            child: child,
          ),
      child: Padding(
        padding: EdgeInsets.symmetric(
          horizontal: metrics.paddingX + BubblePainter.borderWidth,
          vertical: metrics.paddingY + BubblePainter.borderWidth,
        ),
        child: IconTheme.merge(
          data: IconThemeData(color: colors.text, size: metrics.icon),
          child: DefaultTextStyle(
            style: _styleOf(theme, metrics.text, colors.text),
            child: ShrinkColumn(
              spacing: OhmyuiTokens.spacing1_5,
              children: _content(context, texts, metrics, colors),
            ),
          ),
        ),
      ),
    );
  }

  /// Parts of the bubble, from the quote to the time.
  List<Widget> _content(
    BuildContext context,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics,
    MessageColors colors,
  ) {
    final OhmyuiChatReply? reply = widget.deleted ? null : widget.reply;
    final List<MessageAttachment> attachments = widget.deleted
        ? const <MessageAttachment>[]
        : widget.attachments.indexed.toList();
    final List<MessageAttachment> images = <MessageAttachment>[
      for (final MessageAttachment entry in attachments)
        if (entry.$2.preview != null) entry,
    ];
    final List<MessageAttachment> files = <MessageAttachment>[
      for (final MessageAttachment entry in attachments)
        if (entry.$2.preview == null) entry,
    ];
    return <Widget>[
      if (reply != null)
        MessageQuote(
          reply: reply,
          label: _quoteOf(reply, texts),
          sortKey: const OrdinalSortKey(1),
          colors: colors,
          metrics: metrics,
          onPressed: widget.onReplyPressed,
        ),
      if (images.isNotEmpty)
        _ordered(
          2,
          MessageAttachments.images(
            attachments: images,
            colors: colors,
            metrics: metrics,
            onPressed: widget.onAttachmentPressed,
          ),
        ),
      if (files.isNotEmpty)
        _ordered(
          3,
          MessageAttachments.files(
            attachments: files,
            colors: colors,
            metrics: metrics,
            onPressed: widget.onAttachmentPressed,
          ),
        ),
      ..._footer(context, texts, metrics, colors),
    ];
  }

  /// The text with the time beside it, or the other content between them.
  List<Widget> _footer(
    BuildContext context,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics,
    MessageColors colors,
  ) {
    final Widget? text = widget.deleted
        ? _note(texts, metrics)
        : widget.text != ''
        ? Text(widget.text, textWidthBasis: TextWidthBasis.longestLine)
        : null;
    final Widget? meta = _meta(context, texts, metrics, colors);
    final Widget? child = widget.deleted ? null : widget.child;
    Widget atEnd(Widget child) => Align(
      alignment: AlignmentDirectional.centerEnd,
      widthFactor: 1,
      heightFactor: 1,
      child: child,
    );
    // The text of the message for screen readers, on the first part that is
    // there.
    Widget read(Widget child) => Semantics(
      container: true,
      sortKey: const OrdinalSortKey(0),
      label: _labelOf(context, texts),
      child: ExcludeSemantics(child: child),
    );
    if (child != null) {
      return <Widget>[
        if (text != null) read(text),
        _ordered(4, child),
        if (meta != null)
          text == null
              ? read(atEnd(meta))
              : ExcludeSemantics(child: atEnd(meta)),
      ];
    }
    return <Widget>[
      if (text != null && meta != null)
        read(
          MessageFooter(spacing: OhmyuiTokens.spacing2, text: text, meta: meta),
        )
      else if (text != null)
        read(text)
      else if (meta != null)
        read(atEnd(meta)),
    ];
  }

  /// Note in place of the text of a deleted message.
  Widget _note(OhmyuiChatMessageMessages texts, MessageMetrics metrics) => Row(
    mainAxisSize: MainAxisSize.min,
    spacing: OhmyuiTokens.spacing1_5,
    children: <Widget>[
      Icon(OhmyuiIcons.ban, size: metrics.icon),
      Flexible(
        child: Text(
          texts.deleted,
          style: const TextStyle(fontStyle: FontStyle.italic),
        ),
      ),
    ],
  );

  /// Whether the message was edited, its time and its delivery, or null without
  /// any of them.
  Widget? _meta(
    BuildContext context,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics,
    MessageColors colors,
  ) {
    final DateTime? time = widget.time?.toLocal();
    final IconData? icon = switch (_status) {
      null || OhmyuiChatMessageStatus.failed => null,
      OhmyuiChatMessageStatus.sending => OhmyuiIcons.clock,
      OhmyuiChatMessageStatus.sent => OhmyuiIcons.check,
      OhmyuiChatMessageStatus.delivered ||
      OhmyuiChatMessageStatus.read => OhmyuiIcons.checkCheck,
    };
    final bool isEdited = widget.edited && !widget.deleted;
    if (time == null && icon == null && !isEdited) return null;
    final DateLanguage language = DateLanguage.of(
      OhmyuiI18n.languageOf(context),
    );
    return OhmyuiTooltip(
      // On a phone a long press is for the actions of the message.
      disabled: isTouchPlatform,
      text: <String>[
        if (time != null)
          language.dayAt(language.label(time), clockTextOf(context, time)),
        if (icon != null) _statusText(texts),
      ].join('\n'),
      child: DefaultTextStyle.merge(
        style: TextStyle(
          color: colors.subtle,
          fontSize: metrics.small,
          fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
        ),
        softWrap: false,
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing1,
          children: <Widget>[
            if (isEdited) Text(texts.edited),
            if (time != null) Text(clockTextOf(context, time)),
            if (icon != null)
              Icon(
                icon,
                size: metrics.status,
                color: _status == OhmyuiChatMessageStatus.read
                    ? colors.strong
                    : colors.subtle,
              ),
          ],
        ),
      ),
    );
  }

  /// Why the message is not with the others, and the button to send it again.
  Widget _failure(
    OhmyuiThemeData theme,
    OhmyuiChatMessageMessages texts,
    MessageMetrics metrics,
  ) {
    final OhmyuiColorSet error = theme.colors.error;
    final VoidCallback? onRetried = widget.onRetried;
    final TextStyle style = _styleOf(
      theme,
      metrics.small,
      error.strong,
      weight: OhmyuiTokens.fontWeightMedium,
    );
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        // Screen readers read it with the text.
        ExcludeSemantics(
          child: Icon(
            OhmyuiIcons.circleExclamationPoint,
            size: metrics.status,
            color: error.strong,
          ),
        ),
        const SizedBox(width: OhmyuiTokens.spacing1),
        Flexible(
          child: ExcludeSemantics(child: Text(texts.failed, style: style)),
        ),
        if (onRetried != null)
          _ordered(
            4.5,
            Pressable(
              label: texts.retry,
              onPressed: (Offset? position) => onRetried(),
              builder: (BuildContext context, Set<WidgetState> states) =>
                  CustomPaint(
                    painter: SurfacePainter(
                      radius: OhmyuiTokens.radiusSm,
                      ringColor: states.contains(WidgetState.focused)
                          ? error.focus
                          : null,
                      ringOffset: 0,
                    ),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(
                        minHeight: OhmyuiTokens.controlTargetMin,
                      ),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: OhmyuiTokens.spacing1,
                        ),
                        child: Center(
                          widthFactor: 1,
                          heightFactor: 1,
                          child: Text(
                            texts.retry,
                            style: style.copyWith(
                              fontWeight: OhmyuiTokens.fontWeightBold,
                              decoration: TextDecoration.underline,
                              decorationColor: error.strong,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
            ),
          ),
      ],
    );
  }

  // Texts.

  /// The whole message for screen readers.
  String _labelOf(BuildContext context, OhmyuiChatMessageMessages texts) {
    final OhmyuiChatReply? reply = widget.deleted ? null : widget.reply;
    final DateTime? time = widget.time?.toLocal();
    return <String>[
      if (_isOutgoing) texts.you else widget.author,
      // A quote to press is read as a button.
      if (reply != null && widget.onReplyPressed == null)
        _quoteOf(reply, texts),
      if (widget.deleted) texts.deleted else widget.text,
      if (widget.edited && !widget.deleted) texts.edited,
      if (time != null) clockTextOf(context, time),
      _statusText(texts),
    ].where((String part) => part.trim() != '').join('\n');
  }

  String _quoteOf(OhmyuiChatReply reply, OhmyuiChatMessageMessages texts) =>
      '${texts.inReplyTo} ${reply.author}: ${reply.text}';

  /// Delivery in words, empty without it.
  String _statusText(OhmyuiChatMessageMessages texts) => switch (_status) {
    null => '',
    OhmyuiChatMessageStatus.sending => texts.sending,
    OhmyuiChatMessageStatus.sent => texts.sent,
    OhmyuiChatMessageStatus.delivered => texts.delivered,
    OhmyuiChatMessageStatus.read => texts.read,
    OhmyuiChatMessageStatus.failed => texts.failed,
  };

  // Look.

  TextStyle _styleOf(
    OhmyuiThemeData theme,
    double fontSize,
    Color color, {
    FontWeight weight = OhmyuiTokens.fontWeightRegular,
  }) => TextStyle(
    color: color,
    fontFamily: theme.bodyFontFamily,
    fontSize: fontSize,
    fontWeight: weight,
    height: OhmyuiTokens.fontLineHeightNormal,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );

  MessageMetrics _metricsOf(OhmyuiChatMessageSize size) => switch (size) {
    OhmyuiChatMessageSize.sm => (
      text: OhmyuiTokens.fontSizeSm,
      small: OhmyuiTokens.fontSizeXs,
      paddingX: OhmyuiTokens.spacing2_5,
      paddingY: OhmyuiTokens.spacing1_5,
      avatarBox: OhmyuiTokens.spacing6,
      avatar: OhmyuiAvatarSize.xs,
      tile: OhmyuiTokens.spacing7,
      icon: OhmyuiTokens.iconSizeSm,
      status: OhmyuiTokens.iconSizeXs,
      mediaWidth: 208,
      mediaHeight: 256,
    ),
    OhmyuiChatMessageSize.md => (
      text: OhmyuiTokens.fontSizeMd,
      small: OhmyuiTokens.fontSizeXs,
      paddingX: OhmyuiTokens.spacing3,
      paddingY: OhmyuiTokens.spacing2,
      avatarBox: OhmyuiTokens.spacing8,
      avatar: OhmyuiAvatarSize.sm,
      tile: OhmyuiTokens.spacing8,
      icon: OhmyuiTokens.iconSizeMd,
      status: OhmyuiTokens.iconSizeSm,
      mediaWidth: 256,
      mediaHeight: 320,
    ),
    OhmyuiChatMessageSize.lg => (
      text: OhmyuiTokens.fontSizeLg,
      small: OhmyuiTokens.fontSizeSm,
      paddingX: OhmyuiTokens.spacing3_5,
      paddingY: OhmyuiTokens.spacing2_5,
      avatarBox: OhmyuiTokens.spacing10,
      avatar: OhmyuiAvatarSize.md,
      tile: OhmyuiTokens.spacing9,
      icon: OhmyuiTokens.iconSizeLg,
      status: OhmyuiTokens.iconSizeMd,
      mediaWidth: 304,
      mediaHeight: 384,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiChatMessageVariant.primary => colors.primary,
    OhmyuiChatMessageVariant.secondary => colors.secondary,
    OhmyuiChatMessageVariant.tertiary => colors.tertiary,
    OhmyuiChatMessageVariant.success => colors.success,
    OhmyuiChatMessageVariant.warning => colors.warning,
    OhmyuiChatMessageVariant.error => colors.error,
    OhmyuiChatMessageVariant.info => colors.info,
    OhmyuiChatMessageVariant.neutral => neutralSetOf(colors),
  };
}
