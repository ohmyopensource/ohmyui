// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tree_view.dart
// @description Use cases of OhmyuiTreeView.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the tree.
final WidgetbookComponent treeViewComponent = WidgetbookComponent(
  name: 'TreeView',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiTreeViewVariant variant
            in OhmyuiTreeViewVariant.values)
          variant.name: _Example.courses(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 340, <String, Widget>{
        for (final OhmyuiTreeViewSize size in OhmyuiTreeViewSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Selection',
      child: const Showcase(width: 340, <String, Widget>{
        'none': _Example(isSelectable: false),
        'single': _Example(),
        'single, opened by the arrow': _Example(expandOnPress: false),
        'multiple': _Example.courses(),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Loading on demand',
      child: const SizedBox(width: 340, child: _LazyExample()),
    ),
  ],
);

const Icon _folder = Icon(OhmyuiIcons.folder);
const Icon _openFolder = Icon(OhmyuiIcons.folderOpen);
const Icon _code = Icon(OhmyuiIcons.fileCode);

const List<OhmyuiTreeNode> _files = <OhmyuiTreeNode>[
  OhmyuiTreeNode(
    id: 'lib',
    label: 'lib',
    icon: _folder,
    openIcon: _openFolder,
    children: <OhmyuiTreeNode>[
      OhmyuiTreeNode(
        id: 'students',
        label: 'students',
        icon: _folder,
        openIcon: _openFolder,
        children: <OhmyuiTreeNode>[
          OhmyuiTreeNode(
            id: 'student-card',
            label: 'student_card.dart',
            icon: _code,
            description: '1.2 KB',
          ),
          OhmyuiTreeNode(
            id: 'student-page',
            label: 'student_page.dart',
            icon: _code,
            description: '640 B',
          ),
        ],
      ),
      OhmyuiTreeNode(
        id: 'main',
        label: 'main.dart',
        icon: _code,
        description: '310 B',
      ),
    ],
  ),
  OhmyuiTreeNode(
    id: 'readme',
    label: 'README.md',
    icon: Icon(OhmyuiIcons.fileText),
    description: '5 KB',
  ),
];

const List<OhmyuiTreeNode> _courses = <OhmyuiTreeNode>[
  OhmyuiTreeNode(
    id: 'cs',
    label: 'Computer Science',
    children: <OhmyuiTreeNode>[
      OhmyuiTreeNode(
        id: 'cs-1',
        label: 'First year',
        children: <OhmyuiTreeNode>[
          OhmyuiTreeNode(id: 'programming', label: 'Programming'),
          OhmyuiTreeNode(id: 'calculus', label: 'Calculus'),
        ],
      ),
      OhmyuiTreeNode(
        id: 'thesis',
        label: 'Thesis (not open yet)',
        disabled: true,
      ),
    ],
  ),
  OhmyuiTreeNode(
    id: 'math',
    label: 'Mathematics',
    children: <OhmyuiTreeNode>[OhmyuiTreeNode(id: 'algebra', label: 'Algebra')],
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 340,
    child: _Example(
      variant: enumKnob(context, 'variant', OhmyuiTreeViewVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiTreeViewSize.values,
        initial: OhmyuiTreeViewSize.md,
      ),
      multiple: context.knobs.boolean(label: 'multiple'),
      expandOnPress: context.knobs.boolean(
        label: 'expandOnPress',
        initialValue: true,
      ),
      guides: context.knobs.boolean(label: 'guides', initialValue: true),
    ),
  );
}

/// Tree that keeps the open and the chosen nodes.
class _Example extends StatefulWidget {
  const _Example({
    this.isSelectable = true,
    this.multiple = false,
    this.expandOnPress = true,
    this.guides = true,
    this.variant = OhmyuiTreeViewVariant.primary,
    this.size = OhmyuiTreeViewSize.md,
  }) : nodes = _files,
       expanded = const <Object>{'lib', 'students'},
       selection = const <Object>{'student-card'};

  /// Courses with checkboxes.
  const _Example.courses({this.variant = OhmyuiTreeViewVariant.primary})
    : isSelectable = true,
      multiple = true,
      expandOnPress = true,
      guides = true,
      size = OhmyuiTreeViewSize.md,
      nodes = _courses,
      expanded = const <Object>{'cs', 'cs-1'},
      selection = const <Object>{'programming'};

  final List<OhmyuiTreeNode> nodes;
  final Set<Object> expanded;
  final Set<Object> selection;
  final bool isSelectable;
  final bool multiple;
  final bool expandOnPress;
  final bool guides;
  final OhmyuiTreeViewVariant variant;
  final OhmyuiTreeViewSize size;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late Set<Object> _expanded = widget.expanded;
  late Set<Object> _selection = widget.selection;

  @override
  Widget build(BuildContext context) => OhmyuiTreeView(
    semanticLabel: 'Example',
    nodes: widget.nodes,
    expanded: _expanded,
    selection: _selection,
    multiple: widget.multiple,
    expandOnPress: widget.expandOnPress,
    guides: widget.guides,
    variant: widget.variant,
    size: widget.size,
    onExpandedChanged: (Set<Object> expanded) =>
        setState(() => _expanded = expanded),
    onSelectionChanged: widget.isSelectable
        ? (Set<Object> selection) => setState(() => _selection = selection)
        : null,
  );
}

/// Tree whose nodes load their children in a second and a half.
class _LazyExample extends StatefulWidget {
  const _LazyExample();

  @override
  State<_LazyExample> createState() => _LazyExampleState();
}

class _LazyExampleState extends State<_LazyExample> {
  static const List<String> _departments = <String>[
    'Engineering',
    'Humanities',
    'Medicine',
  ];

  Set<Object> _expanded = const <Object>{};
  final Set<Object> _loaded = <Object>{};

  void _load(OhmyuiTreeNode node) {
    Timer(const Duration(milliseconds: 1500), () {
      if (mounted) setState(() => _loaded.add(node.id));
    });
  }

  @override
  Widget build(BuildContext context) => OhmyuiTreeView(
    semanticLabel: 'Departments',
    nodes: <OhmyuiTreeNode>[
      for (final String name in _departments)
        OhmyuiTreeNode(
          id: name,
          label: name,
          icon: const Icon(OhmyuiIcons.graduationCap),
          hasChildren: true,
          children: !_loaded.contains(name)
              ? null
              : <OhmyuiTreeNode>[
                  for (final String level in <String>['Bachelor', 'Master'])
                    OhmyuiTreeNode(
                      id: '$name $level',
                      label: '$level in $name',
                      icon: const Icon(OhmyuiIcons.bookOpen),
                    ),
                ],
        ),
    ],
    expanded: _expanded,
    onExpandedChanged: (Set<Object> expanded) =>
        setState(() => _expanded = expanded),
    onLoadChildren: _load,
  );
}
