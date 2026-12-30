// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tabs.dart
// @description Use cases of OhmyuiTabs.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the tabs.
final WidgetbookComponent tabsComponent = WidgetbookComponent(
  name: 'Tabs',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Styles',
      child: Showcase(<String, Widget>{
        for (final OhmyuiTabStyle style in OhmyuiTabStyle.values)
          style.name: _Example(style: style),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiTabVariant variant in OhmyuiTabVariant.values)
          variant.name: _Example(style: .pill, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiTabSize size in OhmyuiTabSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Full width',
      child: Showcase(<String, Widget>{
        for (final OhmyuiTabStyle style in OhmyuiTabStyle.values)
          style.name: _Example(style: style, fullWidth: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Vertical',
      child: Showcase(width: 200, <String, Widget>{
        for (final OhmyuiTabStyle style in OhmyuiTabStyle.values)
          style.name: _Example(style: style, vertical: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Scroll',
      child: _Example(
        activeTab: '10',
        tabs: <OhmyuiTab>[
          for (int session = 1; session <= 20; session++)
            OhmyuiTab(id: '$session', label: 'Session $session'),
        ],
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    style: enumKnob(context, 'tabStyle', OhmyuiTabStyle.values),
    variant: enumKnob(context, 'variant', OhmyuiTabVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiTabSize.values,
      initial: OhmyuiTabSize.md,
    ),
    fullWidth: context.knobs.boolean(label: 'fullWidth'),
    vertical: context.knobs.boolean(label: 'vertical'),
  );
}

const List<OhmyuiTab> _tabs = <OhmyuiTab>[
  OhmyuiTab(id: 'home', label: 'Home', icon: Icon(OhmyuiIcons.house)),
  OhmyuiTab(
    id: 'exams',
    label: 'Exams',
    icon: Icon(OhmyuiIcons.bookOpen),
    badge: '3',
  ),
  OhmyuiTab(id: 'fees', label: 'Fees', disabled: true),
  OhmyuiTab(id: 'news', label: 'News'),
];

/// Tabs that keep the active one.
class _Example extends StatefulWidget {
  const _Example({
    this.tabs = _tabs,
    this.activeTab = 'home',
    this.style = OhmyuiTabStyle.line,
    this.variant = OhmyuiTabVariant.primary,
    this.size = OhmyuiTabSize.md,
    this.fullWidth = false,
    this.vertical = false,
  });

  final List<OhmyuiTab> tabs;
  final String activeTab;
  final OhmyuiTabStyle style;
  final OhmyuiTabVariant variant;
  final OhmyuiTabSize size;
  final bool fullWidth;
  final bool vertical;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late String _activeTab = widget.activeTab;

  @override
  Widget build(BuildContext context) {
    return OhmyuiTabs(
      tabs: widget.tabs,
      activeTab: _activeTab,
      tabStyle: widget.style,
      variant: widget.variant,
      size: widget.size,
      fullWidth: widget.fullWidth,
      vertical: widget.vertical,
      onChanged: (String id) => setState(() => _activeTab = id),
    );
  }
}
