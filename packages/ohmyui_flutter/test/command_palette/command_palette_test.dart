// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_palette_test.dart
// @description Unit tests of OhmyuiCommandPalette: the dialog and its field,
// the groups, the search, the keys, the pages of commands, the shortcut, the
// mouse, the commands that the application changes, the controller, its place
// on the screen, the language, the touch area and the contrast.

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/command_palette/command_panel.dart';
import 'package:ohmyui_flutter/src/command_palette/command_row.dart';

import '../harness.dart';

const OhmyuiCommand _dark = OhmyuiCommand(id: 'dark', label: 'Dark');

const OhmyuiCommand _theme = OhmyuiCommand(
  id: 'theme',
  label: 'Change theme',
  group: 'Settings',
  placeholder: 'Choose a theme…',
  children: <OhmyuiCommand>[
    OhmyuiCommand(id: 'light', label: 'Light'),
    _dark,
  ],
);

const OhmyuiCommand _upload = OhmyuiCommand(
  id: 'upload',
  label: 'Upload a file',
  group: 'Actions',
);

const List<OhmyuiCommand> _commands = <OhmyuiCommand>[
  OhmyuiCommand(
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Pages',
    icon: Icon(OhmyuiIcons.layoutDashboard),
  ),
  OhmyuiCommand(
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    description: 'Booked and passed exams',
    keywords: <String>['grades'],
    shortcut: 'Alt+3',
  ),
  _upload,
  OhmyuiCommand(
    id: 'export',
    label: 'Export grades',
    group: 'Actions',
    disabled: true,
  ),
  _theme,
  OhmyuiCommand(id: 'sign-out', label: 'Sign out'),
];

void main() {
  late List<(OhmyuiCommand, List<OhmyuiCommand>)> chosen;
  late List<String> searches;

  setUp(() {
    chosen = <(OhmyuiCommand, List<OhmyuiCommand>)>[];
    searches = <String>[];
  });

  final Finder field = find.byType(EditableText);

  /// Shows an application with a palette and its button, or changes them.
  Future<void> pumpPalette(
    WidgetTester tester, {
    List<OhmyuiCommand> commands = _commands,
    List<Object> recent = const <Object>[],
    OhmyuiCommandPaletteFilter filter = .contains,
    bool loading = false,
    String? hotkey = 'mod+k',
    bool closeOnSelect = true,
    OhmyuiCommandPaletteController? controller,
    VoidCallback? onOpened,
    VoidCallback? onClosed,
    Brightness brightness = Brightness.light,
    Locale? locale,
  }) async {
    await tester.pumpWidget(
      WidgetsApp(
        color: const Color(0xFFFFFFFF),
        locale: locale,
        supportedLocales: const <Locale>[Locale('en'), Locale('it')],
        pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
            PageRouteBuilder<T>(
              settings: settings,
              pageBuilder: (BuildContext context, _, _) => builder(context),
            ),
        home: OhmyuiTheme(
          brightness: brightness,
          child: Center(
            child: OhmyuiCommandPalette(
              commands: commands,
              recent: recent,
              filter: filter,
              loading: loading,
              hotkey: hotkey,
              closeOnSelect: closeOnSelect,
              controller: controller,
              onSelected: (OhmyuiCommand command, List<OhmyuiCommand> path) =>
                  chosen.add((command, path)),
              onSearchChanged: searches.add,
              onOpened: onOpened,
              onClosed: onClosed,
              trigger: (BuildContext context, VoidCallback open) =>
                  OhmyuiButton(label: 'Search', onPressed: open),
            ),
          ),
        ),
      ),
    );
    // The open palette changes in the frame after the one of the page.
    await tester.pump();
    await tester.pump();
  }

  Future<void> open(WidgetTester tester) async {
    await tester.tap(find.byType(OhmyuiButton));
    await tester.pumpAndSettle();
  }

  Future<void> type(WidgetTester tester, String text) async {
    await tester.enterText(field, text);
    await tester.pump();
  }

  Future<void> press(WidgetTester tester, LogicalKeyboardKey key) async {
    await tester.sendKeyEvent(key);
    await tester.pumpAndSettle();
  }

  /// Confirms with the keyboard.
  Future<void> confirm(WidgetTester tester) async {
    await tester.testTextInput.receiveAction(TextInputAction.go);
    await tester.pumpAndSettle();
  }

  Future<void> pressCtrlK(WidgetTester tester) async {
    await tester.sendKeyDownEvent(LogicalKeyboardKey.controlLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.keyK);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.controlLeft);
    await tester.pumpAndSettle();
  }

  Iterable<CommandRow> rowsOf(WidgetTester tester) =>
      tester.widgetList<CommandRow>(find.byType(CommandRow));

  List<String> labelsOf(WidgetTester tester) => <String>[
    for (final CommandRow row in rowsOf(tester))
      <String>[...row.option.trail, row.option.command.label].join(' / '),
  ];

  String activeOf(WidgetTester tester) =>
      rowsOf(tester)
          .singleWhere((CommandRow row) => row.isActive)
          .option
          .command
          .label;

  testWidgets('should open a dialog with a field that has the focus', (
    WidgetTester tester,
  ) async {
    int opens = 0;
    await pumpPalette(tester, onOpened: () => opens++);
    expect(field, findsNothing);
    await open(tester);
    expect(opens, 1);
    expect(find.semantics.byLabel('Command palette'), findsOne);
    expect(find.semantics.byLabel('Search commands'), findsOne);
    expect(find.text('Type a command or search…'), findsOne);
    expect(tester.widget<EditableText>(field).focusNode.hasFocus, isTrue);
  });

  testWidgets('should show the commands in groups', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    await open(tester);
    expect(labelsOf(tester), <String>[
      'Dashboard',
      'Exams',
      'Upload a file',
      'Export grades',
      'Change theme',
      'Sign out',
    ]);
    for (final String name in <String>['PAGES', 'ACTIONS', 'SETTINGS']) {
      expect(find.text(name), findsOne);
    }
    expect(find.byIcon(OhmyuiIcons.layoutDashboard), findsOne);
    expect(
      find.semantics.byLabel('Dashboard'),
      isSemantics(isButton: true, isSelected: true),
    );
    expect(
      find.semantics.byLabel('Exams, Booked and passed exams, Alt + 3'),
      isSemantics(isEnabled: true, isSelected: false),
    );
    expect(
      find.semantics.byLabel('Export grades'),
      isSemantics(isEnabled: false),
    );
    expect(find.semantics.byLabel('Change theme, more commands'), findsOne);
  });

  testWidgets('should show the recent commands first', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester, recent: <Object>['dark', 'exams', 'missing']);
    await open(tester);
    expect(find.text('RECENT'), findsOne);
    expect(labelsOf(tester).take(3), <String>[
      'Change theme / Dark',
      'Exams',
      'Dashboard',
    ]);
    expect(activeOf(tester), 'Dark');
  });

  testWidgets('should find and order the commands as the user types', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    await open(tester);
    await type(tester, 'grad');
    expect(labelsOf(tester), <String>['Export grades', 'Exams']);
    expect(activeOf(tester), 'Exams');
    const String count = '2 results\nExams, Booked and passed exams, Alt + 3';
    expect(find.semantics.byLabel(count), findsNothing);
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.semantics.byLabel(count), isSemantics(isLiveRegion: true));
    await type(tester, 'xyz');
    expect(find.text('No results for “xyz”'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    await tester.pump();
    expect(labelsOf(tester), hasLength(6));
    expect(searches, <String>['grad', 'xyz', '']);
  });

  testWidgets('should move with the keys and choose', (
    WidgetTester tester,
  ) async {
    final List<String> calls = <String>[];
    await pumpPalette(
      tester,
      commands: <OhmyuiCommand>[
        ..._commands,
        OhmyuiCommand(label: 'Last', onPressed: () => calls.add('last')),
      ],
      onClosed: () => calls.add('closed ${chosen.length}'),
    );
    await open(tester);
    await press(tester, LogicalKeyboardKey.arrowUp);
    expect(activeOf(tester), 'Last');
    await press(tester, LogicalKeyboardKey.arrowDown);
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(activeOf(tester), 'Exams');
    await press(tester, LogicalKeyboardKey.pageDown);
    expect(activeOf(tester), 'Last');
    await press(tester, LogicalKeyboardKey.pageUp);
    expect(activeOf(tester), 'Dashboard');
    await press(tester, LogicalKeyboardKey.arrowUp);
    await confirm(tester);
    expect(field, findsNothing);
    expect(chosen.single.$1.label, 'Last');
    expect(chosen.single.$2, isEmpty);
    expect(calls, <String>['closed 0', 'last']);
  });

  testWidgets('should open a page of commands and go back', (
    WidgetTester tester,
  ) async {
    Future<void> openPage() async {
      await type(tester, 'change theme');
      await confirm(tester);
      expect(labelsOf(tester), <String>['Light', 'Dark']);
    }

    await pumpPalette(tester);
    await open(tester);
    await openPage();
    expect(find.text('Choose a theme…'), findsOne);
    expect(find.semantics.byLabel('Search in Change theme'), findsOne);
    expect(
      find.semantics.byLabel('Change theme\n2 results\nLight'),
      isSemantics(isLiveRegion: true),
    );
    expect(searches, <String>['change theme', '']);

    final List<Future<void> Function()> ways = <Future<void> Function()>[
      () => press(tester, LogicalKeyboardKey.escape),
      () => press(tester, LogicalKeyboardKey.backspace),
      () => tester.binding.handlePopRoute(),
      () => tester.tap(find.byIcon(OhmyuiIcons.chevronLeft)),
    ];
    for (final (int index, Future<void> Function() goBack) in ways.indexed) {
      if (index > 0) await openPage();
      await goBack();
      await tester.pumpAndSettle();
      expect(labelsOf(tester), hasLength(6));
    }
    await press(tester, LogicalKeyboardKey.escape);
    expect(field, findsNothing);
  });

  testWidgets('should choose a command of a page with its path', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    await open(tester);
    await type(tester, 'dark');
    await confirm(tester);
    expect(chosen.single.$1, _dark);
    expect(chosen.single.$2, <OhmyuiCommand>[_theme]);
    // The field is empty the next time.
    expect(searches, <String>['dark', '']);
    await open(tester);
    expect(labelsOf(tester), hasLength(6));
  });

  testWidgets('should leave the keys to a writing system', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester, filter: .none);
    await open(tester);
    tester.testTextInput.updateEditingValue(
      const TextEditingValue(
        text: 'か',
        selection: TextSelection.collapsed(offset: 1),
        composing: TextRange(start: 0, end: 1),
      ),
    );
    await tester.pump();
    await press(tester, LogicalKeyboardKey.arrowDown);
    expect(activeOf(tester), 'Dashboard');
    await press(tester, LogicalKeyboardKey.escape);
    expect(field, findsOne);
  });

  testWidgets('should open and close with the shortcut', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    await pressCtrlK(tester);
    expect(field, findsOne);
    await pressCtrlK(tester);
    expect(field, findsNothing);
    await pumpPalette(tester, hotkey: null);
    await pressCtrlK(tester);
    expect(field, findsNothing);
    await pumpPalette(tester, hotkey: '/');
    await press(tester, LogicalKeyboardKey.slash);
    expect(field, findsOne);
    // In the field it is a character.
    await press(tester, LogicalKeyboardKey.slash);
    expect(field, findsOne);
  });

  testWidgets('should not answer to the shortcut under another page', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    showOhmyuiModal<void>(
      context: tester.element(find.byType(OhmyuiButton)),
      builder: (BuildContext context) => const Text('Body'),
    );
    await tester.pumpAndSettle();
    await pressCtrlK(tester);
    expect(field, findsNothing);
  });

  testWidgets('should follow the mouse and close outside', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester);
    await open(tester);
    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    await mouse.moveTo(tester.getCenter(find.text('Exams')));
    await tester.pump();
    expect(activeOf(tester), 'Exams');
    await mouse.moveTo(tester.getCenter(find.text('Export grades')));
    await tester.pump();
    expect(activeOf(tester), 'Exams');
    await tester.tap(find.text('Export grades'));
    await tester.pumpAndSettle();
    expect(chosen, isEmpty);
    // Also from a page of commands.
    await tester.tap(find.text('Change theme'));
    await tester.pumpAndSettle();
    expect(labelsOf(tester), <String>['Light', 'Dark']);
    await tester.tapAt(const Offset(5, 5));
    await tester.pumpAndSettle();
    expect(field, findsNothing);
  });

  testWidgets('should keep the highlighted command when the list changes', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester, closeOnSelect: false);
    await open(tester);
    await confirm(tester);
    expect(chosen.single.$1.label, 'Dashboard');
    expect(field, findsOne);
    await press(tester, LogicalKeyboardKey.arrowDown);
    await pumpPalette(
      tester,
      closeOnSelect: false,
      recent: <Object>['dashboard'],
    );
    expect(labelsOf(tester), hasLength(7));
    expect(activeOf(tester), 'Exams');
  });

  testWidgets('should show the commands of the application', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester, filter: .none);
    await open(tester);
    await type(tester, 'file');
    expect(labelsOf(tester), hasLength(6));
    await pumpPalette(
      tester,
      filter: .none,
      commands: const <OhmyuiCommand>[],
      loading: true,
    );
    expect(find.text('Loading…'), findsOne);
    await tester.pump(const Duration(milliseconds: 500));
    expect(
      find.semantics.byLabel('Loading…'),
      // The row, and what changed.
      findsExactly(2),
    );
    await pumpPalette(
      tester,
      filter: .none,
      commands: const <OhmyuiCommand>[_upload],
    );
    expect(find.text('Loading…'), findsNothing);
    expect(find.semantics.byLabel('1 result\nUpload a file'), findsOne);
    await pumpPalette(tester, filter: .none, commands: const <OhmyuiCommand>[]);
    await type(tester, '');
    expect(find.text('No commands'), findsOne);
  });

  testWidgets('should follow its controller, and go away with its page', (
    WidgetTester tester,
  ) async {
    final OhmyuiCommandPaletteController controller =
        OhmyuiCommandPaletteController()..open();
    expect(controller.isOpen, isFalse);
    await pumpPalette(tester, controller: controller);
    controller.open();
    await tester.pumpAndSettle();
    expect(controller.isOpen, isTrue);
    expect(field, findsOne);
    controller.close();
    await tester.pumpAndSettle();
    expect(controller.isOpen, isFalse);
    expect(field, findsNothing);
    controller.open();
    await tester.pumpAndSettle();
    await tester.pumpWidget(
      WidgetsApp(
        color: const Color(0xFFFFFFFF),
        pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
            PageRouteBuilder<T>(
              settings: settings,
              pageBuilder: (BuildContext context, _, _) => builder(context),
            ),
        home: const Text('Another page'),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Another page'), findsOne);
    expect(field, findsNothing);
  });

  testWidgets('should be near the top, and above the keyboard of a phone', (
    WidgetTester tester,
  ) async {
    Rect place() => tester.getRect(
      find
          .descendant(
            of: find.byType(CommandPanel),
            matching: find.byType(ClipRRect),
          )
          .first,
    );
    await pumpPalette(tester);
    await open(tester);
    // 12% of the height, and the border.
    expect(place().top, moreOrLessEquals(0.12 * 600 + 1));
    expect(place().width, 640 - 2);
    expect(place().center.dx, 400);

    tester.view
      ..physicalSize = const Size(390, 700) * 3
      ..viewInsets = const FakeViewPadding(bottom: 300 * 3);
    addTearDown(tester.view.reset);
    await tester.pumpAndSettle();
    expect(place().top, 8 + 1);
    expect(place().width, 390 - 16 - 2);
    expect(place().bottom, moreOrLessEquals(700 - 300 - 8 - 1));
  });

  testWidgets('should show the keys on a computer, in the language', (
    WidgetTester tester,
  ) async {
    await pumpPalette(tester, locale: const Locale('it'));
    await open(tester);
    expect(find.semantics.byLabel('Palette dei comandi'), findsOne);
    expect(find.text('Scrivi un comando o cerca…'), findsOne);
    for (final String text in <String>[
      'Muoviti',
      'Invio',
      'Scegli',
      'Esc',
      'Chiudi',
    ]) {
      expect(find.text(text), findsOne);
    }
    await type(tester, 'change theme');
    await confirm(tester);
    expect(find.text('Indietro'), findsOne);
  }, variant: TargetPlatformVariant.only(TargetPlatform.windows));

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpPalette(tester);
      await open(tester);
      // There are no keys to press.
      expect(find.text('Move'), findsNothing);
      await expectLater(tester, meetsGuideline(guideline));
      // With the buttons beside the field.
      await type(tester, 'change theme');
      await confirm(tester);
      await type(tester, 'dark');
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });

  for (final Brightness brightness in Brightness.values) {
    testWidgets('should be readable, ${brightness.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpPalette(tester, brightness: brightness);
      await open(tester);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
