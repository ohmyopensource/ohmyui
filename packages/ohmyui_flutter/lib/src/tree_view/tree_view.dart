// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_view.dart
// @description OhmyuiTreeView: nodes inside other nodes that open and close,
// to choose one of them or to check more, with icons, guides and children that
// load when a node opens, in eight colors and three sizes.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../listbox/listbox.dart';
import '../listbox/typed_letters.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import '../utils/neutral_set.dart';
import '../utils/reveal_item.dart';
import '../utils/selection.dart';
import '../utils/touch_target.dart';
import 'tree_nodes.dart';
import 'tree_row.dart';

export 'tree_nodes.dart' show OhmyuiTreeNode;

/// Color of the chosen nodes, of the checkboxes, of the icons and of the focus
/// of an [OhmyuiTreeView].
enum OhmyuiTreeViewVariant {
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

/// Size of the rows, of the texts and of the icons of an [OhmyuiTreeView].
enum OhmyuiTreeViewSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Tree of files, of categories or of anything else with parts inside it.
///
/// The application keeps the open nodes. With [onSelectionChanged] the user
/// chooses a node or, with [multiple], checks more of them: a node is checked
/// with the ones inside it, and it is mixed when only some of them are.
///
/// With the keyboard, Up, Down, Home, End and the first letters of a text move
/// between the nodes, Right opens a node or goes into it, Left closes it or
/// goes out of it, and `*` opens all the nodes of a level.
///
/// ```dart
/// OhmyuiTreeView(
///   semanticLabel: 'Files',
///   nodes: const <OhmyuiTreeNode>[
///     OhmyuiTreeNode(
///       id: 'src',
///       label: 'src',
///       children: <OhmyuiTreeNode>[
///         OhmyuiTreeNode(id: 'main', label: 'main.dart'),
///       ],
///     ),
///     OhmyuiTreeNode(id: 'readme', label: 'README.md'),
///   ],
///   expanded: open,
///   onExpandedChanged: (Set<Object> ids) => setState(() => open = ids),
///   onActivated: (OhmyuiTreeNode node) => show(node.id),
/// )
/// ```
class OhmyuiTreeView extends StatefulWidget {
  /// Creates a tree.
  const OhmyuiTreeView({
    super.key,
    required this.nodes,
    this.expanded = const <Object>{},
    this.selection = const <Object>{},
    this.multiple = false,
    this.expandOnPress = true,
    this.guides = true,
    this.empty,
    this.variant = OhmyuiTreeViewVariant.primary,
    this.size = OhmyuiTreeViewSize.md,
    this.semanticLabel = '',
    required this.onExpandedChanged,
    this.onSelectionChanged,
    this.onActivated,
    this.onLoadChildren,
  });

  /// Nodes at the top, in order.
  final List<OhmyuiTreeNode> nodes;

  /// Keys of the open nodes.
  final Set<Object> expanded;

  /// Keys of the chosen or checked nodes.
  final Set<Object> selection;

  /// Whether the user can choose more than one node, with checkboxes.
  final bool multiple;

  /// Whether a tap on a row opens it too. Otherwise, and with [multiple], only
  /// its arrow does.
  final bool expandOnPress;

  /// Whether lines join the nodes with the same parent.
  final bool guides;

  /// Widget in place of the tree when there are no nodes. When null, a message
  /// in the language of the application.
  final Widget? empty;

  /// Color of the chosen nodes, of the checkboxes, of the icons and of the
  /// focus.
  final OhmyuiTreeViewVariant variant;

  /// Size of the rows, of the texts and of the icons.
  final OhmyuiTreeViewSize size;

  /// Name of the tree that screen readers read.
  final String semanticLabel;

  /// Called with the keys of the open nodes when the user opens or closes
  /// some. When null, the nodes stay as they are.
  final ValueChanged<Set<Object>>? onExpandedChanged;

  /// Called with the keys of the chosen nodes when the user changes them. When
  /// null, the nodes are not to choose.
  final ValueChanged<Set<Object>>? onSelectionChanged;

  /// Called when the user presses a node or Enter on it, such as to open a
  /// file.
  final ValueChanged<OhmyuiTreeNode>? onActivated;

  /// Called when a node with [OhmyuiTreeNode.hasChildren] opens and its
  /// children are not there. The node shows a spinner until they are given.
  final ValueChanged<OhmyuiTreeNode>? onLoadChildren;

  @override
  State<OhmyuiTreeView> createState() => _OhmyuiTreeViewState();
}

/// Row as the search by its first letters sees it. A disabled node takes the
/// focus too.
class _TypedRow implements ListboxItem {
  const _TypedRow(this.row);

  final TreeRow row;

  @override
  String get label => row.node.label;

  @override
  String get description => '';

  @override
  String get group => '';

  @override
  bool get disabled => false;
}

class _OhmyuiTreeViewState extends State<OhmyuiTreeView> {
  /// Focus of each node, by its key: the rows around it change.
  final Map<Object, FocusNode> _focus = <Object, FocusNode>{};
  final TypedLetters _typed = TypedLetters();

  /// Key of the node that has the focus, or that had it last.
  Object? _activeId;
  bool _hasFocus = false;

  bool get _isSelectable => widget.onSelectionChanged != null;

  bool get _hasChecks => _isSelectable && widget.multiple;

  /// Whether a tap on a row opens it.
  bool get _opensOnPress => widget.expandOnPress && !_hasChecks;

  @override
  void dispose() {
    for (final FocusNode node in _focus.values) {
      node.dispose();
    }
    super.dispose();
  }

  FocusNode _focusOf(TreeRow row) =>
      _focus.putIfAbsent(row.node.id, FocusNode.new);

  List<TreeRow> _rows() => treeRows(widget.nodes, widget.expanded);

  /// Position of the row that has the focus, or -1.
  int _focusedIn(List<TreeRow> rows) =>
      rows.indexWhere((TreeRow row) => _focusOf(row).hasPrimaryFocus);

  /// Row that the Tab key reaches: the one that had the focus last, or the
  /// first chosen one, or the first one.
  TreeRow _tabStopOf(List<TreeRow> rows) =>
      rows.where((TreeRow row) => row.node.id == _activeId).firstOrNull ??
      rows
          .where((TreeRow row) => widget.selection.contains(row.node.id))
          .firstOrNull ??
      rows.first;

  void _handleFocusChange(bool hasFocus) {
    final List<TreeRow> rows = _rows();
    final int index = _focusedIn(rows);
    setState(() {
      _hasFocus = hasFocus;
      if (index >= 0) _activeId = rows[index].node.id;
    });
  }

  void _moveTo(TreeRow row) {
    setState(() => _activeId = row.node.id);
    _focusOf(row).requestFocus();
    revealInPage(_focusOf(row));
  }

  /// Opens or closes a node, and asks for the children that are not there.
  void _toggle(TreeRow row) {
    final OhmyuiTreeNode node = row.node;
    if (!node.canOpen || widget.onExpandedChanged == null) return;
    widget.onExpandedChanged!(toggleKey(widget.expanded, node.id));
    if (!row.isOpen && node.awaitsChildren) widget.onLoadChildren?.call(node);
  }

  /// Opens all the nodes with the same parent as a row.
  void _openLevel(TreeRow row) {
    final List<OhmyuiTreeNode> closed = closedSiblings(
      widget.nodes,
      row.node,
      widget.expanded,
    );
    if (closed.isEmpty || widget.onExpandedChanged == null) return;
    widget.onExpandedChanged!(<Object>{
      ...widget.expanded,
      for (final OhmyuiTreeNode node in closed) node.id,
    });
    for (final OhmyuiTreeNode node in closed) {
      if (node.awaitsChildren) widget.onLoadChildren?.call(node);
    }
  }

  void _choose(OhmyuiTreeNode node) {
    if (node.disabled || !_isSelectable) return;
    final Set<Object> selection = widget.selection;
    if (widget.multiple) {
      widget.onSelectionChanged!(
        toggleTreeCheck(widget.nodes, node, selection),
      );
    } else if (selection.length != 1 || !selection.contains(node.id)) {
      widget.onSelectionChanged!(<Object>{node.id});
    }
  }

  /// Chooses a node, opens or closes it, and tells the application.
  void _activate(TreeRow row) {
    _choose(row.node);
    if (_opensOnPress) _toggle(row);
    if (!row.node.disabled) widget.onActivated?.call(row.node);
  }

  /// The focus follows the pointer when it is already in the tree.
  void _follow(TreeRow row) {
    if (_hasFocus) {
      _moveTo(row);
    } else {
      setState(() => _activeId = row.node.id);
    }
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    final List<TreeRow> rows = _rows();
    final int index = _focusedIn(rows);
    if (event is KeyUpEvent || index < 0) return KeyEventResult.ignored;
    final TreeRow row = rows[index];
    // The key pressed for long moves the focus, and does nothing else.
    final bool isPressed = event is KeyDownEvent;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowDown:
        _moveTo(rows[math.min(index + 1, rows.length - 1)]);
      case LogicalKeyboardKey.arrowUp:
        _moveTo(rows[math.max(index - 1, 0)]);
      case LogicalKeyboardKey.home:
        _moveTo(rows.first);
      case LogicalKeyboardKey.end:
        _moveTo(rows.last);
      case final LogicalKeyboardKey key
          when key == LogicalKeyboardKey.arrowRight ||
              key == LogicalKeyboardKey.arrowLeft:
        final bool goesIn = (key == LogicalKeyboardKey.arrowRight) == isLtr;
        final int? next = goesIn
            ? treeStepIn(rows, index)
            : treeStepOut(rows, index);
        if (next == null) {
          _toggle(row);
        } else {
          _moveTo(rows[next]);
        }
      case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
        if (isPressed) _activate(row);
      default:
        if (event.character == '*') {
          if (isPressed) _openLevel(row);
          break;
        }
        final String? letters = _typed.add(event);
        if (letters != null) {
          final int next = typedIndex(
            <_TypedRow>[for (final TreeRow row in rows) _TypedRow(row)],
            index,
            letters,
          );
          if (next >= 0) _moveTo(rows[next]);
          break;
        }
        if (event.logicalKey != LogicalKeyboardKey.space) {
          return KeyEventResult.ignored;
        }
        if (isPressed) _choose(row.node);
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiTreeViewMessages texts = OhmyuiI18n.of(context).treeView;
    final TreeMetrics metrics = _metrics;
    final List<TreeRow> rows = _rows();
    return DefaultTextStyle.merge(
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: metrics.fontSize,
        height: OhmyuiTokens.fontLineHeightSnug,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: rows.isEmpty
            ? _empty(theme, texts)
            : Semantics(
                container: true,
                explicitChildNodes: true,
                label: widget.semanticLabel,
                child: Focus(
                  canRequestFocus: false,
                  skipTraversal: true,
                  includeSemantics: false,
                  onFocusChange: _handleFocusChange,
                  onKeyEvent: _handleKey,
                  child: _tree(texts, metrics, _colorsOf(theme.colors), rows),
                ),
              ),
      ),
    );
  }

  Widget _empty(OhmyuiThemeData theme, OhmyuiTreeViewMessages texts) =>
      widget.empty ??
      Padding(
        padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
        child: Text(
          texts.empty,
          style: TextStyle(
            color: theme.colors.textSubtle,
            fontSize: OhmyuiTokens.fontSizeSm,
          ),
        ),
      );

  Widget _tree(
    OhmyuiTreeViewMessages texts,
    TreeMetrics metrics,
    TreeColors colors,
    List<TreeRow> rows,
  ) {
    final TreeRow tabStop = _tabStopOf(rows);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 1,
      children: <Widget>[
        for (final TreeRow row in rows)
          TreeRowTile(
            key: ValueKey<Object>(row.node.id),
            row: row,
            metrics: metrics,
            colors: colors,
            hasGuides: widget.guides,
            isSelected:
                _isSelectable &&
                !widget.multiple &&
                widget.selection.contains(row.node.id),
            check: _hasChecks ? treeCheckOf(row.node, widget.selection) : null,
            semantics: _semanticsOf(row),
            value: row.isLoading
                ? interpolate(texts.loading, <String, Object>{
                    'name': row.node.label,
                  })
                : '',
            focusNode: _focusOf(row)..skipTraversal = row != tabStop,
            onPressed: _canPress(row)
                ? () {
                    _follow(row);
                    _activate(row);
                  }
                : null,
            onToggled: () {
              _follow(row);
              _toggle(row);
            },
            isArrowButton: !_opensOnPress,
          ),
      ],
    );
  }

  /// A disabled node still opens.
  bool _canPress(TreeRow row) =>
      !row.node.disabled || (_opensOnPress && row.node.canOpen);

  SemanticsProperties _semanticsOf(TreeRow row) {
    final OhmyuiTreeNode node = row.node;
    final bool? isOpen = node.canOpen ? row.isOpen : null;
    final bool? isLive = row.isLoading ? true : null;
    if (_hasChecks) {
      final TreeCheck check = treeCheckOf(node, widget.selection);
      return SemanticsProperties(
        checked: check == TreeCheck.checked,
        mixed: check == TreeCheck.mixed,
        expanded: isOpen,
        liveRegion: isLive,
      );
    }
    return SemanticsProperties(
      button: true,
      selected: _isSelectable ? widget.selection.contains(node.id) : null,
      inMutuallyExclusiveGroup: _isSelectable ? true : null,
      expanded: isOpen,
      liveRegion: isLive,
    );
  }

  TreeMetrics get _metrics {
    final (
      double fontSize,
      double descriptionFontSize,
      double iconSize,
      double height,
    ) = switch (widget.size) {
      OhmyuiTreeViewSize.sm => (
        OhmyuiTokens.fontSizeSm,
        OhmyuiTokens.fontSizeXs,
        OhmyuiTokens.iconSizeSm,
        OhmyuiTokens.controlHeightXs,
      ),
      OhmyuiTreeViewSize.md => (
        OhmyuiTokens.fontSizeMd,
        OhmyuiTokens.fontSizeSm,
        OhmyuiTokens.iconSizeMd,
        OhmyuiTokens.controlHeightSm,
      ),
      OhmyuiTreeViewSize.lg => (
        OhmyuiTokens.fontSizeLg,
        OhmyuiTokens.fontSizeMd,
        OhmyuiTokens.iconSizeLg,
        OhmyuiTokens.controlHeightMd,
      ),
    };
    final bool isLarge = widget.size == OhmyuiTreeViewSize.lg;
    final double indent = isLarge
        ? OhmyuiTokens.spacing6
        : OhmyuiTokens.spacing5;
    return (
      fontSize: fontSize,
      descriptionFontSize: descriptionFontSize,
      iconSize: iconSize,
      checkSize: isLarge ? 18 : OhmyuiTokens.spacing4,
      height: math.max(height, touchTargetSize),
      indent: indent,
      // A finger needs more space where only the arrow opens a row.
      arrow: _opensOnPress ? indent : math.max(indent, touchTargetSize),
    );
  }

  TreeColors _colorsOf(OhmyuiColors colors) {
    final OhmyuiColorSet color = switch (widget.variant) {
      OhmyuiTreeViewVariant.primary => colors.primary,
      OhmyuiTreeViewVariant.secondary => colors.secondary,
      OhmyuiTreeViewVariant.tertiary => colors.tertiary,
      OhmyuiTreeViewVariant.success => colors.success,
      OhmyuiTreeViewVariant.warning => colors.warning,
      OhmyuiTreeViewVariant.error => colors.error,
      OhmyuiTreeViewVariant.info => colors.info,
      OhmyuiTreeViewVariant.neutral => neutralSetOf(colors),
    };
    return (
      color: color,
      icon: widget.variant == OhmyuiTreeViewVariant.neutral
          ? colors.textMuted
          : color.strong,
      spinner: OhmyuiSpinnerVariant.values.byName(widget.variant.name),
    );
  }
}
