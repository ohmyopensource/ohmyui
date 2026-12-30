// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file conversation_item.dart
// @description OhmyuiConversationItem: a conversation in a list of chats, with
// the avatar and its presence, the name, the time of the last message, a preview
// of it or who is writing, the count of the unread messages and the muted state,
// in eight colors and three sizes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../calendar/date_language.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../link/link.dart' show OhmyuiLinkMode;
import '../link/open_link.dart';
import '../relative_time/relative_clock.dart';
import '../theme/theme.dart';
import '../time_picker/clock.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../tooltip/tooltip.dart';
import '../utils/count_pill.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/neutral_set.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'conversation_text.dart';

/// Color of the count, of the open conversation and of the focus of an
/// [OhmyuiConversationItem].
enum OhmyuiConversationItemVariant {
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

/// Size of an [OhmyuiConversationItem].
enum OhmyuiConversationItemSize {
  /// Avatar of 32 pixels.
  sm,

  /// Avatar of 40 pixels.
  md,

  /// Avatar of 52 pixels.
  lg,
}

/// Measures of a size.
typedef _Metrics = ({
  double gap,
  double paddingY,
  double paddingX,
  double name,
  double line,
  double small,
  OhmyuiAvatarSize avatar,
});

/// Conversation in a list of chats.
///
/// The time is the hour today, then "Yesterday", the day of the week and the
/// date. The [unread] messages make the name bold and have their count. With
/// [href] the row is a link, or else a button that calls [onPressed]. Screen
/// readers read it as one.
///
/// ```dart
/// OhmyuiConversationItem(
///   name: chat.name,
///   avatar: NetworkImage(chat.picture),
///   preview: chat.lastMessage.text,
///   time: chat.lastMessage.sentAt,
///   unread: chat.unread,
///   onPressed: () => openChat(chat),
/// )
/// ```
class OhmyuiConversationItem extends StatelessWidget {
  /// Creates a conversation.
  const OhmyuiConversationItem({
    super.key,
    required this.name,
    this.avatar,
    this.presence = OhmyuiAvatarDotStatus.none,
    this.preview = '',
    this.previewAuthor = '',
    this.outgoing = false,
    this.time,
    this.unread = 0,
    this.muted = false,
    this.typing = false,
    this.active = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.variant = OhmyuiConversationItemVariant.primary,
    this.size = OhmyuiConversationItemSize.md,
    this.onPressed,
  });

  /// Name of the person or of the group.
  final String name;

  /// Picture of the person or of the group. When null, the initials.
  final ImageProvider<Object>? avatar;

  /// Presence of the person, on the avatar.
  final OhmyuiAvatarDotStatus presence;

  /// Text of the last message. When empty, a text says that there are no
  /// messages.
  final String preview;

  /// Author of the last message, before it, for a group.
  final String previewAuthor;

  /// Whether the user wrote the last message: "You" is before it.
  final bool outgoing;

  /// When the last message was written.
  final DateTime? time;

  /// Number of the unread messages.
  final int unread;

  /// Whether the conversation is muted.
  final bool muted;

  /// Whether someone is writing, in place of the last message.
  final bool typing;

  /// Whether the conversation is the open one.
  final bool active;

  /// Path of the page, or address with an external [linkMode]. When empty, the
  /// row is not a link.
  final String href;

  /// How [href] opens.
  final OhmyuiLinkMode linkMode;

  /// Color of the count, of the open conversation and of the focus.
  final OhmyuiConversationItemVariant variant;

  /// Size of the avatar and of the texts.
  final OhmyuiConversationItemSize size;

  /// Called when the row is pressed, before [href] opens. Without it and
  /// without [href] the row is only shown.
  final VoidCallback? onPressed;

  void _press(BuildContext context) {
    onPressed?.call();
    if (href != '') openLink(context, href, linkMode);
  }

  @override
  Widget build(BuildContext context) {
    // The hour of the last message becomes "Yesterday" on its own.
    return ListenableBuilder(
      listenable: relativeClock,
      builder: (BuildContext context, Widget? child) => _item(context),
    );
  }

  Widget _item(BuildContext context) {
    final OhmyuiConversationItemMessages texts = OhmyuiI18n.of(context)
        .conversationItem;
    final String language = OhmyuiI18n.languageOf(context);
    final DateTime? time = this.time?.toLocal();
    final String clock = time == null ? '' : clockTextOf(context, time);
    final String date = time == null
        ? ''
        : conversationTime(
            time,
            relativeClock.now,
            clock: clock,
            texts: texts,
            language: language,
          );
    final DateLanguage dates = DateLanguage.of(language);
    final String fullDate = time == null
        ? ''
        : dates.dayAt(dates.label(time), clock);
    final String author = typing
        ? ''
        : outgoing
        ? texts.you
        : previewAuthor;
    final String line = typing
        ? texts.typing
        : preview != ''
        ? preview
        : texts.empty;
    final String label = <String>[
      name,
      _presenceText(OhmyuiI18n.of(context).avatar),
      date,
      if (author != '') '$author: $line' else line,
      if (muted) texts.muted,
      unreadText(unread, texts),
    ].where((String text) => text != '').join('\n');

    Widget row(BuildContext context, Set<WidgetState> states) => _row(
      context,
      states,
      author: author,
      line: line,
      date: date,
      fullDate: fullDate,
    );
    if (href == '' && onPressed == null) {
      return Semantics(
        container: true,
        label: label,
        selected: active ? true : null,
        child: ExcludeSemantics(child: row(context, const <WidgetState>{})),
      );
    }
    return Pressable(
      label: label,
      semantics: SemanticsProperties(
        button: href == '' ? true : null,
        link: href != '' ? true : null,
        linkUrl: href != '' ? Uri.parse(href) : null,
        selected: active ? true : null,
      ),
      // The row has its own space for the fingers.
      enlarged: false,
      onPressed: (Offset? position) => _press(context),
      builder: row,
    );
  }

  Widget _row(
    BuildContext context,
    Set<WidgetState> states, {
    required String author,
    required String line,
    required String date,
    required String fullDate,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet color = _colorOf(colors);
    final _Metrics metrics = _metricsOf(size);
    final bool hasUnread = unread > 0;
    final double tint = active ? (theme.isDark ? 0.22 : 0.12) : 0;
    final double hover =
        states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed)
        ? (theme.isDark ? 0.12 : 0.06)
        : 0;
    Color tinted(double amount) =>
        color.strong.withValues(alpha: color.strong.a * amount);
    // On the color of the open conversation the texts keep their contrast.
    final Color timeColor = active
        ? colors.textDefault
        : hasUnread && !muted
        ? color.strong
        : colors.textSubtle;
    final Color lineColor = active
        ? colors.textDefault
        : typing
        ? color.strong
        : hasUnread
        ? colors.textDefault
        : colors.textSubtle;

    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: Color.alphaBlend(tinted(hover), tinted(tint)),
      ),
      foregroundPainter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        ringColor: states.contains(WidgetState.focused) ? color.focus : null,
        // Inside the row: the ones around it are close.
        ringOffset: -3,
      ),
      child: FillWidth(
        child: ConstrainedBox(
          constraints: BoxConstraints(minHeight: touchTargetSize),
          child: Padding(
            padding: EdgeInsets.symmetric(
              vertical: metrics.paddingY,
              horizontal: metrics.paddingX,
            ),
            child: DefaultTextStyle(
              style: TextStyle(
                color: colors.textDefault,
                fontFamily: theme.bodyFontFamily,
                fontSize: metrics.line,
                fontWeight: OhmyuiTokens.fontWeightRegular,
                height: OhmyuiTokens.fontLineHeightSnug,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              child: Row(
                spacing: metrics.gap,
                children: <Widget>[
                  OhmyuiAvatar(
                    image: avatar,
                    name: name,
                    size: metrics.avatar,
                    dotStatus: presence,
                  ),
                  Expanded(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      spacing: OhmyuiTokens.spacing0_5,
                      children: <Widget>[
                        Row(
                          spacing: OhmyuiTokens.spacing2,
                          children: <Widget>[
                            Expanded(
                              child: Text(
                                name,
                                style: TextStyle(
                                  fontSize: metrics.name,
                                  fontWeight: hasUnread
                                      ? OhmyuiTokens.fontWeightBold
                                      : OhmyuiTokens.fontWeightSemibold,
                                ),
                              ),
                            ),
                            if (date != '')
                              OhmyuiTooltip(
                                text: fullDate,
                                // On a phone a long press is for the row.
                                disabled: isTouchPlatform,
                                child: Text(
                                  date,
                                  style: TextStyle(
                                    color: timeColor,
                                    fontSize: metrics.small,
                                    fontFeatures: const <FontFeature>[
                                      FontFeature.tabularFigures(),
                                    ],
                                  ),
                                ),
                              ),
                          ],
                        ),
                        Row(
                          spacing: OhmyuiTokens.spacing2,
                          children: <Widget>[
                            Expanded(
                              child: Text.rich(
                                TextSpan(
                                  children: <InlineSpan>[
                                    if (author != '')
                                      TextSpan(
                                        text: '$author: ',
                                        style: TextStyle(
                                          color: colors.textDefault,
                                          fontWeight:
                                              OhmyuiTokens.fontWeightMedium,
                                        ),
                                      ),
                                    TextSpan(
                                      text: line,
                                      style: TextStyle(
                                        color: lineColor,
                                        fontStyle: typing
                                            ? FontStyle.italic
                                            : null,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                            if (muted)
                              Icon(
                                OhmyuiIcons.bellOff,
                                size: OhmyuiTokens.iconSizeSm,
                                color: colors.textSubtle,
                              ),
                            if (hasUnread)
                              CountPill(
                                unread,
                                color: muted ? colors.textSubtle : color.strong,
                                textColor: muted
                                    ? colors.surfaceDefault
                                    : color.onStrong,
                              ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  String _presenceText(OhmyuiAvatarMessages texts) => switch (presence) {
    OhmyuiAvatarDotStatus.none => '',
    OhmyuiAvatarDotStatus.online => texts.online,
    OhmyuiAvatarDotStatus.offline => texts.offline,
    OhmyuiAvatarDotStatus.busy => texts.busy,
    OhmyuiAvatarDotStatus.away => texts.away,
  };

  _Metrics _metricsOf(OhmyuiConversationItemSize size) => switch (size) {
    OhmyuiConversationItemSize.sm => (
      gap: OhmyuiTokens.spacing2_5,
      paddingY: OhmyuiTokens.spacing1_5,
      paddingX: OhmyuiTokens.spacing2,
      name: OhmyuiTokens.fontSizeSm,
      line: OhmyuiTokens.fontSizeXs,
      small: OhmyuiTokens.fontSizeXs,
      avatar: OhmyuiAvatarSize.sm,
    ),
    OhmyuiConversationItemSize.md => (
      gap: OhmyuiTokens.spacing3,
      paddingY: OhmyuiTokens.spacing2,
      paddingX: OhmyuiTokens.spacing3,
      name: OhmyuiTokens.fontSizeMd,
      line: OhmyuiTokens.fontSizeSm,
      small: OhmyuiTokens.fontSizeXs,
      avatar: OhmyuiAvatarSize.md,
    ),
    OhmyuiConversationItemSize.lg => (
      gap: OhmyuiTokens.spacing3_5,
      paddingY: OhmyuiTokens.spacing3,
      paddingX: OhmyuiTokens.spacing4,
      name: OhmyuiTokens.fontSizeLg,
      line: OhmyuiTokens.fontSizeMd,
      small: OhmyuiTokens.fontSizeSm,
      avatar: OhmyuiAvatarSize.lg,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiConversationItemVariant.primary => colors.primary,
    OhmyuiConversationItemVariant.secondary => colors.secondary,
    OhmyuiConversationItemVariant.tertiary => colors.tertiary,
    OhmyuiConversationItemVariant.success => colors.success,
    OhmyuiConversationItemVariant.warning => colors.warning,
    OhmyuiConversationItemVariant.error => colors.error,
    OhmyuiConversationItemVariant.info => colors.info,
    OhmyuiConversationItemVariant.neutral => neutralSetOf(colors),
  };
}
