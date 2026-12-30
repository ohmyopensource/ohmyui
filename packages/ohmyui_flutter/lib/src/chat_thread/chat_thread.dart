// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_thread.dart
// @description OhmyuiChatThread: the messages of a conversation, which stay at
// the end as others arrive, keep their place when older ones are loaded above,
// and are separated by day and before the new ones, with a button that goes back
// to the end, in eight colors and three sizes.

import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../chat_message/chat_message.dart';
import '../empty_state/empty_state.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../reactions/reactions.dart';
import '../relative_time/relative_clock.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import '../utils/keyboard_scroll.dart';
import '../utils/neutral_set.dart';
import '../virtual_list/virtual_extents.dart';
import '../virtual_list/virtual_rows.dart';
import '../virtual_list/virtual_view.dart';
import 'chat_rows.dart';
import 'thread_message.dart';
import 'thread_parts.dart';

export 'thread_message.dart';

/// Scrolls an [OhmyuiChatThread].
///
/// It does nothing while no thread has it.
class OhmyuiChatThreadController {
  /// Creates a controller, to give to one thread.
  OhmyuiChatThreadController();

  _OhmyuiChatThreadState? _thread;

  /// Scrolls to the last message.
  void scrollToEnd({bool animated = false}) =>
      _thread?._scrollToEnd(animated: animated);

  /// Scrolls to the message with an [id], in the middle of the thread, and
  /// highlights it for a moment. It gives whether the message is in the thread.
  bool scrollToMessage(Object id, {bool animated = true}) =>
      _thread?._scrollToMessage(id, animated: animated) ?? false;
}

/// Messages of a conversation, from the oldest to the newest.
///
/// The messages of an author that follow each other are in a group, with a
/// separator for each day and one before [unreadFrom], where the thread opens.
/// At the end it stays there as messages arrive, and it goes there when the user
/// sends one. Higher up it keeps its place, also when older messages are added
/// above, and a button goes back to the end with the number of the new ones.
///
/// Only the messages in view are drawn, so a conversation can have thousands of
/// them. The thread does not send or load anything: its functions tell the
/// application what the user does.
///
/// ```dart
/// OhmyuiChatThread(
///   height: double.infinity,
///   messages: messages,
///   loading: isLoadingOlder,
///   onStartReached: loadOlder,
///   typing: OhmyuiTypingIndicator(active: typing.isNotEmpty, names: typing),
/// )
/// ```
class OhmyuiChatThread extends StatefulWidget {
  /// Creates a thread.
  const OhmyuiChatThread({
    super.key,
    required this.messages,
    this.unreadFrom,
    this.groupWithin = const Duration(minutes: 5),
    this.loading = false,
    this.height = 384,
    this.showAvatars = true,
    this.variant = OhmyuiChatMessageVariant.primary,
    this.size = OhmyuiChatMessageSize.md,
    this.empty,
    this.typing,
    this.semanticLabel = '',
    this.controller,
    this.messageBuilder,
    this.actionsBuilder,
    this.onStartReached,
    this.onAtEndChanged,
    this.onReactionToggled,
    this.onReplyPressed,
    this.onAttachmentPressed,
    this.onRetried,
  });

  /// Messages from the oldest to the newest.
  final List<OhmyuiChatThreadMessage> messages;

  /// Key of the first message that the user has not read: a separator is before
  /// it. When null, there is no separator.
  final Object? unreadFrom;

  /// Longest pause between two messages of a group.
  final Duration groupWithin;

  /// Whether older messages are loading, with a spinner before the first one.
  /// [onStartReached] is not called in the meantime.
  final bool loading;

  /// Height of the thread in pixels. With [double.infinity] the thread fills its
  /// container, such as an [Expanded].
  final double height;

  /// Whether the messages of the others have the space of the avatar.
  final bool showAvatars;

  /// Color of the messages of the user, of the new ones and of the focus.
  final OhmyuiChatMessageVariant variant;

  /// Size of the messages.
  final OhmyuiChatMessageSize size;

  /// Widget in place of the messages when there are none, such as an
  /// [OhmyuiEmptyState]. When null, a message in the language of the
  /// application.
  final Widget? empty;

  /// Who is writing, under the messages, such as an `OhmyuiTypingIndicator`.
  final Widget? typing;

  /// Name of the thread that screen readers read. When empty, "Messages" in the
  /// language of the application.
  final String semanticLabel;

  /// Scrolls the thread.
  final OhmyuiChatThreadController? controller;

  /// Builds a message in place of an [OhmyuiChatMessage], with its place in the
  /// group of its author.
  final Widget Function(
    BuildContext context,
    OhmyuiChatThreadMessage message,
    OhmyuiChatGroupPosition position,
  )?
  messageBuilder;

  /// Builds the buttons beside the bubble of a message.
  final List<Widget> Function(
    BuildContext context,
    OhmyuiChatThreadMessage message,
  )?
  actionsBuilder;

  /// Called near the first message, to load older ones.
  final VoidCallback? onStartReached;

  /// Called when the thread reaches the end or leaves it, for example to mark
  /// the messages as read.
  final ValueChanged<bool>? onAtEndChanged;

  /// Called with a message, an emoji and whether the user now reacts with it.
  /// When null, the reactions are only shown.
  final void Function(
    OhmyuiChatThreadMessage message,
    String emoji,
    bool isReacted,
  )?
  onReactionToggled;

  /// Called when the quote of a message is pressed, with whether the thread has
  /// the quoted message and goes to it: when it does not, the application can
  /// load it. Without it, the quote is a button only when the thread has the
  /// message.
  final void Function(OhmyuiChatThreadMessage message, bool isFound)?
  onReplyPressed;

  /// Called with a message, an attachment and its position when it is pressed,
  /// in place of opening its address.
  final void Function(
    OhmyuiChatThreadMessage message,
    OhmyuiChatAttachment attachment,
    int index,
  )?
  onAttachmentPressed;

  /// Called with a message that failed, to send it again. Without it there is no
  /// button.
  final ValueChanged<OhmyuiChatThreadMessage>? onRetried;

  @override
  State<OhmyuiChatThread> createState() => _OhmyuiChatThreadState();
}

class _OhmyuiChatThreadState extends State<OhmyuiChatThread> {
  /// Distance from the end within which the thread is at the end.
  static const double _endMargin = 48;

  /// Distance from the start that asks for older messages.
  static const double _startMargin = 200;

  /// Time during which a message is highlighted.
  static const Duration _highlightTime = Duration(seconds: 2);

  /// Height of a message before the first ones are measured.
  static const double _itemSize = 64;

  static const double _paddingX = OhmyuiTokens.spacing4;
  static const double _paddingY = OhmyuiTokens.spacing3;

  final VirtualScroller _scroller = VirtualScroller();
  final FocusNode _logNode = FocusNode();
  late List<ChatRow> _rows;
  VirtualKeys _keys = VirtualKeys(const <Object>[]);

  /// Keys of the messages, also when the application changes the same list.
  List<Object> _ids = const <Object>[];

  /// Where the thread opens.
  VirtualPlace _opening = const VirtualPlace.end();

  bool _isAtEnd = true;

  /// Messages that arrived since the user left the end.
  int _unseen = 0;

  /// Whether the next arrival near the start asks for older messages.
  bool _asksForOlder = true;
  bool _isFollowScheduled = false;

  /// Whether the button that goes to the end has the focus.
  bool _isEndFocused = false;

  /// Key of the highlighted message.
  Object? _highlighted;
  Timer? _highlightTimer;

  /// Last change that screen readers read.
  String _announcement = '';

  @override
  void initState() {
    super.initState();
    widget.controller?._thread = this;
    _updateRows();
    _open();
  }

  @override
  void didUpdateWidget(OhmyuiChatThread oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.controller != oldWidget.controller) {
      _leave(oldWidget.controller);
      widget.controller?._thread = this;
    }
    final List<Object> before = _ids;
    _updateRows();
    if (widget.loading != oldWidget.loading) {
      _announcement = widget.loading
          ? OhmyuiI18n.of(context).chatThread.loading
          : '';
    }
    if (!listEquals(before, _ids)) _receive(before);
  }

  @override
  void dispose() {
    _leave(widget.controller);
    _highlightTimer?.cancel();
    _logNode.dispose();
    super.dispose();
  }

  /// Not when another thread has already taken the [controller].
  void _leave(OhmyuiChatThreadController? controller) {
    if (controller?._thread == this) controller?._thread = null;
  }

  void _updateRows() {
    _ids = <Object>[
      for (final OhmyuiChatThreadMessage message in widget.messages) message.id,
    ];
    _rows = chatRows(
      widget.messages,
      unreadFrom: widget.unreadFrom,
      groupWithin: widget.groupWithin,
    );
    final List<Object> keys = <Object>[
      for (final ChatRow row in _rows) row.key,
    ];
    if (listEquals(keys, _keys.list)) return;
    _keys = VirtualKeys(
      keys,
      // The separator of a day goes above the older messages of the same day.
      isAnchor: (Object key) => key is MessageKey,
    );
  }

  // Messages that come and go.

  /// Goes to the new messages, or to the end.
  void _open() {
    final int unread = _rows.indexWhere((ChatRow row) => row is UnreadRow);
    _asksForOlder = true;
    _unseen = unread < 0
        ? 0
        : widget.messages
              .skip(_ids.indexOf(widget.unreadFrom!))
              .where(isIncoming)
              .length;
    _opening = unread < 0
        ? const VirtualPlace.end()
        : VirtualPlace(unread, OhmyuiVirtualListAlign.start);
    // Without messages there is nothing to scroll.
    if (_ids.isEmpty) _isAtEnd = true;
    _scroller.place(_opening);
  }

  /// Decides where to go after a change of the messages, whose keys were the
  /// ones [before].
  void _receive(List<Object> before) {
    final Set<Object> now = _ids.toSet();
    // The first messages, or the ones of another conversation.
    if (!before.any(now.contains)) {
      _open();
      return;
    }
    if (_ids.first != before.first) _asksForOlder = true;
    final int last = _ids.indexOf(before.last);
    if (last < 0 || last == _ids.length - 1) return;
    final List<OhmyuiChatThreadMessage> added = widget.messages.sublist(
      last + 1,
    );
    final List<OhmyuiChatThreadMessage> incoming = <OhmyuiChatThreadMessage>[
      ...added.where(isIncoming),
    ];
    if (_isAtEnd || incoming.length < added.length) {
      _unseen = 0;
      _scroller.place(const VirtualPlace.end());
    } else {
      _unseen += incoming.length;
    }
    final String text = arrivalText(incoming);
    if (text == '') return;
    // The same text again is read only when it changes: end it with a no-break
    // space.
    _announcement = text == _announcement ? '$text\u00A0' : text;
  }

  // Scroll.

  void _scrollToEnd({required bool animated}) =>
      _scroller.scrollTo(const VirtualPlace.end(), animated: animated);

  bool _scrollToMessage(Object id, {required bool animated}) {
    final int? index = _keys.indexes[(message: id)];
    if (index == null) return false;
    _scroller.scrollTo(
      VirtualPlace(index, OhmyuiVirtualListAlign.center),
      animated: animated,
    );
    _highlightTimer?.cancel();
    _highlightTimer = Timer(
      _highlightTime,
      () => setState(() => _highlighted = null),
    );
    setState(() => _highlighted = id);
    return true;
  }

  void _handleEndPressed() {
    // The button goes away: the keyboard goes on with the messages.
    if (_isEndFocused) _logNode.requestFocus();
    _scrollToEnd(animated: true);
  }

  /// Reads the new place after the frame, when the application can change its
  /// state.
  void _handleLayout(OhmyuiVirtualListRange range) {
    if (_isFollowScheduled) return;
    _isFollowScheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _isFollowScheduled = false;
      if (mounted) _follow();
    });
  }

  void _follow() {
    final ScrollPosition? position = _scroller.position;
    if (position == null ||
        !position.hasContentDimensions ||
        position.viewportDimension == 0) {
      return;
    }
    final bool isAtEnd = position.extentAfter <= _endMargin;
    final bool hasChanged = isAtEnd != _isAtEnd;
    if (hasChanged || (isAtEnd && _unseen > 0)) {
      setState(() {
        _isAtEnd = isAtEnd;
        if (isAtEnd) _unseen = 0;
      });
    }
    if (hasChanged) widget.onAtEndChanged?.call(isAtEnd);
    if (position.pixels > _startMargin) {
      _asksForOlder = true;
    } else if (_asksForOlder && !widget.loading) {
      _asksForOlder = false;
      widget.onStartReached?.call();
    }
  }

  // Look.

  @override
  Widget build(BuildContext context) {
    final OhmyuiChatThreadMessages texts = OhmyuiI18n.of(context).chatThread;
    final OhmyuiColorSet color = _colorOf(OhmyuiTheme.of(context).colors);
    final double inset = ThreadEndButton.inset;
    return FillWidth(
      child: SizedBox(
        height: widget.height,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            Expanded(
              child: Stack(
                fit: StackFit.expand,
                children: <Widget>[
                  Semantics(
                    container: true,
                    explicitChildNodes: true,
                    label: widget.semanticLabel != ''
                        ? widget.semanticLabel
                        : texts.label,
                    child: _ids.isEmpty ? _empty(texts) : _log(texts, color),
                  ),
                  if (!_isAtEnd)
                    PositionedDirectional(
                      bottom: _paddingY - inset,
                      end: _paddingX - inset,
                      child: Focus(
                        canRequestFocus: false,
                        skipTraversal: true,
                        includeSemantics: false,
                        onFocusChange: (bool hasFocus) =>
                            _isEndFocused = hasFocus,
                        child: ThreadEndButton(
                          label: endText(_unseen, texts),
                          unseen: _unseen,
                          color: color,
                          onPressed: _handleEndPressed,
                        ),
                      ),
                    ),
                  if (_announcement != '')
                    PositionedDirectional(
                      start: 0,
                      bottom: 0,
                      child: Semantics(
                        container: true,
                        liveRegion: true,
                        label: _announcement,
                        // Screen readers leave out what has no size.
                        child: const SizedBox.square(dimension: 1),
                      ),
                    ),
                ],
              ),
            ),
            if (widget.typing case final Widget typing)
              Padding(
                padding: const EdgeInsets.fromLTRB(
                  _paddingX,
                  0,
                  _paddingX,
                  OhmyuiTokens.spacing1,
                ),
                child: Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: typing,
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _empty(OhmyuiChatThreadMessages texts) {
    if (widget.loading) {
      return Align(
        alignment: Alignment.topCenter,
        child: Padding(
          padding: const EdgeInsets.only(top: _paddingY),
          child: _loading(texts),
        ),
      );
    }
    return Center(
      child: SingleChildScrollView(
        child:
            widget.empty ??
            OhmyuiEmptyState(
              icon: const Icon(OhmyuiIcons.messagesSquare),
              title: texts.emptyTitle,
              description: texts.emptyDescription,
              size: OhmyuiEmptyStateSize.sm,
              variant: OhmyuiEmptyStateVariant.values.byName(
                widget.variant.name,
              ),
            ),
      ),
    );
  }

  Widget _loading(OhmyuiChatThreadMessages texts) => ThreadLoading(
    texts.loading,
    variant: OhmyuiSpinnerVariant.values.byName(widget.variant.name),
  );

  Widget _log(OhmyuiChatThreadMessages texts, OhmyuiColorSet color) {
    return KeyboardScroll(
      radius: OhmyuiTokens.radiusMd,
      ringColor: color.focus,
      focusNode: _logNode,
      onEdge: ({required bool isEnd}) => _scroller.scrollTo(
        isEnd
            ? const VirtualPlace.end()
            : const VirtualPlace(0, OhmyuiVirtualListAlign.start),
        animated: true,
      ),
      builder:
          (
            BuildContext context,
            ScrollController horizontal,
            ScrollController vertical,
          ) => VirtualView(
            scroller: _scroller,
            controller: vertical,
            keys: _keys,
            itemSize: _itemSize,
            sticksToEnd: true,
            endSlack: _endMargin,
            initialPlace: _opening,
            onLaidOut: _handleLayout,
            builder: (BuildContext context, int index) => Padding(
              padding: const EdgeInsets.symmetric(horizontal: _paddingX),
              child: _row(context, _rows[index], texts, color),
            ),
          ),
    );
  }

  Widget _row(
    BuildContext context,
    ChatRow row,
    OhmyuiChatThreadMessages texts,
    OhmyuiColorSet color,
  ) => switch (row) {
    StartRow() => Padding(
      padding: const EdgeInsets.only(top: _paddingY),
      child: widget.loading ? _loading(texts) : null,
    ),
    EndRow() => const SizedBox(height: _paddingY),
    // "Today" becomes "Yesterday" on its own.
    DayRow(:final DateTime day) => ListenableBuilder(
      listenable: relativeClock,
      builder: (BuildContext context, Widget? child) => ThreadSeparator(
        dayText(day, relativeClock.now, texts, OhmyuiI18n.languageOf(context)),
      ),
    ),
    UnreadRow() => ThreadSeparator(texts.unread, accent: color.strong),
    MessageRow(
      :final OhmyuiChatThreadMessage message,
      :final OhmyuiChatGroupPosition position,
    ) =>
      widget.messageBuilder?.call(context, message, position) ??
          _message(context, message, position),
  };

  Widget _message(
    BuildContext context,
    OhmyuiChatThreadMessage message,
    OhmyuiChatGroupPosition position,
  ) {
    final Object? quoted = message.reply?.id;
    final bool isFound =
        quoted != null && _keys.indexes.containsKey((message: quoted));
    return OhmyuiChatMessage(
      text: message.text,
      direction: message.direction,
      author: message.author,
      avatar: message.avatar,
      showAvatar: widget.showAvatars,
      time: message.time,
      status: message.status,
      edited: message.edited,
      deleted: message.deleted,
      reply: message.reply,
      attachments: message.attachments,
      groupPosition: position,
      highlighted: message.id == _highlighted,
      variant: widget.variant,
      size: widget.size,
      actions:
          widget.actionsBuilder?.call(context, message) ?? const <Widget>[],
      reactions: message.reactions.isEmpty
          ? null
          : OhmyuiReactions(
              reactions: message.reactions,
              size: OhmyuiReactionsSize.sm,
              variant: OhmyuiReactionsVariant.values.byName(
                widget.variant.name,
              ),
              onToggled: widget.onReactionToggled == null
                  ? null
                  : (String emoji, bool isReacted) =>
                        widget.onReactionToggled!(message, emoji, isReacted),
            ),
      onRetried: widget.onRetried == null
          ? null
          : () => widget.onRetried!(message),
      onReplyPressed: !isFound && widget.onReplyPressed == null
          ? null
          : () {
              if (isFound) _scrollToMessage(quoted, animated: true);
              widget.onReplyPressed?.call(message, isFound);
            },
      onAttachmentPressed: widget.onAttachmentPressed == null
          ? null
          : (OhmyuiChatAttachment attachment, int index) =>
                widget.onAttachmentPressed!(message, attachment, index),
    );
  }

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
