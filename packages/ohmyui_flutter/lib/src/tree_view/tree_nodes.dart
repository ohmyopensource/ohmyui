// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_nodes.dart
// @description Nodes of a tree and the rows that it shows: the children of the
// open nodes, the checkboxes that follow each other, and what the arrows of the
// keyboard do.

import 'package:flutter/widgets.dart';

/// Node of an `OhmyuiTreeView`.
@immutable
class OhmyuiTreeNode {
  /// Creates a node.
  const OhmyuiTreeNode({
    required this.id,
    required this.label,
    this.description = '',
    this.icon,
    this.openIcon,
    this.children,
    this.hasChildren = false,
    this.disabled = false,
  });

  /// Key of the node, different for each one of the tree.
  final Object id;

  /// Text of the node.
  final String label;

  /// Short text at the end of the row, such as the size of a file.
  final String description;

  /// Icon before the text, usually an [Icon].
  final Widget? icon;

  /// Icon while the node is open. When null, the [icon].
  final Widget? openIcon;

  /// Nodes inside this one.
  final List<OhmyuiTreeNode>? children;

  /// Whether the node has [children] that the application does not have yet: it
  /// can load them when the node opens.
  final bool hasChildren;

  /// Whether the node cannot be chosen.
  final bool disabled;

  /// Whether the node has children that are not given yet.
  bool get awaitsChildren => hasChildren && children == null;

  /// Whether the node can open: it has children, given or not yet.
  bool get canOpen => (children?.isNotEmpty ?? false) || awaitsChildren;

  /// Nodes inside this one, at any depth.
  Iterable<OhmyuiTreeNode> get _descendants sync* {
    for (final OhmyuiTreeNode child in children ?? const <OhmyuiTreeNode>[]) {
      yield child;
      yield* child._descendants;
    }
  }
}

/// Shown row of a tree.
@immutable
class TreeRow {
  /// Creates the row of a [node].
  const TreeRow({
    required this.node,
    required this.level,
    required this.parent,
    required this.isOpen,
  });

  /// Node of the row.
  final OhmyuiTreeNode node;

  /// Depth of the node, 0 for the ones at the top.
  final int level;

  /// Key of the parent, or null for the nodes at the top.
  final Object? parent;

  /// Whether the node is open.
  final bool isOpen;

  /// Whether the children of the node are loading.
  bool get isLoading => isOpen && node.awaitsChildren;
}

/// State of the checkbox of a node.
enum TreeCheck {
  /// The node is checked.
  checked,

  /// Neither the node nor the ones inside it are checked.
  unchecked,

  /// Only some of the nodes inside it are checked.
  mixed,
}

/// Rows shown: the [nodes] at the top and the children of the [open] ones, in
/// order.
List<TreeRow> treeRows(
  List<OhmyuiTreeNode> nodes,
  Set<Object> open, {
  int level = 0,
  Object? parent,
}) {
  return <TreeRow>[
    for (final OhmyuiTreeNode node in nodes) ...<TreeRow>[
      TreeRow(
        node: node,
        level: level,
        parent: parent,
        isOpen: node.canOpen && open.contains(node.id),
      ),
      if (open.contains(node.id))
        ...treeRows(
          node.children ?? const <OhmyuiTreeNode>[],
          open,
          level: level + 1,
          parent: node.id,
        ),
    ],
  ];
}

/// Nodes above the one with a key, from its parent to the top, or null when the
/// tree does not have it.
List<OhmyuiTreeNode>? _ancestorsOf(List<OhmyuiTreeNode> nodes, Object id) {
  for (final OhmyuiTreeNode node in nodes) {
    if (node.id == id) return <OhmyuiTreeNode>[];
    final List<OhmyuiTreeNode>? above = _ancestorsOf(
      node.children ?? const <OhmyuiTreeNode>[],
      id,
    );
    if (above != null) return above..add(node);
  }
  return null;
}

/// Closed nodes that can open among the ones with the same parent as a [node],
/// this one included.
List<OhmyuiTreeNode> closedSiblings(
  List<OhmyuiTreeNode> nodes,
  OhmyuiTreeNode node,
  Set<Object> open,
) {
  final OhmyuiTreeNode? parent = _ancestorsOf(nodes, node.id)?.firstOrNull;
  return <OhmyuiTreeNode>[
    for (final OhmyuiTreeNode other in parent?.children ?? nodes)
      if (other.canOpen && !open.contains(other.id)) other,
  ];
}

/// State of the checkbox of a [node], from the keys of the [checked] nodes.
TreeCheck treeCheckOf(OhmyuiTreeNode node, Set<Object> checked) {
  if (checked.contains(node.id)) return TreeCheck.checked;
  return node._descendants.any(
        (OhmyuiTreeNode inside) => checked.contains(inside.id),
      )
      ? TreeCheck.mixed
      : TreeCheck.unchecked;
}

/// Keys of the [checked] nodes after a [node] is checked or unchecked with all
/// the ones inside it. A node above it is then checked when all its children
/// are. The disabled nodes keep their state, and do not count for their parent.
Set<Object> toggleTreeCheck(
  List<OhmyuiTreeNode> nodes,
  OhmyuiTreeNode node,
  Set<Object> checked,
) {
  final Set<Object> next = <Object>{...checked};
  void set(Object id, {required bool isOn}) =>
      isOn ? next.add(id) : next.remove(id);

  final bool isOn = treeCheckOf(node, checked) != TreeCheck.checked;
  for (final OhmyuiTreeNode item in <OhmyuiTreeNode>[
    node,
    ...node._descendants,
  ]) {
    if (!item.disabled) set(item.id, isOn: isOn);
  }
  for (final OhmyuiTreeNode parent
      in _ancestorsOf(nodes, node.id) ?? const <OhmyuiTreeNode>[]) {
    final Iterable<OhmyuiTreeNode> children = parent.children!.where(
      (OhmyuiTreeNode child) => !child.disabled,
    );
    set(
      parent.id,
      isOn:
          children.isNotEmpty &&
          children.every((OhmyuiTreeNode child) => next.contains(child.id)),
    );
  }
  return next;
}

/// Row that takes the focus after the arrow that goes into a node: the first
/// child of an open one. It is null when the closed node at [index] opens, in
/// place of the move.
int? treeStepIn(List<TreeRow> rows, int index) {
  final TreeRow row = rows[index];
  if (row.node.canOpen && !row.isOpen) return null;
  final bool hasChild =
      index + 1 < rows.length && rows[index + 1].parent == row.node.id;
  return hasChild ? index + 1 : index;
}

/// Row that takes the focus after the arrow that goes out of a node: its
/// parent. It is null when the open node at [index] closes, in place of the
/// move.
int? treeStepOut(List<TreeRow> rows, int index) {
  final TreeRow row = rows[index];
  if (row.isOpen) return null;
  if (row.parent == null) return index;
  return rows.indexWhere((TreeRow other) => other.node.id == row.parent);
}
