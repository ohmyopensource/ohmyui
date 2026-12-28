// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_panel.dart
// @description Panel of a menu and of each of its submenus: the items in groups,
// with icons, checks and shortcuts, next to their anchor, with the keyboard and
// the mouse of the menus of a computer.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../listbox/listbox.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/anchored_layout.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/overlay_fit.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'menu_entry.dart';
import 'menu_rows.dart';

/// What takes the focus when a menu opens.
enum MenuFocus {
  /// The first item.
  first,

  /// The last item.
  last,

  /// The menu, without an item: the arrows start from its ends.
  menu,

  /// Nothing.
  none,
}

/// Panel with the items of a menu.
class MenuPanel extends StatefulWidget {
  /// Creates the panel of a menu.
  const MenuPanel({
    super.key,
    required this.entries,
    required this.anchor,
    required this.side,
    required this.align,
    required this.offset,
    this.minWidth = 0,
    this.semanticLabel = '',
    required this.color,
    required this.fontSize,
    required this.focus,
    this.focusNode,
    required this.tapRegionGroupId,
    required this.onClosed,
    this.onBack,
    this.onEntered,
  });

  /// Entries of the menu.
  final List<OhmyuiMenuEntry> entries;

  /// Place of what the menu opens from.
  final Rect anchor;

  /// Side of the anchor where the menu opens.
  final OverlaySide side;

  /// Alignment along the side of the anchor.
  final OverlayAlign align;

  /// Space between the anchor and the menu.
  final double offset;

  /// Smallest width of the menu.
  final double minWidth;

  /// Name that screen readers read. When empty, there is none.
  final String semanticLabel;

  /// Colors of the highlighted item, of the checks and of the focus.
  final OhmyuiColorSet color;

  /// Size of the text of the items.
  final double fontSize;

  /// What takes the focus when the panel appears.
  final MenuFocus focus;

  /// Focus of the panel.
  final FocusScopeNode? focusNode;

  /// Group of the areas that belong to the menu.
  final Object tapRegionGroupId;

  /// Called to close the whole menu.
  final VoidCallback onClosed;

  /// Called to close only this submenu. Null for the menu itself.
  final VoidCallback? onBack;

  /// Called when the mouse enters the panel.
  final VoidCallback? onEntered;

  @override
  State<MenuPanel> createState() => MenuPanelState();
}

/// State of a [MenuPanel].
class MenuPanelState extends State<MenuPanel> {
  /// Time before the mouse opens or closes a submenu: it can cross other items
  /// on its way there.
  static const Duration _hoverTime = Duration(milliseconds: 150);

  /// Time after which a typed letter starts a new search.
  static const Duration _typingTime = Duration(milliseconds: 500);

  static const double _border = OhmyuiTokens.borderWidthXs;
  static const double _padding = OhmyuiTokens.spacing1;

  final FocusScopeNode _ownNode = FocusScopeNode();
  final List<FocusNode> _nodes = <FocusNode>[];
  final ScrollController _scroll = ScrollController();
  final PlacedSide _placed = PlacedSide();

  /// Controller and panel of the submenu of each item that opened one.
  final Map<int, (MenuController, GlobalKey<MenuPanelState>)> _submenus =
      <int, (MenuController, GlobalKey<MenuPanelState>)>{};

  late List<MenuSection> _sections;
  late List<MenuRow> _rows;

  /// Item whose submenu is open, and what takes the focus there.
  int? _open;
  MenuFocus _submenuFocus = MenuFocus.none;

  /// Item under the mouse, and the wait before its submenu.
  int? _hovered;
  Timer? _hoverTimer;

  /// Whether the last move came from the keyboard, which shows the focus ring.
  bool _showsRing = false;

  /// Letters typed to find an item, and when.
  String _typed = '';
  Duration _typedAt = Duration.zero;

  FocusScopeNode get _node => widget.focusNode ?? _ownNode;

  @override
  void initState() {
    super.initState();
    _updateRows();
    // The items take the focus when they are there.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _takeFocus(widget.focus);
    });
  }

  @override
  void didUpdateWidget(MenuPanel oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateRows();
  }

  @override
  void dispose() {
    _hoverTimer?.cancel();
    _scroll.dispose();
    _ownNode.dispose();
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateRows() {
    _sections = menuSections(widget.entries);
    _rows = <MenuRow>[
      for (final MenuSection section in _sections) ...section.rows,
    ];
    while (_nodes.length < _rows.length) {
      _nodes.add(FocusNode());
    }
    while (_nodes.length > _rows.length) {
      _nodes.removeLast().dispose();
    }
  }

  /// Closes the last submenu. Returns whether there was one.
  bool goBack() {
    if (_open case final int open) {
      final (MenuController submenu, GlobalKey<MenuPanelState> panel) =
          _submenus[open]!;
      if (!(panel.currentState?.goBack() ?? false)) submenu.close();
      return true;
    }
    return false;
  }

  void _takeFocus(MenuFocus focus) {
    switch (focus) {
      case MenuFocus.first || MenuFocus.last:
        setState(() => _showsRing = true);
        _focusRow(nextRow(_rows, null, focus == MenuFocus.first ? 1 : -1));
      case MenuFocus.menu:
        _node.requestFocus();
      case MenuFocus.none:
        break;
    }
  }

  /// Moves the focus to an item and scrolls the menu, not the page, to it.
  void _focusRow(int? index) {
    if (index == null) return;
    final FocusNode node = _nodes[index]..requestFocus();
    final RenderObject? row = node.context?.findRenderObject();
    if (row == null || !_scroll.hasClients) return;
    for (final ScrollPositionAlignmentPolicy policy
        in <ScrollPositionAlignmentPolicy>[
          ScrollPositionAlignmentPolicy.keepVisibleAtEnd,
          ScrollPositionAlignmentPolicy.keepVisibleAtStart,
        ]) {
      _scroll.position.ensureVisible(row, alignmentPolicy: policy);
    }
  }

  void _openSubmenu(int index, MenuFocus focus) {
    _hoverTimer?.cancel();
    _hovered = index;
    if (_open == index) {
      _submenus[index]!.$2.currentState?._takeFocus(focus);
      return;
    }
    _submenuFocus = focus;
    _submenus[index]!.$1.open();
  }

  void _closeSubmenu() {
    if (_open case final int open) _submenus[open]!.$1.close();
  }

  void _handleSubmenuClosed(int index) {
    final bool hadFocus =
        _submenus[index]!.$2.currentState?._node.hasFocus ?? false;
    setState(() {
      if (_open == index) _open = null;
    });
    if (hadFocus) _nodes[index].requestFocus();
  }

  /// Chooses an item, or opens its submenu. The menu closes first, so that a
  /// dialog of the application gets the focus after it. An item with a check
  /// closes it only with Enter.
  void _choose(int index, {bool isKey = false, bool isEnter = false}) {
    final MenuRow row = _rows[index];
    if (row.disabled) return;
    if (row.children.isNotEmpty) {
      if (!isKey) _nodes[index].requestFocus();
      if (!isKey && isTouchPlatform && _open == index) {
        _closeSubmenu();
      } else {
        _openSubmenu(index, isKey ? MenuFocus.first : MenuFocus.none);
      }
      return;
    }
    if (row.isChecked == null || isEnter) {
      widget.onClosed();
    } else {
      _closeSubmenu();
    }
    row.choose(context);
  }

  /// Keys on the item at an [index], or on the menu itself.
  KeyEventResult _handleKey(int? index, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final LogicalKeyboardKey key = event.logicalKey;
    if (!_showsRing) setState(() => _showsRing = true);
    switch (key) {
      case LogicalKeyboardKey.arrowDown:
        _focusRow(nextRow(_rows, index, 1));
      case LogicalKeyboardKey.arrowUp:
        _focusRow(nextRow(_rows, index, -1));
      case LogicalKeyboardKey.home || LogicalKeyboardKey.pageUp:
        _focusRow(nextRow(_rows, null, 1));
      case LogicalKeyboardKey.end || LogicalKeyboardKey.pageDown:
        _focusRow(nextRow(_rows, null, -1));
      case LogicalKeyboardKey.escape:
        (widget.onBack ?? widget.onClosed)();
      case LogicalKeyboardKey.tab:
        widget.onClosed();
      case LogicalKeyboardKey.arrowRight || LogicalKeyboardKey.arrowLeft:
        final bool isForward =
            (key == LogicalKeyboardKey.arrowRight) ==
            (Directionality.of(context) == TextDirection.ltr);
        if (!isForward) {
          widget.onBack?.call();
        } else if (index != null && _rows[index].children.isNotEmpty) {
          _choose(index, isKey: true);
        }
      case LogicalKeyboardKey.enter ||
          LogicalKeyboardKey.numpadEnter ||
          LogicalKeyboardKey.space:
        // The key that opened the menu can still be down.
        if (index != null && event is KeyDownEvent) {
          _choose(index, isKey: true, isEnter: key != LogicalKeyboardKey.space);
        }
      default:
        return _findTyped(index, event);
    }
    return KeyEventResult.handled;
  }

  /// Moves to the next item that starts with the typed letters.
  KeyEventResult _findTyped(int? index, KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    final String? letter = event.character;
    if (letter == null ||
        letter.trim() == '' ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed) {
      return KeyEventResult.ignored;
    }
    final bool isNew = event.timeStamp - _typedAt > _typingTime;
    _typed = isNew ? letter : _typed + letter;
    _typedAt = event.timeStamp;
    final int found = typedIndex(_rows, index ?? -1, _typed);
    if (found >= 0) _focusRow(found);
    return KeyEventResult.handled;
  }

  /// Highlights the item under the mouse, and opens or closes the submenus
  /// after a while.
  void _handleHover(int index, PointerHoverEvent event) {
    final MenuRow row = _rows[index];
    if (event.kind != PointerDeviceKind.mouse || row.disabled) return;
    if (_showsRing) setState(() => _showsRing = false);
    if (!_nodes[index].hasPrimaryFocus) _nodes[index].requestFocus();
    if (_hovered == index) return;
    _hovered = index;
    _hoverTimer?.cancel();
    final bool hasSubmenu = row.children.isNotEmpty;
    if (_open == index || (!hasSubmenu && _open == null)) return;
    _hoverTimer = Timer(
      _hoverTime,
      hasSubmenu ? () => _openSubmenu(index, MenuFocus.none) : _closeSubmenu,
    );
  }

  /// Keeps the open submenu while the mouse is on it.
  void _keepSubmenu() {
    _hoverTimer?.cancel();
    _hovered = _open;
    widget.onEntered?.call();
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    // The one of the screen: the page around the menu can have a keyboard that
    // it already took away from its own space.
    final MediaQueryData screen = MediaQueryData.fromView(View.of(context));
    final double font = widget.fontSize;
    return CustomSingleChildLayout(
      delegate: AnchoredLayout(
        anchor: widget.anchor,
        covered: screen.padding + screen.viewInsets,
        side: widget.side,
        align: widget.align,
        width: math.max(22 * font, widget.minWidth),
        offset: widget.offset,
        placed: _placed,
      ),
      child: TapRegion(
        groupId: widget.tapRegionGroupId,
        onTapOutside: widget.onBack == null
            ? (PointerDownEvent event) => widget.onClosed()
            : null,
        child: MouseRegion(
          onEnter: (PointerEnterEvent event) => widget.onEntered?.call(),
          child: FocusScope(
            node: _node,
            onKeyEvent: (FocusNode node, KeyEvent event) => node.hasPrimaryFocus
                ? _handleKey(null, event)
                : KeyEventResult.ignored,
            child: Semantics(
              container: true,
              explicitChildNodes: true,
              scopesRoute: true,
              namesRoute: widget.semanticLabel != '',
              role: SemanticsRole.menu,
              label: widget.semanticLabel,
              child: _entering(
                CustomPaint(
                  painter: SurfacePainter(
                    radius: OhmyuiTokens.radiusLg,
                    color: _backgroundOf(theme),
                    borderColor: theme.isDark
                        ? neutral.shade300
                        : neutral.shade200,
                    borderWidth: _border,
                    shadows: OhmyuiTokens.shadowMd,
                  ),
                  child: Padding(
                    padding: const EdgeInsets.all(_border),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(
                        OhmyuiTokens.radiusLg - _border,
                      ),
                      child: SingleChildScrollView(
                        controller: _scroll,
                        primary: false,
                        padding: const EdgeInsets.symmetric(vertical: _padding),
                        child: ConstrainedBox(
                          constraints: BoxConstraints(
                            minWidth:
                                math.max(12 * font, widget.minWidth) -
                                2 * _border,
                          ),
                          child: IntrinsicWidth(child: _items(theme)),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Color _backgroundOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade100
      : theme.colors.neutral.shade0;

  /// The panel while it appears: it grows a little from its anchor.
  Widget _entering(Widget panel) {
    final double scale = reducesMotionOf(context) ? 1 : 0.96;
    final double x = widget.align.index - 1;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double progress, Widget? child) =>
          Opacity(
            opacity: progress,
            // A menu always has its items for screen readers.
            alwaysIncludeSemantics: true,
            child: Transform.scale(
              scale: scale + (1 - scale) * progress,
              alignment: switch (_placed.value ?? widget.side) {
                OverlaySide.top => Alignment(x, 1),
                OverlaySide.bottom => Alignment(x, -1),
                OverlaySide.left => Alignment.topRight,
                OverlaySide.right => Alignment.topLeft,
              },
              child: child,
            ),
          ),
      child: panel,
    );
  }

  Widget _items(OhmyuiThemeData theme) {
    final bool hasLead = _rows.any(
      (MenuRow row) => row.icon != null || row.isChecked != null,
    );
    int index = 0;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        for (final MenuSection section in _sections) ...<Widget>[
          if (section.isSeparated)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: _padding),
              child: ColoredBox(
                color: theme.colors.borderDefault,
                child: const SizedBox(height: OhmyuiTokens.borderWidthXs),
              ),
            ),
          if (section.label != '') _label(theme, section.label),
          for (final MenuRow row in section.rows)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: _padding),
              child: _anchored(theme, row, index++, hasLead: hasLead),
            ),
        ],
      ],
    );
  }

  Widget _label(OhmyuiThemeData theme, String text) {
    final double font = 0.75 * widget.fontSize;
    return Padding(
      padding: EdgeInsets.fromLTRB(
        _padding + 0.75 * font,
        0.6 * font,
        _padding + 0.75 * font,
        0.3 * font,
      ),
      child: Text(
        text.toUpperCase(),
        semanticsLabel: text,
        style: TextStyle(
          color: theme.colors.textSubtle,
          fontFamily: theme.bodyFontFamily,
          fontSize: font,
          fontWeight: OhmyuiTokens.fontWeightBold,
          letterSpacing: OhmyuiTokens.fontLetterSpacingWider * font,
          height: OhmyuiTokens.fontLineHeightSnug,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        ),
      ),
    );
  }

  /// An item, with the submenu that opens beside it.
  Widget _anchored(
    OhmyuiThemeData theme,
    MenuRow row,
    int index, {
    required bool hasLead,
  }) {
    final Widget item = Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onKeyEvent: (FocusNode node, KeyEvent event) => _handleKey(index, event),
      child: MouseRegion(
        onHover: (PointerHoverEvent event) => _handleHover(index, event),
        child: _item(theme, row, index, hasLead: hasLead),
      ),
    );
    if (row.children.isEmpty) return item;

    final (MenuController controller, GlobalKey<MenuPanelState> key) = _submenus
        .putIfAbsent(
          index,
          () => (MenuController(), GlobalKey<MenuPanelState>()),
        );
    // The first item of the submenu lines up with this one.
    const double shift = _border + _padding;
    return RawMenuAnchor(
      controller: controller,
      onOpen: () => setState(() => _open = index),
      onClose: () => _handleSubmenuClosed(index),
      overlayBuilder: (BuildContext context, RawMenuOverlayInfo info) =>
          MenuPanel(
            key: key,
            entries: row.children,
            anchor: Rect.fromLTRB(
              info.anchorRect.left,
              info.anchorRect.top - shift,
              info.anchorRect.right,
              info.anchorRect.bottom + shift,
            ),
            side: Directionality.of(context) == TextDirection.ltr
                ? OverlaySide.right
                : OverlaySide.left,
            align: OverlayAlign.start,
            offset: OhmyuiTokens.spacing0_5,
            semanticLabel: row.label,
            color: widget.color,
            fontSize: widget.fontSize,
            focus: _submenuFocus,
            tapRegionGroupId: info.tapRegionGroupId,
            onClosed: widget.onClosed,
            onBack: controller.close,
            onEntered: _keepSubmenu,
          ),
      child: item,
    );
  }

  Widget _item(
    OhmyuiThemeData theme,
    MenuRow row,
    int index, {
    required bool hasLead,
  }) {
    final bool isOpen = _open == index;
    return Pressable(
      label: row.shortcut == '' ? row.label : '${row.label} ${row.shortcut}',
      semantics: switch (row) {
        MenuRow(:final bool isChecked, :final bool isRadio) =>
          SemanticsProperties(
            role: isRadio
                ? SemanticsRole.menuItemRadio
                : SemanticsRole.menuItemCheckbox,
            checked: isChecked,
            inMutuallyExclusiveGroup: isRadio,
          ),
        MenuRow(:final String href) when href != '' => SemanticsProperties(
          role: SemanticsRole.menuItem,
          link: true,
          linkUrl: Uri.parse(href),
        ),
        _ => SemanticsProperties(
          role: SemanticsRole.menuItem,
          button: true,
          expanded: row.children.isEmpty ? null : isOpen,
        ),
      },
      focusNode: _nodes[index],
      onPressed: row.disabled ? null : (Offset? position) => _choose(index),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isFocused = states.contains(WidgetState.focused);
        return _box(
          theme,
          row,
          hasLead: hasLead,
          isHighlighted:
              isOpen || isFocused || states.contains(WidgetState.pressed),
          hasRing: isFocused && _showsRing,
        );
      },
    );
  }

  Widget _box(
    OhmyuiThemeData theme,
    MenuRow row, {
    required bool hasLead,
    required bool isHighlighted,
    required bool hasRing,
  }) {
    final double font = widget.fontSize;
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet color = row.isDanger ? colors.error : widget.color;
    final Color background = _backgroundOf(theme);
    final Color text = row.isDanger
        ? colors.error.strong
        : isHighlighted
        ? colors.textDefault
        : colors.neutral.shade700;
    final Color muted = row.isDanger ? text : colors.textSubtle;
    final TextStyle style = TextStyle(
      color: text,
      fontFamily: theme.bodyFontFamily,
      fontSize: font,
      fontWeight: OhmyuiTokens.fontWeightRegular,
      height: OhmyuiTokens.fontLineHeightSnug,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    return Opacity(
      opacity: row.disabled ? 0.45 : 1,
      child: CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusMd,
          color: isHighlighted
              ? Color.lerp(
                  background,
                  theme.isDark ? color.dark : color.light,
                  0.22,
                )
              : null,
          ringColor: hasRing ? color.focus : null,
          ringWidth: 2,
          ringOffset: -2,
        ),
        child: ConstrainedBox(
          constraints: BoxConstraints(
            minHeight: math.max(OhmyuiTokens.controlTargetMin, touchTargetSize),
          ),
          child: Padding(
            padding: EdgeInsets.symmetric(
              vertical: 0.5 * font,
              horizontal: 0.75 * font,
            ),
            child: Row(
              spacing: 0.6 * font,
              children: <Widget>[
                if (hasLead)
                  SizedBox.square(
                    dimension: 1.15 * font,
                    child: Center(child: _lead(row, muted)),
                  ),
                Expanded(child: Text(row.label, style: style)),
                if (row.children.isNotEmpty || row.shortcut != '')
                  Padding(
                    padding: EdgeInsetsDirectional.only(start: font),
                    child: row.children.isNotEmpty
                        ? Icon(
                            Directionality.of(context) == TextDirection.ltr
                                ? OhmyuiIcons.chevronRight
                                : OhmyuiIcons.chevronLeft,
                            size: font,
                            color: muted,
                          )
                        : Text(
                            row.shortcut,
                            style: style.copyWith(
                              color: muted,
                              fontSize: 0.85 * font,
                              letterSpacing:
                                  0.85 *
                                  font *
                                  OhmyuiTokens.fontLetterSpacingWide,
                            ),
                          ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// The check of an item, or its icon.
  Widget? _lead(MenuRow row, Color muted) {
    final double font = widget.fontSize;
    final Color accent = widget.color.strong;
    return switch (row.isChecked) {
      true when row.isRadio => DecoratedBox(
        decoration: ShapeDecoration(shape: const CircleBorder(), color: accent),
        child: SizedBox.square(dimension: 0.4 * font),
      ),
      true => Icon(OhmyuiIcons.check, size: 1.15 * font, color: accent),
      false => null,
      null =>
        row.icon == null
            ? null
            : IconTheme.merge(
                data: IconThemeData(size: 1.15 * font, color: muted),
                child: row.icon!,
              ),
    };
  }
}
