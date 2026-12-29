// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list.dart
// @description OhmyuiList: rows with an avatar or an icon, a title, a text and
// a badge, as links, buttons or items to choose one or more of, with the
// current row, rows that load and an empty state, in eight colors and three
// sizes.

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../badge/badge.dart';
import '../empty_state/empty_state.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../link/open_link.dart';
import '../listbox/listbox.dart';
import '../listbox/listbox_panel.dart' show ListboxNodes;
import '../listbox/typed_letters.dart';
import '../skeleton/skeleton_presets.dart';
import '../skeleton/skeleton_status.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/neutral_set.dart';
import '../utils/pressable.dart';
import '../utils/selection.dart';
import 'list_item.dart';
import 'list_row.dart';

/// Color of the chosen and of the current rows, of the icons and of the focus
/// of an [OhmyuiList].
enum OhmyuiListVariant {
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

/// Size of the rows, of the texts and of the avatars of an [OhmyuiList].
enum OhmyuiListSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Look of the rows of an [OhmyuiList].
enum OhmyuiListAppearance {
  /// Nothing between the rows.
  plain,

  /// A line between the rows.
  divided,

  /// Each row on a card.
  cards,
}

/// Rows of messages, of people, of settings or of anything else.
///
/// A row with an [OhmyuiListItem.href] is a link, and one with
/// [OhmyuiListItem.onPressed] a button. With [onSelectionChanged] the user
/// chooses one row or, with [multiple], more: the arrows, Home, End and the
/// first letters of a title move between the rows, and Ctrl+A chooses them all.
///
/// ```dart
/// OhmyuiList(
///   items: <OhmyuiListItem>[
///     for (final Exam exam in exams)
///       OhmyuiListItem(
///         id: exam.code,
///         title: exam.name,
///         description: exam.teacher,
///         meta: exam.day,
///       ),
///   ],
///   multiple: true,
///   selection: chosen,
///   onSelectionChanged: (Set<Object> codes) =>
///       setState(() => chosen = codes),
/// )
/// ```
class OhmyuiList extends StatefulWidget {
  /// Creates a list.
  const OhmyuiList({
    super.key,
    required this.items,
    this.selection = const <Object>{},
    this.multiple = false,
    this.current,
    this.loading = false,
    this.loadingItems = 3,
    this.empty,
    this.appearance = OhmyuiListAppearance.divided,
    this.framed = false,
    this.variant = OhmyuiListVariant.primary,
    this.size = OhmyuiListSize.md,
    this.semanticLabel = '',
    this.onSelectionChanged,
  }) : assert(loadingItems > 0, 'A list that loads has at least one row.');

  /// Rows, in order.
  final List<OhmyuiListItem> items;

  /// Keys of the chosen rows.
  final Set<Object> selection;

  /// Whether the user can choose more than one row.
  final bool multiple;

  /// Key of the row of the current page, or of the open item.
  final Object? current;

  /// Whether the rows are loading.
  final bool loading;

  /// Rows that shimmer while the list is [loading].
  final int loadingItems;

  /// Widget in place of the rows when there are none, such as an
  /// [OhmyuiEmptyState]. When null, a message in the language of the
  /// application.
  final Widget? empty;

  /// Look of the rows.
  final OhmyuiListAppearance appearance;

  /// Whether the list is in a frame like a card.
  final bool framed;

  /// Color of the chosen and of the current rows, of the icons and of the
  /// focus.
  final OhmyuiListVariant variant;

  /// Size of the rows, of the texts and of the avatars.
  final OhmyuiListSize size;

  /// Name of the list that screen readers read. When empty, a list to choose
  /// from has the one of the language.
  final String semanticLabel;

  /// Called with the keys of the chosen rows when the user changes them. When
  /// null, the rows are not to choose. Otherwise they are not links and
  /// buttons.
  final ValueChanged<Set<Object>>? onSelectionChanged;

  @override
  State<OhmyuiList> createState() => _OhmyuiListState();
}

/// Row as the moves of the keyboard see it.
class _KeyboardItem implements ListboxItem {
  const _KeyboardItem(this.item);

  final OhmyuiListItem item;

  @override
  String get label => item.title;

  @override
  String get description => item.description;

  @override
  String get group => '';

  @override
  bool get disabled => item.disabled;
}

class _OhmyuiListState extends State<OhmyuiList> {
  final ListboxNodes _nodes = ListboxNodes();
  final TypedLetters _typed = TypedLetters();

  /// Row that has the focus, or that had it last, or -1.
  int _activeIndex = -1;
  bool _hasFocus = false;

  @override
  void dispose() {
    _nodes.dispose();
    super.dispose();
  }

  bool get _isSelectable => widget.onSelectionChanged != null;

  bool get _isCards => widget.appearance == OhmyuiListAppearance.cards;

  List<_KeyboardItem> get _keyboardItems => <_KeyboardItem>[
    for (final OhmyuiListItem item in widget.items) _KeyboardItem(item),
  ];

  Object _keyOf(int index) => widget.items[index].id ?? index;

  bool _isChosen(int index) =>
      _isSelectable && widget.selection.contains(_keyOf(index));

  /// Row that the Tab key reaches: the one with the focus, or the first chosen
  /// one, or the last one that had the focus, or the first one.
  int get _tabStop {
    final List<OhmyuiListItem> items = widget.items;
    bool isEnabled(int index) =>
        index >= 0 && index < items.length && !items[index].disabled;
    if (_hasFocus && isEnabled(_activeIndex)) return _activeIndex;
    for (int index = 0; index < items.length; index++) {
      if (isEnabled(index) && _isChosen(index)) return index;
    }
    return isEnabled(_activeIndex)
        ? _activeIndex
        : firstEnabled(_keyboardItems);
  }

  void _handleFocusChange(bool hasFocus) {
    setState(() {
      _hasFocus = hasFocus;
      if (hasFocus) _activeIndex = _focusedIndex;
    });
  }

  /// Row that has the focus, or -1.
  int get _focusedIndex {
    for (int index = 0; index < widget.items.length; index++) {
      if (_nodes[index].hasFocus) return index;
    }
    return -1;
  }

  void _choose(int index) {
    final Object key = _keyOf(index);
    final Set<Object> selection = widget.selection;
    if (widget.multiple) {
      widget.onSelectionChanged!(toggleKey(selection, key));
    } else if (selection.length != 1 || !selection.contains(key)) {
      widget.onSelectionChanged!(<Object>{key});
    }
  }

  void _chooseAll() {
    widget.onSelectionChanged!(
      toggleAllKeys(widget.selection, <Object>{
        for (final (int index, OhmyuiListItem item) in widget.items.indexed)
          if (!item.disabled) _keyOf(index),
      }),
    );
  }

  void _moveTo(int index) {
    if (index < 0) return;
    setState(() => _activeIndex = index);
    _nodes[index].requestFocus();
    _nodes.reveal(index);
  }

  /// Keys of a list to choose from. Enter and Space are the ones of every
  /// button.
  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final int index = _focusedIndex;
    // A control inside of a row has its own keys.
    if (event is KeyUpEvent || index < 0 || !_nodes[index].hasPrimaryFocus) {
      return KeyEventResult.ignored;
    }
    final List<_KeyboardItem> items = _keyboardItems;
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowDown:
        _moveTo(stepEnabled(items, index, 1));
      case LogicalKeyboardKey.arrowUp:
        _moveTo(stepEnabled(items, index, -1));
      case LogicalKeyboardKey.home:
        _moveTo(firstEnabled(items));
      case LogicalKeyboardKey.end:
        _moveTo(lastEnabled(items));
      case LogicalKeyboardKey.keyA
          when widget.multiple &&
              (keyboard.isControlPressed || keyboard.isMetaPressed):
        _chooseAll();
      default:
        final String? letters = _typed.add(event);
        if (letters == null) return KeyEventResult.ignored;
        _moveTo(typedIndex(items, index, letters));
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final ListMetrics metrics = _metrics;
    const double border = ListRow.borderWidth;
    final Widget body = _body(context, theme, metrics);
    return DefaultTextStyle.merge(
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: metrics.fontSize,
        height: OhmyuiTokens.fontLineHeightNormal,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: !widget.framed
            ? body
            : CustomPaint(
                painter: SurfacePainter(
                  radius: OhmyuiTokens.radiusMd,
                  color: theme.isDark ? neutral.shade100 : neutral.shade0,
                  borderColor: theme.colors.borderDefault,
                  borderWidth: border,
                  shadows: OhmyuiTokens.shadowSm,
                ),
                child: Padding(
                  padding: const EdgeInsets.all(border),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(
                      OhmyuiTokens.radiusMd - border,
                    ),
                    child: Padding(
                      padding: EdgeInsets.all(_isCards ? metrics.cardGap : 0),
                      child: body,
                    ),
                  ),
                ),
              ),
      ),
    );
  }

  Widget _body(
    BuildContext context,
    OhmyuiThemeData theme,
    ListMetrics metrics,
  ) {
    final OhmyuiListMessages texts = OhmyuiI18n.of(context).list;
    final ListColors colors = _colorsOf(theme.colors);
    if (widget.loading) {
      // Screen readers read once that the rows are loading.
      return SkeletonStatus(
        label: texts.loading,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          spacing: _isCards ? metrics.cardGap : 0,
          children: <Widget>[
            for (int index = 0; index < widget.loadingItems; index++)
              ListRow(
                metrics: metrics,
                colors: colors,
                isCard: _isCards,
                child: OhmyuiSkeletonListItem(
                  avatarSize: OhmyuiSkeletonAvatarSize.values.byName(
                    widget.size.name,
                  ),
                ),
              ),
          ],
        ),
      );
    }
    if (widget.items.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
        child:
            widget.empty ??
            OhmyuiEmptyState(
              title: texts.emptyTitle,
              description: texts.emptyDescription,
              size: OhmyuiEmptyStateSize.sm,
              variant: OhmyuiEmptyStateVariant.values.byName(
                widget.variant.name,
              ),
            ),
      );
    }
    final int tabStop = _tabStop;
    final Widget rows = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: _isCards ? metrics.cardGap : 0,
      children: <Widget>[
        for (final (int index, OhmyuiListItem item)
            in widget.items.indexed) ...<Widget>[
          if (index > 0 && widget.appearance == OhmyuiListAppearance.divided)
            ColoredBox(
              color: theme.colors.borderDefault,
              child: const SizedBox(height: OhmyuiTokens.borderWidthXs),
            ),
          _row(
            context,
            index,
            item,
            metrics,
            colors,
            isTabStop: index == tabStop,
          ),
        ],
      ],
    );
    if (!_isSelectable) {
      return Semantics(
        container: true,
        explicitChildNodes: true,
        role: SemanticsRole.list,
        label: widget.semanticLabel,
        child: rows,
      );
    }
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      child: Focus(
        canRequestFocus: false,
        skipTraversal: true,
        includeSemantics: false,
        onFocusChange: _handleFocusChange,
        onKeyEvent: _handleKey,
        child: rows,
      ),
    );
  }

  Widget _row(
    BuildContext context,
    int index,
    OhmyuiListItem item,
    ListMetrics metrics,
    ListColors colors, {
    required bool isTabStop,
  }) {
    final bool isChosen = _isChosen(index);
    final bool isCurrent =
        widget.current != null && widget.current == _keyOf(index);
    final bool isTinted = isChosen || isCurrent;
    final bool isLink = !_isSelectable && item.href != '';
    final bool isUsable = _isSelectable || isLink || item.onPressed != null;
    // Screen readers read the texts of the row as one.
    final String? label = item.child == null ? _labelOf(context, item) : null;
    final Widget content =
        item.child ??
        ListRowContent(
          item: item,
          metrics: metrics,
          colors: colors,
          isTinted: isTinted,
          isChosen: isChosen,
          isLink: isLink && !item.disabled,
        );
    Widget rowIn(Set<WidgetState> states) => ListRow(
      metrics: metrics,
      colors: colors,
      isCard: _isCards,
      isTinted: isTinted,
      isUsable: isUsable,
      states: states,
      child: content,
    );

    if (!isUsable) {
      return Semantics(
        container: true,
        explicitChildNodes: label == null,
        excludeSemantics: label != null,
        role: SemanticsRole.listItem,
        selected: isCurrent ? true : null,
        label: label,
        child: rowIn(const <WidgetState>{}),
      );
    }
    final Widget row = Pressable(
      label: label,
      semantics: _isSelectable
          ? SemanticsProperties(
              button: true,
              selected: isChosen,
              inMutuallyExclusiveGroup: !widget.multiple,
            )
          : SemanticsProperties(
              button: isLink ? null : true,
              link: isLink ? true : null,
              selected: isCurrent ? true : null,
            ),
      // The row has its own space for the fingers.
      enlarged: false,
      focusNode: _isSelectable
          ? (_nodes[index]..skipTraversal = !isTabStop)
          : null,
      onPressed: item.disabled
          ? null
          : (Offset? position) => _press(context, index, item),
      builder: (BuildContext context, Set<WidgetState> states) => rowIn(states),
    );
    if (_isSelectable) return row;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      role: SemanticsRole.listItem,
      child: row,
    );
  }

  void _press(BuildContext context, int index, OhmyuiListItem item) {
    if (_isSelectable) {
      _choose(index);
      return;
    }
    item.onPressed?.call();
    if (item.href != '') openLink(context, item.href, item.linkMode);
  }

  String _labelOf(BuildContext context, OhmyuiListItem item) {
    final OhmyuiAvatarMessages texts = OhmyuiI18n.of(context).avatar;
    return <String>[
      item.title,
      switch (item.avatar?.status) {
        OhmyuiAvatarDotStatus.online => texts.online,
        OhmyuiAvatarDotStatus.offline => texts.offline,
        OhmyuiAvatarDotStatus.busy => texts.busy,
        OhmyuiAvatarDotStatus.away => texts.away,
        OhmyuiAvatarDotStatus.none || null => '',
      },
      item.description,
      item.meta,
      item.badge,
    ].where((String text) => text != '').join(', ');
  }

  ListMetrics get _metrics => switch (widget.size) {
    OhmyuiListSize.sm => (
      fontSize: OhmyuiTokens.fontSizeSm,
      descriptionFontSize: OhmyuiTokens.fontSizeSm,
      metaFontSize: OhmyuiTokens.fontSizeXs,
      paddingY: OhmyuiTokens.spacing2,
      paddingX: OhmyuiTokens.spacing3,
      gap: OhmyuiTokens.spacing2_5,
      cardGap: OhmyuiTokens.spacing2,
      tile: OhmyuiTokens.controlHeightXs,
      icon: OhmyuiTokens.iconSizeSm,
      endIcon: OhmyuiTokens.iconSizeSm,
      avatar: OhmyuiAvatarSize.sm,
    ),
    OhmyuiListSize.md => (
      fontSize: OhmyuiTokens.fontSizeMd,
      descriptionFontSize: OhmyuiTokens.fontSizeSm,
      metaFontSize: OhmyuiTokens.fontSizeSm,
      paddingY: OhmyuiTokens.spacing3,
      paddingX: OhmyuiTokens.spacing4,
      gap: OhmyuiTokens.spacing3,
      cardGap: OhmyuiTokens.spacing3,
      tile: OhmyuiTokens.controlHeightSm,
      icon: OhmyuiTokens.iconSizeMd,
      endIcon: OhmyuiTokens.iconSizeMd,
      avatar: OhmyuiAvatarSize.md,
    ),
    OhmyuiListSize.lg => (
      fontSize: OhmyuiTokens.fontSizeLg,
      descriptionFontSize: OhmyuiTokens.fontSizeMd,
      metaFontSize: OhmyuiTokens.fontSizeSm,
      paddingY: OhmyuiTokens.spacing4,
      paddingX: OhmyuiTokens.spacing5,
      gap: OhmyuiTokens.spacing4,
      cardGap: OhmyuiTokens.spacing4,
      tile: OhmyuiTokens.controlHeightMd,
      icon: OhmyuiTokens.iconSizeXl,
      endIcon: OhmyuiTokens.iconSizeLg,
      avatar: OhmyuiAvatarSize.lg,
    ),
  };

  ListColors _colorsOf(OhmyuiColors colors) {
    final OhmyuiListVariant variant = widget.variant;
    return (
      color: switch (variant) {
        OhmyuiListVariant.primary => colors.primary,
        OhmyuiListVariant.secondary => colors.secondary,
        OhmyuiListVariant.tertiary => colors.tertiary,
        OhmyuiListVariant.success => colors.success,
        OhmyuiListVariant.warning => colors.warning,
        OhmyuiListVariant.error => colors.error,
        OhmyuiListVariant.info => colors.info,
        OhmyuiListVariant.neutral => neutralSetOf(colors),
      },
      isNeutral: variant == OhmyuiListVariant.neutral,
      avatar: OhmyuiAvatarVariant.values.byName(variant.name),
      badge: OhmyuiBadgeVariant.values.byName(variant.name),
    );
  }
}
