// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_composer_test.dart
// @description Unit tests of OhmyuiChatComposer: the message that is sent, the
// keys, the reply and the edit, the files, the limit, the lines, who is writing,
// the drop, the language and the touch area.

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const OhmyuiChatReply _reply = OhmyuiChatReply(author: 'Anna', text: 'Where?');

const List<OhmyuiChatComposerAttachment> _attachments =
    <OhmyuiChatComposerAttachment>[
      OhmyuiChatComposerAttachment(
        file: OhmyuiFile(name: 'notes.pdf', size: 2500000),
      ),
      OhmyuiChatComposerAttachment(
        file: OhmyuiFile(name: 'map.png', size: 1000),
        status: OhmyuiFileUploadStatus.error,
      ),
    ];

void main() {
  late List<OhmyuiChatComposerMessage> sent;

  setUp(() => sent = <OhmyuiChatComposerMessage>[]);

  final Finder field = find.byType(EditableText);
  final Finder sendButton = find.byIcon(OhmyuiIcons.sendHorizontal);

  String textIn(WidgetTester tester) =>
      tester.widget<EditableText>(field).controller.text;

  Future<void> write(WidgetTester tester, String text) async {
    await tester.enterText(field, text);
    await tester.pump();
  }

  testWidgets('should send the message and empty', (WidgetTester tester) async {
    final List<String> texts = <String>[];
    await pumpInApp(
      tester,
      OhmyuiChatComposer(onSent: sent.add, onChanged: texts.add),
    );
    expect(
      find.semantics.byLabel('Send'),
      isSemantics(isButton: true, isEnabled: false),
    );
    expect(find.text('Write a message'), findsOne);
    await write(tester, ' Hello \n');
    await tester.tap(sendButton);
    await tester.pump();
    expect(sent.single.text, 'Hello');
    expect(textIn(tester), '');
    expect(texts, <String>[' Hello \n', '']);
    await tester.tap(sendButton);
    expect(sent, hasLength(1));
  });

  testWidgets('should send with Enter, and with Ctrl', (
    WidgetTester tester,
  ) async {
    Future<void> press(
      LogicalKeyboardKey key, {
      LogicalKeyboardKey? holding,
    }) async {
      if (holding != null) await tester.sendKeyDownEvent(holding);
      await tester.sendKeyEvent(key);
      if (holding != null) await tester.sendKeyUpEvent(holding);
      await tester.pump();
    }

    await pumpInApp(tester, OhmyuiChatComposer(onSent: sent.add));
    await write(tester, 'Hello');
    await press(.enter, holding: .shiftLeft);
    expect(sent, isEmpty);
    await press(.enter);
    expect(sent.single.text, 'Hello');

    await pumpInApp(
      tester,
      OhmyuiChatComposer(sendOnEnter: false, onSent: sent.add),
    );
    await write(tester, 'Bye');
    await press(.enter);
    expect(sent, hasLength(1));
    await press(.enter, holding: .controlLeft);
    expect(sent.last.text, 'Bye');
  }, variant: TargetPlatformVariant.only(TargetPlatform.windows));

  testWidgets('should start a new line with the keyboard of a phone', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, OhmyuiChatComposer(onSent: sent.add));
    await write(tester, 'Hello');
    await tester.sendKeyEvent(.enter);
    expect(sent, isEmpty);
    await pumpInApp(
      tester,
      OhmyuiChatComposer(sendOnEnter: true, onSent: sent.add),
    );
    await write(tester, 'Hello you');
    await tester.testTextInput.receiveAction(TextInputAction.send);
    expect(sent.single.text, 'Hello you');
  });

  testWidgets('should show the reply, and cancel it', (
    WidgetTester tester,
  ) async {
    int cancels = 0;
    await pumpInApp(
      tester,
      OhmyuiChatComposer(
        replyTo: _reply,
        onSent: sent.add,
        onCancelled: () => cancels++,
      ),
    );
    expect(find.semantics.byLabel('Reply to Anna\nWhere?'), findsOne);
    expect(find.semantics.byLabel('Cancel the reply'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.x));
    expect(cancels, 1);
    await write(tester, 'Hello');
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    expect(cancels, 2);
    await pumpInApp(
      tester,
      OhmyuiChatComposer(replyTo: _reply, onSent: sent.add),
    );
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
  });

  testWidgets('should edit a message', (WidgetTester tester) async {
    await pumpInApp(tester, OhmyuiChatComposer(onSent: sent.add));
    await pumpInApp(
      tester,
      OhmyuiChatComposer(value: 'Hello', editing: true, onSent: sent.add),
    );
    await tester.pump();
    expect(textIn(tester), 'Hello');
    expect(find.text('Edit message'), findsOne);
    expect(find.semantics.byLabel('Save'), isSemantics(isEnabled: true));
  });

  testWidgets('should take the accepted files', (WidgetTester tester) async {
    final List<String> added = <String>[];
    Future<void> pick({
      List<String> accept = const <String>[],
      bool multiple = true,
    }) async {
      added.clear();
      await pumpInApp(
        tester,
        OhmyuiChatComposer(
          accept: accept,
          multiple: multiple,
          pickFiles: () async => const <OhmyuiFile>[
            OhmyuiFile(name: 'map.png', size: 1000),
            OhmyuiFile(name: 'notes.pdf', size: 1000),
          ],
          onSent: sent.add,
          onFilesAdded: (List<OhmyuiFile> files) =>
              added.addAll(files.map((OhmyuiFile file) => file.name)),
        ),
      );
      await tester.tap(find.byIcon(OhmyuiIcons.paperclip));
      await tester.pump();
    }

    await pick();
    expect(added, <String>['map.png', 'notes.pdf']);
    await pick(accept: <String>['.pdf']);
    expect(added, <String>['notes.pdf']);
    await pick(multiple: false);
    expect(added, <String>['map.png']);
    await pumpInApp(tester, OhmyuiChatComposer(onSent: sent.add));
    expect(find.byIcon(OhmyuiIcons.paperclip), findsNothing);
  });

  testWidgets('should show the files and remove them', (
    WidgetTester tester,
  ) async {
    final List<(String, int)> removed = <(String, int)>[];
    await pumpInApp(
      tester,
      OhmyuiChatComposer(
        attachments: _attachments,
        onSent: sent.add,
        onAttachmentRemoved: (
          OhmyuiChatComposerAttachment attachment,
          int index,
        ) => removed.add((attachment.file.name, index)),
      ),
    );
    expect(find.semantics.byLabel('notes.pdf, 2.5 MB'), findsOne);
    expect(find.semantics.byLabel('map.png, Upload failed'), findsOne);
    expect(find.semantics.byLabel('Remove map.png'), findsOne);
    await tester.tap(find.byIcon(OhmyuiIcons.x).last);
    expect(removed, <(String, int)>[('map.png', 1)]);
    // A message can have only files.
    await tester.tap(sendButton);
    expect(sent.single.text, '');
    expect(sent.single.attachments, _attachments);
  });

  testWidgets('should wait for the uploads', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      OhmyuiChatComposer(
        attachments: const <OhmyuiChatComposerAttachment>[
          OhmyuiChatComposerAttachment(
            file: OhmyuiFile(name: 'notes.pdf', size: 2500000),
            status: OhmyuiFileUploadStatus.uploading,
            progress: 40,
          ),
        ],
        onSent: sent.add,
      ),
    );
    expect(find.semantics.byLabel('Uploading notes.pdf, 40%'), findsOne);
    expect(find.semantics.byLabel('Send'), isSemantics(isEnabled: false));
  });

  testWidgets('should count the characters near the limit', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatComposer(maxLength: 10, onSent: sent.add),
    );
    await write(tester, 'Hello yo');
    expect(find.text('2'), findsOne);
    expect(
      find.semantics.byLabel('Message'),
      isSemantics(hint: '2 characters left'),
    );
    await write(tester, 'Hello you all');
    expect(find.text('-3'), findsOne);
    expect(
      find.semantics.byLabel('Message'),
      isSemantics(
        hint: '3 characters too many',
        validationResult: SemanticsValidationResult.invalid,
      ),
    );
    await tester.tap(sendButton);
    expect(sent, isEmpty);
  });

  testWidgets('should grow with the text', (WidgetTester tester) async {
    double height() => tester.getSize(field).height;
    await pumpInApp(tester, OhmyuiChatComposer(maxRows: 3, onSent: sent.add));
    final double line = height();
    await write(tester, 'a\nb');
    expect(height(), moreOrLessEquals(2 * line, epsilon: 1));
    await write(tester, 'a\nb\nc\nd\ne');
    expect(height(), moreOrLessEquals(3 * line, epsilon: 1));
  });

  testWidgets('should tell when the user starts and stops writing', (
    WidgetTester tester,
  ) async {
    final List<bool> changes = <bool>[];
    await pumpInApp(
      tester,
      OhmyuiChatComposer(onSent: sent.add, onTypingChanged: changes.add),
    );
    await write(tester, 'H');
    await tester.pump(const Duration(seconds: 2));
    await write(tester, 'He');
    await tester.pump(const Duration(seconds: 2));
    expect(changes, <bool>[true]);
    await tester.pump(const Duration(seconds: 1));
    expect(changes, <bool>[true, false]);
    changes.clear();
    await write(tester, 'Hel');
    await write(tester, '');
    expect(changes, <bool>[true, false]);
    changes.clear();
    await write(tester, 'Hello');
    await tester.tap(sendButton);
    expect(changes, <bool>[true, false]);
  });

  testWidgets('should take the files dropped on it', (
    WidgetTester tester,
  ) async {
    late OhmyuiFileDrop drop;
    int added = 0;
    await pumpInApp(
      tester,
      OhmyuiChatComposer(
        dropBuilder:
            (BuildContext context, OhmyuiFileDrop fileDrop, Widget child) {
              drop = fileDrop;
              return child;
            },
        onSent: sent.add,
        onFilesAdded: (List<OhmyuiFile> files) => added += files.length,
      ),
    );
    final Finder message = find.text('Drop the files to attach them');
    expect(message, findsNothing);
    drop.onEntered();
    await tester.pump();
    expect(message, findsOne);
    drop.onDropped(const <OhmyuiFile>[OhmyuiFile(name: 'a.pdf', size: 1)]);
    await tester.pump();
    expect(message, findsNothing);
    expect(added, 1);
  });

  testWidgets('should not be used while disabled', (WidgetTester tester) async {
    await pumpInApp(tester, const OhmyuiChatComposer(onSent: null));
    expect(find.semantics.byLabel('Message'), isSemantics(isEnabled: false));
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatComposer(replyTo: _reply, onSent: sent.add),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.text('Scrivi un messaggio'), findsOne);
    expect(find.text('Risposta a Anna'), findsOne);
    expect(find.semantics.byLabel('Invia'), findsOne);
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      await pumpInApp(
        tester,
        OhmyuiChatComposer(
          replyTo: _reply,
          attachments: _attachments,
          pickFiles: () async => const <OhmyuiFile>[],
          onSent: sent.add,
          onCancelled: () {},
          onAttachmentRemoved: (
            OhmyuiChatComposerAttachment attachment,
            int index,
          ) {},
        ),
      );
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });
}
