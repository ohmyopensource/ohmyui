// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list.dart
// @description Use cases of OhmyuiList.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the list.
final WidgetbookComponent listComponent = WidgetbookComponent(
  name: 'List',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 360, <String, Widget>{
        for (final OhmyuiListVariant variant in OhmyuiListVariant.values)
          variant.name: _Choice(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 360, <String, Widget>{
        for (final OhmyuiListSize size in OhmyuiListSize.values)
          size.name: _Choice(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Appearances',
      child: Showcase(width: 360, <String, Widget>{
        for (final OhmyuiListAppearance appearance
            in OhmyuiListAppearance.values)
          appearance.name: _Choice(appearance: appearance),
        'framed': const _Choice(framed: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Links and buttons',
      child: SizedBox(
        width: 400,
        child: OhmyuiList(
          current: 'exams',
          framed: true,
          items: <OhmyuiListItem>[
            const OhmyuiListItem(
              id: 'exams',
              title: 'Exams',
              description: 'The page that is open',
              icon: Icon(OhmyuiIcons.graduationCap),
              href: '/exams',
            ),
            const OhmyuiListItem(
              id: 'messages',
              title: 'Messages',
              badge: '3',
              icon: Icon(OhmyuiIcons.mail),
              href: '/messages',
            ),
            const OhmyuiListItem(
              id: 'fees',
              title: 'Fees',
              icon: Icon(OhmyuiIcons.wallet),
              href: '/fees',
              disabled: true,
            ),
            OhmyuiListItem(
              id: 'exit',
              title: 'Sign out',
              icon: const Icon(OhmyuiIcons.logOut),
              onPressed: () => ohmyuiToast.show('Signed out'),
            ),
          ],
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: Showcase(width: 360, <String, Widget>{
        'loading': const OhmyuiList(items: <OhmyuiListItem>[], loading: true),
        'empty': const OhmyuiList(items: <OhmyuiListItem>[]),
        'other empty state': OhmyuiList(
          items: const <OhmyuiListItem>[],
          empty: OhmyuiEmptyState(
            title: 'No teacher',
            size: .sm,
            actions: <Widget>[
              OhmyuiButton(
                label: 'Add one',
                size: .sm,
                onPressed: () => ohmyuiToast.show('Added'),
              ),
            ],
          ),
        ),
      }),
    ),
  ],
);

const List<OhmyuiListItem> _people = <OhmyuiListItem>[
  OhmyuiListItem(
    id: 'ada',
    title: 'Ada Lovelace',
    description: 'Can we talk about the program of the exam?',
    meta: '9:30',
    badge: '2',
    avatar: OhmyuiListItemAvatar(status: .online),
  ),
  OhmyuiListItem(
    id: 'alan',
    title: 'Alan Turing',
    description: 'The machine stopped.',
    meta: '8:15',
    avatar: OhmyuiListItemAvatar(status: .away),
  ),
  OhmyuiListItem(
    id: 'grace',
    title: 'Grace Hopper',
    description: 'I found a bug.',
    meta: 'Yesterday',
    avatar: OhmyuiListItemAvatar(),
    disabled: true,
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 480,
    child: _Choice(
      multiple: context.knobs.boolean(label: 'multiple', initialValue: true),
      loading: context.knobs.boolean(label: 'loading'),
      framed: context.knobs.boolean(label: 'framed'),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiListAppearance.values,
        initial: OhmyuiListAppearance.divided,
      ),
      variant: enumKnob(context, 'variant', OhmyuiListVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiListSize.values,
        initial: OhmyuiListSize.md,
      ),
    ),
  );
}

/// List to choose from that keeps the chosen rows.
class _Choice extends StatefulWidget {
  const _Choice({
    this.multiple = true,
    this.loading = false,
    this.framed = false,
    this.appearance = OhmyuiListAppearance.divided,
    this.variant = OhmyuiListVariant.primary,
    this.size = OhmyuiListSize.md,
  });

  final bool multiple;
  final bool loading;
  final bool framed;
  final OhmyuiListAppearance appearance;
  final OhmyuiListVariant variant;
  final OhmyuiListSize size;

  @override
  State<_Choice> createState() => _ChoiceState();
}

class _ChoiceState extends State<_Choice> {
  Set<Object> _selection = <Object>{'ada'};

  @override
  Widget build(BuildContext context) => OhmyuiList(
    items: _people,
    selection: _selection,
    multiple: widget.multiple,
    loading: widget.loading,
    framed: widget.framed,
    appearance: widget.appearance,
    variant: widget.variant,
    size: widget.size,
    semanticLabel: 'Conversations',
    onSelectionChanged: (Set<Object> selection) =>
        setState(() => _selection = selection),
  );
}
