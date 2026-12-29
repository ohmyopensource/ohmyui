// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_view_test.dart
// @description Unit tests of OhmyuiTreeView: the nodes that open, the choice of
// one or more of them, the keyboard, the children that load, what screen
// readers read, the touch area on Android and iOS, and the contrast in both
// themes.

import 'dart:ui' show CheckedState;

import 'package:flutter/semantics.dart' show SemanticsNode;
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<OhmyuiTreeNode> _files = <OhmyuiTreeNode>[
  OhmyuiTreeNode(
    id: 'src',
    label: 'src',
    children: <OhmyuiTreeNode>[
      OhmyuiTreeNode(
        id: 'app',
        label: 'app',
        children: <OhmyuiTreeNode>[
          OhmyuiTreeNode(id: 'main', label: 'main.dart'),
          OhmyuiTreeNode(id: 'routes', label: 'routes.dart'),
        ],
      ),
      OhmyuiTreeNode(id: 'styles', label: 'styles.dart'),
    ],
  ),
  OhmyuiTreeNode(id: 'docs', label: 'docs', hasChildren: true),
  OhmyuiTreeNode(id: 'old', label: 'old.md', disabled: true),
  OhmyuiTreeNode(id: 'readme', label: 'README.md', description: '5 KB'),
];

/// Application that keeps the open and the chosen nodes, and writes what
/// happens in [events].
class _App extends StatefulWidget {
  const _App({
    super.key,
    this.nodes = _files,
    this.open = const <Object>{},
    this.chosen = const <Object>{},
    this.isSelectable = false,
    this.multiple = false,
    this.expandOnPress = true,
    this.variant = OhmyuiTreeViewVariant.primary,
    this.size = OhmyuiTreeViewSize.md,
    this.events,
  });

  final List<OhmyuiTreeNode> nodes;
  final Set<Object> open;
  final Set<Object> chosen;
  final bool isSelectable;
  final bool multiple;
  final bool expandOnPress;
  final OhmyuiTreeViewVariant variant;
  final OhmyuiTreeViewSize size;
  final List<String>? events;

  @override
  State<_App> createState() => _AppState();
}

class _AppState extends State<_App> {
  late Set<Object> open = widget.open;
  late Set<Object> chosen = widget.chosen;

  @override
  Widget build(BuildContext context) => OhmyuiTreeView(
    semanticLabel: 'Files',
    nodes: widget.nodes,
    expanded: open,
    selection: chosen,
    multiple: widget.multiple,
    expandOnPress: widget.expandOnPress,
    variant: widget.variant,
    size: widget.size,
    onExpandedChanged: (Set<Object> next) => setState(() => open = next),
    onSelectionChanged: widget.isSelectable
        ? (Set<Object> next) => setState(() => chosen = next)
        : null,
    onActivated: (OhmyuiTreeNode node) => widget.events?.add('${node.id}'),
    onLoadChildren: (OhmyuiTreeNode node) =>
        widget.events?.add('load ${node.id}'),
  );
}

void main() {
  late List<String> events;
  setUp(() => events = <String>[]);

  _AppState stateOf(WidgetTester tester) =>
      tester.state<_AppState>(find.byType(_App));

  Future<void> tap(WidgetTester tester, FinderBase<Element> finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  Future<void> press(
    WidgetTester tester,
    LogicalKeyboardKey key, {
    String? character,
  }) async {
    await tester.sendKeyEvent(key, character: character);
    await tester.pumpAndSettle();
  }

  /// Shows a tree between two controls, and moves the focus to it.
  Future<FocusNode> pumpAndFocus(WidgetTester tester, Widget tree) async {
    final FocusNode after = FocusNode();
    addTearDown(after.dispose);
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
          tree,
          Focus(focusNode: after, child: const SizedBox(width: 9, height: 9)),
        ],
      ),
    );
    await press(tester, LogicalKeyboardKey.tab);
    return after;
  }

  void expectFocusOn(String label) => expect(
    find.semantics.byLabel(label),
    isSemantics(isFocused: true),
    reason: label,
  );

  testWidgets('should open and close the nodes', (WidgetTester tester) async {
    await pumpInApp(tester, _App(events: events));
    expect(find.text('app'), findsNothing);
    await tap(tester, find.text('src'));
    expect(find.text('app'), findsOne);
    expect(find.text('main.dart'), findsNothing);
    // The arrow opens a node, and does nothing else.
    await tap(tester, find.byIcon(OhmyuiIcons.chevronRight).at(1));
    expect(find.text('main.dart'), findsOne);
    await tap(tester, find.text('main.dart'));
    await tap(tester, find.text('src'));
    expect(find.text('app'), findsNothing);
    expect(events, <String>['src', 'main', 'src']);
    expect(stateOf(tester).open, <Object>{'app'});
  });

  testWidgets('should change the icon of an open node', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const _App(
        nodes: <OhmyuiTreeNode>[
          OhmyuiTreeNode(
            id: 'src',
            label: 'src',
            icon: Icon(OhmyuiIcons.folder),
            openIcon: Icon(OhmyuiIcons.folderOpen),
            children: <OhmyuiTreeNode>[OhmyuiTreeNode(id: 'a', label: 'a')],
          ),
        ],
      ),
    );
    expect(find.byIcon(OhmyuiIcons.folder), findsOne);
    await tap(tester, find.text('src'));
    expect(find.byIcon(OhmyuiIcons.folder), findsNothing);
    expect(find.byIcon(OhmyuiIcons.folderOpen), findsOne);
  });

  testWidgets('should choose one node', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      _App(isSelectable: true, expandOnPress: false, events: events),
    );
    await tap(tester, find.text('src'));
    expect(stateOf(tester).chosen, <Object>{'src'});
    expect(stateOf(tester).open, isEmpty);
    await tap(tester, find.byIcon(OhmyuiIcons.chevronRight).first);
    expect(stateOf(tester).chosen, <Object>{'src'});
    expect(stateOf(tester).open, <Object>{'src'});
    await tap(tester, find.text('old.md'));
    await tap(tester, find.text('styles.dart'));
    expect(stateOf(tester).chosen, <Object>{'styles'});
    expect(events, <String>['src', 'styles']);
  });

  testWidgets('should check the nodes with the ones inside them', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const _App(
        open: <Object>{'src', 'app'},
        isSelectable: true,
        multiple: true,
      ),
    );
    await tap(tester, find.text('main.dart'));
    expect(stateOf(tester).chosen, <Object>{'main'});
    expect(find.byIcon(OhmyuiIcons.check), findsOne);
    expect(find.byIcon(OhmyuiIcons.minus), findsNWidgets(2));
    await tap(tester, find.text('app'));
    expect(stateOf(tester).chosen, <Object>{'app', 'main', 'routes'});
    await tap(tester, find.text('styles.dart'));
    expect(find.byIcon(OhmyuiIcons.check), findsNWidgets(5));
    // A tap checks a node, and does not close it.
    await tap(tester, find.text('src'));
    expect(stateOf(tester).chosen, isEmpty);
    expect(find.text('main.dart'), findsOne);
  });

  testWidgets('should move, open and close with the keyboard', (
    WidgetTester tester,
  ) async {
    final FocusNode after = await pumpAndFocus(tester, _App(events: events));
    expectFocusOn('src');
    await press(tester, LogicalKeyboardKey.arrowRight);
    expectFocusOn('src');
    await press(tester, LogicalKeyboardKey.arrowRight);
    expectFocusOn('app');
    await press(tester, LogicalKeyboardKey.arrowDown);
    expectFocusOn('styles.dart');
    await press(tester, LogicalKeyboardKey.enter);
    await press(tester, LogicalKeyboardKey.arrowLeft);
    expectFocusOn('src');
    await press(tester, LogicalKeyboardKey.arrowLeft);
    expect(find.text('app'), findsNothing);
    await press(tester, LogicalKeyboardKey.arrowUp);
    expectFocusOn('src');
    await press(tester, LogicalKeyboardKey.end);
    expectFocusOn('README.md, 5 KB');
    await press(tester, LogicalKeyboardKey.home);
    // A disabled node takes the focus too, but it is not activated.
    await press(tester, LogicalKeyboardKey.keyO, character: 'o');
    expectFocusOn('old.md');
    await press(tester, LogicalKeyboardKey.enter);
    expect(events, <String>['styles']);
    await press(tester, LogicalKeyboardKey.tab);
    expect(after.hasPrimaryFocus, isTrue);
  });

  testWidgets('should choose with the space, and open a level with *', (
    WidgetTester tester,
  ) async {
    await pumpAndFocus(
      tester,
      _App(
        nodes: _files.sublist(0, 1),
        open: const <Object>{'src'},
        chosen: const <Object>{'app'},
        isSelectable: true,
        events: events,
      ),
    );
    // The Tab key goes to the chosen node.
    expectFocusOn('app');
    await press(tester, LogicalKeyboardKey.digit8, character: '*');
    expect(stateOf(tester).open, <Object>{'src', 'app'});
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.space);
    expect(stateOf(tester).chosen, <Object>{'main'});
    expect(events, isEmpty);
  });

  testWidgets('should load the children of a node that opens', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, _App(events: events));
    await tester.tap(find.text('docs'));
    await tester.pump();
    expect(events, <String>['load docs', 'docs']);
    expect(find.byType(OhmyuiSpinner), findsOne);
    expect(
      find.semantics.byLabel('docs'),
      isSemantics(value: 'Loading docs', isLiveRegion: true),
    );
    await pumpInApp(
      tester,
      _App(
        nodes: const <OhmyuiTreeNode>[
          OhmyuiTreeNode(
            id: 'docs',
            label: 'docs',
            hasChildren: true,
            children: <OhmyuiTreeNode>[
              OhmyuiTreeNode(id: 'guide', label: 'guide.md'),
            ],
          ),
        ],
        events: events,
      ),
    );
    expect(find.byType(OhmyuiSpinner), findsNothing);
    expect(find.text('guide.md'), findsOne);
  });

  testWidgets('should tell screen readers the state of the nodes', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const _App(chosen: <Object>{'docs'}));
    expect(find.semantics.byLabel('Files'), findsOne);
    expect(
      find.semantics.byLabel('src'),
      isSemantics(isButton: true, hasExpandedState: true, isExpanded: false),
    );
    expect(
      find.semantics.byLabel('README.md, 5 KB'),
      isSemantics(hasExpandedState: false, hasSelectedState: false),
    );
    expect(
      find.semantics.byLabel('old.md'),
      isSemantics(isEnabled: false, isFocusable: true, hasTapAction: false),
    );

    await pumpInApp(
      tester,
      const _App(
        key: ValueKey<String>('checks'),
        open: <Object>{'src'},
        chosen: <Object>{'styles'},
        isSelectable: true,
        multiple: true,
      ),
    );
    expect(
      find.semantics.byPredicate(
        (SemanticsNode node) =>
            node.label == 'src' &&
            node.flagsCollection.isChecked == CheckedState.mixed,
      ),
      findsOne,
    );
    expect(
      find.semantics.byLabel('styles.dart'),
      isSemantics(hasCheckedState: true, isChecked: true),
    );
  });

  testWidgets('should say that there are no nodes', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const _App(nodes: <OhmyuiTreeNode>[]));
    expect(find.text('No items'), findsOne);
    await pumpInApp(
      tester,
      const OhmyuiTreeView(
        nodes: <OhmyuiTreeNode>[],
        empty: Text('No file'),
        onExpandedChanged: null,
      ),
    );
    expect(find.text('No items'), findsNothing);
    expect(find.text('No file'), findsOne);
  });

  for (final MapEntry<TargetPlatform, AccessibilityGuideline>(
        key: TargetPlatform platform,
        value: AccessibilityGuideline guideline,
      )
      in touchGuidelines.entries) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final bool multiple in <bool>[false, true]) {
        await pumpInApp(
          tester,
          _App(
            key: ValueKey<bool>(multiple),
            open: const <Object>{'src'},
            isSelectable: true,
            multiple: multiple,
            size: OhmyuiTreeViewSize.sm,
          ),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable in the ${brightness.name} theme', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiTreeViewVariant variant
          in OhmyuiTreeViewVariant.values) {
        await pumpInApp(
          tester,
          _App(
            nodes: _files.sublist(0, 2),
            open: const <Object>{'src'},
            chosen: const <Object>{'styles'},
            isSelectable: true,
            variant: variant,
          ),
          brightness: brightness,
        );
        await expectLater(tester, meetsGuideline(textContrastGuideline));
      }
      handle.dispose();
    });
  }
}
