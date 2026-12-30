// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_palette.dart
// @description Use cases of OhmyuiCommandPalette. The search on a server is
// simulated.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the command palette.
final WidgetbookComponent commandPaletteComponent = WidgetbookComponent(
  name: 'CommandPalette',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Recent commands',
      child: const _RecentExample(),
    ),
    WidgetbookUseCase.child(
      name: 'Search on a server',
      child: const _ServerExample(),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiCommandPaletteVariant variant
            in OhmyuiCommandPaletteVariant.values)
          variant.name: OhmyuiCommandPalette(
            commands: _commands,
            hotkey: null,
            variant: variant,
            onSelected: _show,
            trigger: _button,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiCommandPaletteSize size
            in OhmyuiCommandPaletteSize.values)
          size.name: OhmyuiCommandPalette(
            commands: _commands,
            hotkey: null,
            size: size,
            onSelected: _show,
            trigger: _button,
          ),
      }),
    ),
  ],
);

const List<OhmyuiCommand> _commands = <OhmyuiCommand>[
  OhmyuiCommand(
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Pages',
    icon: Icon(OhmyuiIcons.layoutDashboard),
    shortcut: 'Alt+1',
  ),
  OhmyuiCommand(
    id: 'courses',
    label: 'Courses',
    group: 'Pages',
    icon: Icon(OhmyuiIcons.bookOpen),
    keywords: <String>['lessons', 'subjects'],
    shortcut: 'Alt+2',
  ),
  OhmyuiCommand(
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    icon: Icon(OhmyuiIcons.graduationCap),
    description: 'Booked and passed exams',
    keywords: <String>['tests', 'grades'],
    shortcut: 'Alt+3',
  ),
  OhmyuiCommand(
    id: 'calendar',
    label: 'Calendar',
    group: 'Pages',
    icon: Icon(OhmyuiIcons.calendar),
    keywords: <String>['timetable', 'schedule'],
  ),
  OhmyuiCommand(
    id: 'new-message',
    label: 'New message',
    group: 'Actions',
    icon: Icon(OhmyuiIcons.messageSquarePlus),
    keywords: <String>['chat', 'write'],
    shortcut: 'Ctrl+M',
  ),
  OhmyuiCommand(
    id: 'upload',
    label: 'Upload a file',
    group: 'Actions',
    icon: Icon(OhmyuiIcons.upload),
    shortcut: 'Ctrl+U',
  ),
  OhmyuiCommand(
    id: 'book-exam',
    label: 'Book an exam',
    group: 'Actions',
    icon: Icon(OhmyuiIcons.clipboardList),
    description: 'Choose the course and the date',
  ),
  OhmyuiCommand(
    id: 'export-grades',
    label: 'Export grades',
    group: 'Actions',
    icon: Icon(OhmyuiIcons.fileText),
    description: 'Available at the end of the term',
    disabled: true,
  ),
  OhmyuiCommand(
    id: 'theme',
    label: 'Change theme',
    group: 'Settings',
    icon: Icon(OhmyuiIcons.palette),
    keywords: <String>['appearance', 'mode'],
    placeholder: 'Choose a theme…',
    children: <OhmyuiCommand>[
      OhmyuiCommand(
        id: 'theme-light',
        label: 'Light',
        icon: Icon(OhmyuiIcons.sun),
      ),
      OhmyuiCommand(
        id: 'theme-dark',
        label: 'Dark',
        icon: Icon(OhmyuiIcons.moon),
      ),
      OhmyuiCommand(
        id: 'theme-system',
        label: 'System',
        icon: Icon(OhmyuiIcons.monitor),
        description: 'Follow the device',
      ),
    ],
  ),
  OhmyuiCommand(
    id: 'language',
    label: 'Change language',
    group: 'Settings',
    icon: Icon(OhmyuiIcons.languages),
    placeholder: 'Choose a language…',
    children: <OhmyuiCommand>[
      OhmyuiCommand(id: 'language-en', label: 'English'),
      OhmyuiCommand(id: 'language-it', label: 'Italiano'),
    ],
  ),
  OhmyuiCommand(
    id: 'profile',
    label: 'Profile',
    group: 'Account',
    icon: Icon(OhmyuiIcons.user),
  ),
  OhmyuiCommand(
    id: 'sign-out',
    label: 'Sign out',
    group: 'Account',
    icon: Icon(OhmyuiIcons.logOut),
  ),
];

/// Students that a server would search.
const List<String> _students = <String>[
  'Anna Bianchi',
  'Giulia Neri',
  'Luca Gialli',
  'Marco Verdi',
  'Sara Rossi',
];

void _show(OhmyuiCommand command, List<OhmyuiCommand> path) => ohmyuiToast.info(
  <String>[
    for (final OhmyuiCommand step in path) step.label,
    command.label,
  ].join(' / '),
);

Widget _button(BuildContext context, VoidCallback open) =>
    OhmyuiButton(label: 'Search', variant: .outline, onPressed: open);

/// Button with the keys of the shortcut beside it.
Widget _buttonWithKeys(BuildContext context, VoidCallback open) => SizedBox(
  width: 260,
  child: Row(
    spacing: OhmyuiTokens.spacing3,
    children: <Widget>[
      Expanded(
        child: OhmyuiButton(
          label: 'Search…',
          icon: const Icon(OhmyuiIcons.search),
          variant: .outline,
          onPressed: open,
        ),
      ),
      OhmyuiKbd(OhmyuiCommandPalette.hotkeyKeys()),
    ],
  ),
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiCommandPalette(
    commands: _commands,
    recent: context.knobs.boolean(label: 'recent', initialValue: true)
        ? const <Object>['exams', 'theme-dark']
        : const <Object>[],
    recentLimit: context.knobs.int.slider(
      label: 'recentLimit',
      initialValue: 5,
      min: 0,
      max: 5,
    ),
    loading: context.knobs.boolean(label: 'loading'),
    placeholder: context.knobs.string(label: 'placeholder'),
    closeOnSelect: context.knobs.boolean(
      label: 'closeOnSelect',
      initialValue: true,
    ),
    showHints: context.knobs.boolean(label: 'showHints', initialValue: true),
    variant: enumKnob(context, 'variant', OhmyuiCommandPaletteVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiCommandPaletteSize.values,
      initial: OhmyuiCommandPaletteSize.md,
    ),
    onSelected: _show,
    trigger: _buttonWithKeys,
  );
}

/// Palette that keeps the chosen commands, the last one first.
class _RecentExample extends StatefulWidget {
  const _RecentExample();

  @override
  State<_RecentExample> createState() => _RecentExampleState();
}

class _RecentExampleState extends State<_RecentExample> {
  List<Object> _recent = <Object>['calendar'];

  void _remember(OhmyuiCommand command, List<OhmyuiCommand> path) => setState(
    () => _recent = <Object>[
      command.key,
      for (final Object key in _recent)
        if (key != command.key) key,
    ],
  );

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OhmyuiTokens.spacing4,
      children: <Widget>[
        OhmyuiCommandPalette(
          commands: _commands,
          recent: _recent,
          onSelected: _remember,
          trigger: _buttonWithKeys,
        ),
        OhmyuiText('Recent: ${_recent.join(', ')}', variant: .caption),
      ],
    );
  }
}

/// Palette that finds the students as a server does, after a while.
class _ServerExample extends StatefulWidget {
  const _ServerExample();

  @override
  State<_ServerExample> createState() => _ServerExampleState();
}

class _ServerExampleState extends State<_ServerExample> {
  List<String> _found = _students;
  Timer? _search;

  @override
  void dispose() {
    _search?.cancel();
    super.dispose();
  }

  void _find(String text) {
    _search?.cancel();
    final String term = text.trim().toLowerCase();
    setState(() {
      _found = const <String>[];
      _search = Timer(
        const Duration(milliseconds: 600),
        () => setState(() {
          _search = null;
          _found = <String>[
            for (final String name in _students)
              if (name.toLowerCase().contains(term)) name,
          ];
        }),
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 200,
      child: OhmyuiCommandPalette(
        commands: <OhmyuiCommand>[
          for (final String name in _found)
            OhmyuiCommand(label: name, icon: const Icon(OhmyuiIcons.user)),
        ],
        filter: .none,
        loading: _search != null,
        hotkey: null,
        placeholder: 'Name of the student…',
        semanticLabel: 'Students',
        onSearchChanged: _find,
        onSelected: _show,
        trigger: (BuildContext context, VoidCallback open) =>
            OhmyuiButton(label: 'Find a student', onPressed: open),
      ),
    );
  }
}
