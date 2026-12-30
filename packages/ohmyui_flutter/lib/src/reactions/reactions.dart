// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reactions.dart
// @description OhmyuiReactions: the emoji reactions to a message or a post, as
// buttons with their count, with a button that opens a choice of emoji, in eight
// colors and three sizes.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../popover/popover.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../tooltip/tooltip.dart';
import '../utils/animated_surface.dart';
import '../utils/neutral_set.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'emoji_picker.dart';
import 'reaction_list.dart';

export 'reaction_list.dart' show OhmyuiReaction;

/// Color of the reactions of the user, and of the focus, in an
/// [OhmyuiReactions].
enum OhmyuiReactionsVariant {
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

/// Size of an [OhmyuiReactions].
enum OhmyuiReactionsSize {
  /// 24 pixels high.
  sm,

  /// 28 pixels high.
  md,

  /// 34 pixels high.
  lg,
}

/// Measures of a size.
typedef _Metrics = ({
  double height,
  double paddingX,
  double emoji,
  double text,
  double icon,
  double option,
  double optionEmoji,
});

/// Emoji reactions to a message or a post, each with the number of people.
///
/// The ones of the current user have the color of the [variant]. A tooltip says
/// who reacted. The last button opens a choice of [options].
///
/// The application keeps the reactions: [onToggled] tells the emoji that the
/// user adds or removes. Without it the reactions are only shown.
///
/// With the keyboard they are one stop of Tab, and the arrows, Home and End move
/// between them.
///
/// ```dart
/// OhmyuiReactions(
///   reactions: const <OhmyuiReaction>[
///     OhmyuiReaction(emoji: '👍', count: 3, reacted: true),
///     OhmyuiReaction(emoji: '🎉', count: 1, label: 'Anna'),
///   ],
///   onToggled: (String emoji, bool isReacted) => react(emoji, isReacted),
/// )
/// ```
class OhmyuiReactions extends StatefulWidget {
  /// Creates the reactions.
  const OhmyuiReactions({
    super.key,
    required this.reactions,
    this.options = defaultOptions,
    this.variant = OhmyuiReactionsVariant.primary,
    this.size = OhmyuiReactionsSize.md,
    this.semanticLabel = '',
    required this.onToggled,
  });

  /// Emoji offered without other [options].
  static const List<String> defaultOptions = <String>[
    '👍',
    '❤️',
    '😂',
    '😮',
    '😢',
    '🙏',
  ];

  /// The reactions, in order.
  final List<OhmyuiReaction> reactions;

  /// Emoji of the button that adds a reaction. When empty, there is no button.
  final List<String> options;

  /// Color of the reactions of the user and of the focus.
  final OhmyuiReactionsVariant variant;

  /// Size of the reactions.
  final OhmyuiReactionsSize size;

  /// Name that screen readers read. When empty, "Reactions" in the language of
  /// the application.
  final String semanticLabel;

  /// Called with an emoji, and with whether the user now reacts with it. When
  /// null, the reactions are only shown.
  final void Function(String emoji, bool isReacted)? onToggled;

  @override
  State<OhmyuiReactions> createState() => _OhmyuiReactionsState();
}

class _OhmyuiReactionsState extends State<OhmyuiReactions> {
  final MenuController _picker = MenuController();

  /// Focus of each button by its emoji, or by null for the one that adds a
  /// reaction.
  final Map<String?, FocusNode> _nodes = <String?, FocusNode>{};
  ActiveReaction _active = (index: 0, emoji: '');

  List<OhmyuiReaction> get _shown => shownReactions(widget.reactions);

  bool get _canAdd => widget.onToggled != null && widget.options.isNotEmpty;

  /// Buttons in order.
  List<String?> get _keys => <String?>[
    if (widget.onToggled != null)
      for (final OhmyuiReaction reaction in _shown) reaction.emoji,
    if (_canAdd) null,
  ];

  @override
  void initState() {
    super.initState();
    _updateNodes();
  }

  @override
  void didUpdateWidget(OhmyuiReactions oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateNodes();
  }

  @override
  void dispose() {
    for (final FocusNode node in _nodes.values) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateNodes() {
    final List<String?> keys = _keys;
    final int index = activeReactionIndex(_active, _shown, canAdd: _canAdd);
    _active = (index: index, emoji: _active.emoji);
    final Map<String?, FocusNode> old = Map<String?, FocusNode>.of(_nodes);
    _nodes.clear();
    for (final (int position, String? key) in keys.indexed) {
      // The menu around the button that adds a reaction takes the arrows: the
      // buttons listen to the keys before it.
      _nodes[key] = (old.remove(key) ?? FocusNode(onKeyEvent: _handleKey))
        ..skipTraversal = position != index;
    }
    final bool isFocusLost = old.values.any(
      (FocusNode node) => node.hasPrimaryFocus,
    );
    for (final FocusNode node in old.values) {
      node.dispose();
    }
    if (!isFocusLost || keys.isEmpty) return;
    // The reaction with the focus is gone: the one in its place takes it.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _nodes[keys[index]]?.requestFocus();
    });
  }

  /// Makes a button the one reached with Tab.
  void _activate(String? key) {
    setState(() {
      _active = (index: _keys.indexOf(key), emoji: key);
      _updateNodes();
    });
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final List<String?> keys = _keys;
    final int current = keys.indexWhere(
      (String? key) => _nodes[key]!.hasPrimaryFocus,
    );
    final int? next = current < 0
        ? null
        : reactionMove(
            event,
            current,
            keys.length,
            isLtr: Directionality.of(context) == TextDirection.ltr,
          );
    if (next == null) return KeyEventResult.ignored;
    _activate(keys[next]);
    _nodes[keys[next]]!.requestFocus();
    return KeyEventResult.handled;
  }

  void _toggle(OhmyuiReaction reaction) {
    _activate(reaction.emoji);
    widget.onToggled!(reaction.emoji, !reaction.reacted);
  }

  void _pick(String emoji) {
    final bool isReacted = !hasReacted(_shown, emoji);
    _picker.close();
    widget.onToggled!(emoji, isReacted);
  }

  @override
  Widget build(BuildContext context) {
    final List<OhmyuiReaction> shown = _shown;
    if (shown.isEmpty && !_canAdd) return const SizedBox.shrink();
    final OhmyuiReactionsMessages texts = OhmyuiI18n.of(context).reactions;
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final _Metrics metrics = _metricsOf(widget.size);
    final String language = OhmyuiI18n.languageOf(context);
    // The touch area of a button is a part of the space between two lines.
    final double inset = widget.onToggled == null
        ? 0
        : math.max(0, touchTargetSize - metrics.height);

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: Wrap(
        spacing: OhmyuiTokens.spacing1,
        runSpacing: math.max(0, OhmyuiTokens.spacing1 - inset),
        crossAxisAlignment: WrapCrossAlignment.center,
        children: <Widget>[
          for (final OhmyuiReaction reaction in shown)
            OhmyuiTooltip(
              key: ValueKey<String>(reaction.emoji),
              text: reaction.label,
              child: _reaction(theme, color, metrics, language, reaction),
            ),
          if (_canAdd)
            OhmyuiPopover(
              controller: _picker,
              side: OhmyuiPopoverSide.top,
              align: OhmyuiPopoverAlign.start,
              // On a phone the emoji have more space around them.
              size: isTouchPlatform
                  ? OhmyuiPopoverSize.lg
                  : OhmyuiPopoverSize.sm,
              closable: false,
              semanticLabel: texts.picker,
              onOpened: () => _activate(null),
              trigger: (BuildContext context, VoidCallback toggle) =>
                  _addButton(theme, color, metrics, texts.add, toggle),
              child: EmojiPicker(
                options: widget.options,
                reactions: shown,
                color: color,
                size: metrics.option,
                fontSize: metrics.optionEmoji,
                onPicked: _pick,
              ),
            ),
        ],
      ),
    );
  }

  /// Emoji with its count: a button, or a text when nobody can change it.
  Widget _reaction(
    OhmyuiThemeData theme,
    OhmyuiColorSet color,
    _Metrics metrics,
    String language,
    OhmyuiReaction reaction,
  ) {
    final String count = reactionCount(reaction.count, language);
    final String label = '${reaction.emoji} $count';
    Widget pill(Set<WidgetState> states) => _pill(
      theme,
      color,
      metrics,
      states,
      isReacted: reaction.reacted,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: OhmyuiTokens.spacing1,
        children: <Widget>[
          Text(reaction.emoji, style: emojiStyleOf(theme, metrics.emoji)),
          Text(
            count,
            style: TextStyle(
              color: reaction.reacted ? color.strong : theme.colors.textDefault,
              fontFamily: theme.bodyFontFamily,
              fontSize: metrics.text,
              fontWeight: OhmyuiTokens.fontWeightSemibold,
              fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
              height: OhmyuiTokens.fontLineHeightNone,
              leadingDistribution: TextLeadingDistribution.even,
              decoration: TextDecoration.none,
            ),
          ),
        ],
      ),
    );
    if (widget.onToggled == null) {
      return Semantics(
        container: true,
        label: label,
        selected: reaction.reacted,
        child: ExcludeSemantics(child: pill(const <WidgetState>{})),
      );
    }
    return Pressable(
      label: label,
      semantics: SemanticsProperties(button: true, selected: reaction.reacted),
      focusNode: _nodes[reaction.emoji],
      onPressed: (Offset? position) => _toggle(reaction),
      builder: (BuildContext context, Set<WidgetState> states) => pill(states),
    );
  }

  Widget _addButton(
    OhmyuiThemeData theme,
    OhmyuiColorSet color,
    _Metrics metrics,
    String label,
    VoidCallback toggle,
  ) => Pressable(
    label: label,
    focusNode: _nodes[null],
    onPressed: (Offset? position) => toggle(),
    builder: (BuildContext context, Set<WidgetState> states) => _pill(
      theme,
      color,
      metrics,
      states,
      paddingX: (metrics.height - metrics.icon) / 2,
      child: Icon(
        OhmyuiIcons.faceSlightlySmilingPlus,
        size: metrics.icon,
        color: theme.colors.textSubtle,
      ),
    ),
  );

  /// Round box of a button.
  Widget _pill(
    OhmyuiThemeData theme,
    OhmyuiColorSet color,
    _Metrics metrics,
    Set<WidgetState> states, {
    bool isReacted = false,
    double? paddingX,
    required Widget child,
  }) {
    final Color strong = color.strong;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    Color tinted(Color background, double amount) => Color.alphaBlend(
      strong.withValues(alpha: strong.a * amount),
      background,
    );
    Color background = theme.colors.surfaceDefault;
    if (isReacted) background = tinted(background, reactionTintOf(theme));
    if (isActive) background = tinted(background, reactionHoverOf(theme));
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusFull,
      color: background,
      borderColor: isReacted ? strong : theme.colors.borderDefault,
      borderWidth: OhmyuiTokens.borderWidthXs,
      ringColor: states.contains(WidgetState.focused)
          ? color.focus
          : color.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minWidth: metrics.height,
          minHeight: metrics.height,
        ),
        child: Padding(
          padding: EdgeInsets.symmetric(
            horizontal: paddingX ?? metrics.paddingX,
          ),
          child: child,
        ),
      ),
    );
  }

  _Metrics _metricsOf(OhmyuiReactionsSize size) => switch (size) {
    OhmyuiReactionsSize.sm => (
      height: OhmyuiTokens.spacing6,
      paddingX: OhmyuiTokens.spacing2 + OhmyuiTokens.borderWidthXs,
      emoji: OhmyuiTokens.fontSizeSm,
      text: OhmyuiTokens.fontSizeXs,
      icon: OhmyuiTokens.iconSizeSm,
      option: OhmyuiTokens.controlHeightXs,
      optionEmoji: OhmyuiTokens.fontSizeMd,
    ),
    OhmyuiReactionsSize.md => (
      height: OhmyuiTokens.controlHeightXs,
      paddingX: OhmyuiTokens.spacing2_5 + OhmyuiTokens.borderWidthXs,
      emoji: OhmyuiTokens.fontSizeMd,
      text: OhmyuiTokens.fontSizeSm,
      icon: OhmyuiTokens.iconSizeMd,
      option: OhmyuiTokens.spacing8,
      optionEmoji: OhmyuiTokens.fontSizeLg,
    ),
    OhmyuiReactionsSize.lg => (
      height: OhmyuiTokens.controlHeightSm,
      paddingX: OhmyuiTokens.spacing3 + OhmyuiTokens.borderWidthXs,
      emoji: OhmyuiTokens.fontSizeLg,
      text: OhmyuiTokens.fontSizeMd,
      icon: OhmyuiTokens.iconSizeLg,
      option: OhmyuiTokens.controlHeightSm,
      optionEmoji: OhmyuiTokens.fontSizeXl,
    ),
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiReactionsVariant.primary => colors.primary,
    OhmyuiReactionsVariant.secondary => colors.secondary,
    OhmyuiReactionsVariant.tertiary => colors.tertiary,
    OhmyuiReactionsVariant.success => colors.success,
    OhmyuiReactionsVariant.warning => colors.warning,
    OhmyuiReactionsVariant.error => colors.error,
    OhmyuiReactionsVariant.info => colors.info,
    OhmyuiReactionsVariant.neutral => neutralSetOf(colors),
  };
}
