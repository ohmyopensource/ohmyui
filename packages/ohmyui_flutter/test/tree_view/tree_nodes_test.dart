// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_nodes_test.dart
// @description Unit tests of the nodes of a tree: the rows shown, the nodes of
// a level that open together, the checkboxes and the arrows of the keyboard.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/tree_view/tree_nodes.dart';

const OhmyuiTreeNode _main = OhmyuiTreeNode(id: 'main', label: 'main.dart');
const OhmyuiTreeNode _routes = OhmyuiTreeNode(
  id: 'routes',
  label: 'routes.dart',
);
const OhmyuiTreeNode _app = OhmyuiTreeNode(
  id: 'app',
  label: 'app',
  children: <OhmyuiTreeNode>[_main, _routes],
);
const OhmyuiTreeNode _src = OhmyuiTreeNode(
  id: 'src',
  label: 'src',
  children: <OhmyuiTreeNode>[
    _app,
    OhmyuiTreeNode(id: 'styles', label: 'styles.dart'),
  ],
);
const OhmyuiTreeNode _docs = OhmyuiTreeNode(
  id: 'docs',
  label: 'docs',
  hasChildren: true,
);
const OhmyuiTreeNode _readme = OhmyuiTreeNode(id: 'readme', label: 'README.md');
const List<OhmyuiTreeNode> _tree = <OhmyuiTreeNode>[_src, _docs, _readme];

List<Object> _idsOf(Iterable<OhmyuiTreeNode> nodes) => <Object>[
  for (final OhmyuiTreeNode node in nodes) node.id,
];

/// Keys of the rows shown with some nodes open.
List<Object> _shown(Set<Object> open) =>
    _idsOf(treeRows(_tree, open).map((TreeRow row) => row.node));

void main() {
  group('treeRows', () {
    test('should give the top nodes and the children of the open ones', () {
      expect(_shown(<Object>{}), <Object>['src', 'docs', 'readme']);
      expect(_shown(<Object>{'src'}), <Object>[
        'src',
        'app',
        'styles',
        'docs',
        'readme',
      ]);
      // An open node inside a closed one is not shown.
      expect(_shown(<Object>{'app'}), <Object>['src', 'docs', 'readme']);
    });

    test('should give the level and the state of a row', () {
      final List<TreeRow> rows = treeRows(_tree, <Object>{
        'src',
        'docs',
        'readme',
      });
      final TreeRow styles = rows[2];
      expect((styles.level, styles.parent, styles.isOpen), (1, 'src', false));
      final TreeRow docs = rows[3];
      expect((docs.level, docs.parent), (0, null));
      expect((docs.isOpen, docs.isLoading), (true, true));
      // A node without children does not open.
      expect(rows[4].isOpen, isFalse);
    });
  });

  test('should give the closed nodes with the same parent', () {
    expect(_idsOf(closedSiblings(_tree, _readme, <Object>{})), <Object>[
      'src',
      'docs',
    ]);
    expect(_idsOf(closedSiblings(_tree, _src, <Object>{'src'})), <Object>[
      'docs',
    ]);
    expect(_idsOf(closedSiblings(_tree, _app, <Object>{'src'})), <Object>[
      'app',
    ]);
  });

  group('checkboxes', () {
    test('should check a node with the ones inside it', () {
      final Set<Object> all = toggleTreeCheck(_tree, _src, <Object>{});
      expect(all, <Object>{'src', 'app', 'main', 'routes', 'styles'});
      expect(toggleTreeCheck(_tree, _src, all), isEmpty);
    });

    test('should mix and check the parents after their children', () {
      final Set<Object> one = toggleTreeCheck(_tree, _main, <Object>{});
      expect(one, <Object>{'main'});
      expect(treeCheckOf(_app, one), TreeCheck.mixed);
      expect(treeCheckOf(_src, one), TreeCheck.mixed);
      expect(treeCheckOf(_routes, one), TreeCheck.unchecked);
      final Set<Object> both = toggleTreeCheck(_tree, _routes, one);
      expect(both, <Object>{'main', 'routes', 'app'});
      expect(treeCheckOf(_app, both), TreeCheck.checked);
      expect(toggleTreeCheck(_tree, _main, both), <Object>{'routes'});
    });

    test('should leave the disabled nodes as they are', () {
      const OhmyuiTreeNode a = OhmyuiTreeNode(id: 'a', label: 'A');
      const OhmyuiTreeNode all = OhmyuiTreeNode(
        id: 'all',
        label: 'All',
        children: <OhmyuiTreeNode>[
          a,
          OhmyuiTreeNode(id: 'b', label: 'B', disabled: true),
        ],
      );
      const List<OhmyuiTreeNode> tree = <OhmyuiTreeNode>[all];
      final Set<Object> checked = toggleTreeCheck(tree, all, <Object>{});
      expect(checked, <Object>{'all', 'a'});
      expect(toggleTreeCheck(tree, a, checked), isEmpty);
    });
  });

  group('arrows', () {
    final List<TreeRow> rows = treeRows(_tree, <Object>{'src'});

    test('should go into a node, or open it', () {
      expect(treeStepIn(rows, 0), 1);
      expect(treeStepIn(rows, 1), isNull);
      expect(treeStepIn(rows, 3), isNull);
      expect(treeStepIn(rows, 4), 4);
    });

    test('should go out of a node, or close it', () {
      expect(treeStepOut(rows, 0), isNull);
      expect(treeStepOut(rows, 2), 0);
      expect(treeStepOut(rows, 4), 4);
    });
  });
}
