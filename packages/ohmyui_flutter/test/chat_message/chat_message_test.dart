// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_message_test.dart
// @description Unit tests of OhmyuiChatMessage: what screen readers read and in
// which order, the groups, the bubble and its time, the delivery, a deleted
// message, the quote, the attachments, the actions, the language, the touch area
// and the contrast.

import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/utils/bubble.dart';

import '../harness.dart';

/// Image that is ready at once, or one that does not load.
class _Photo extends ImageProvider<_Photo> {
  const _Photo(this.image);

  final ui.Image? image;

  @override
  Future<_Photo> obtainKey(ImageConfiguration configuration) =>
      SynchronousFuture<_Photo>(this);

  @override
  ImageStreamCompleter loadImage(_Photo key, ImageDecoderCallback decode) =>
      OneFrameImageStreamCompleter(_load());

  Future<ImageInfo> _load() async {
    final ui.Image? image = this.image;
    if (image == null) throw Exception('Not found');
    return ImageInfo(image: image.clone());
  }
}

final DateTime _time = DateTime(2026, 12, 5, 9, 30);

const OhmyuiChatReply _reply = OhmyuiChatReply(author: 'Anna', text: 'Where?');

void main() {
  final Finder bubble = find.byWidgetPredicate(
    (Widget widget) => widget is CustomPaint && widget.painter is BubblePainter,
  );

  BubblePainter painterOf(WidgetTester tester) =>
      tester.widget<CustomPaint>(bubble).painter! as BubblePainter;

  testWidgets('should read a message of someone else as one text', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello\nsee you',
        author: 'Luca Rossi',
        time: _time,
        edited: true,
        // Only for the messages of the user.
        status: .read,
      ),
    );
    expect(
      find.semantics.byLabel('Luca Rossi\nHello\nsee you\nedited\n9:30 AM'),
      findsOne,
    );
    expect(find.text('Luca Rossi'), findsOne);
    expect(find.byIcon(OhmyuiIcons.checkCheck), findsNothing);
    final Rect message = tester.getRect(find.byType(OhmyuiChatMessage));
    final Rect avatar = tester.getRect(find.byType(OhmyuiAvatar));
    expect(avatar.left, message.left);
    expect(avatar.bottom, moreOrLessEquals(tester.getRect(bubble).bottom));
    expect(tester.getRect(bubble).left, message.left + 40);
  });

  testWidgets('should share the name and the avatar in a group', (
    WidgetTester tester,
  ) async {
    Future<void> expectParts(
      OhmyuiChatGroupPosition position, {
      required bool hasName,
      required bool hasAvatar,
    }) async {
      await pumpInApp(
        tester,
        OhmyuiChatMessage(
          text: 'Hello',
          author: 'Luca',
          groupPosition: position,
        ),
      );
      expect(find.semantics.byLabel('Luca\nHello'), findsOne);
      expect(find.text('Luca'), hasName ? findsOne : findsNothing);
      expect(find.byType(OhmyuiAvatar), hasAvatar ? findsOne : findsNothing);
      expect(
        painterOf(tester).corners,
        bubbleCorners(isLeft: true, isJoined: !hasName),
      );
    }

    await expectParts(.single, hasName: true, hasAvatar: true);
    await expectParts(.first, hasName: true, hasAvatar: false);
    await expectParts(.middle, hasName: false, hasAvatar: false);
    await expectParts(.last, hasName: false, hasAvatar: true);
  });

  testWidgets('should show the messages of the user at the end', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello',
        author: 'Luca',
        direction: .outgoing,
        time: _time,
        status: .read,
      ),
    );
    expect(find.semantics.byLabel('You\nHello\n9:30 AM\nRead'), findsOne);
    expect(find.byIcon(OhmyuiIcons.checkCheck), findsOne);
    expect(find.byType(OhmyuiAvatar), findsNothing);
    expect(find.text('Luca'), findsNothing);
    expect(
      tester.getRect(bubble).right,
      tester.getRect(find.byType(OhmyuiChatMessage)).right,
    );
    expect(painterOf(tester).corners, bubbleCorners(isLeft: false));
  });

  testWidgets('should put the time beside a short text, or below it', (
    WidgetTester tester,
  ) async {
    const String long = 'The lab moves to room B12 tomorrow';
    await pumpInApp(
      tester,
      OhmyuiChatMessage(text: 'Hello', showAvatar: false, time: _time),
    );
    final Rect text = tester.getRect(find.text('Hello'));
    final Rect time = tester.getRect(find.text('9:30 AM'));
    expect(time.left, greaterThan(text.right));
    expect(time.bottom, moreOrLessEquals(text.bottom));

    await pumpInApp(
      tester,
      OhmyuiChatMessage(text: long, showAvatar: false, time: _time),
    );
    final Rect box = tester.getRect(bubble);
    expect(box.width, lessThanOrEqualTo(0.8 * containerWidth));
    expect(
      tester.getRect(find.text('9:30 AM')).top,
      greaterThanOrEqualTo(tester.getRect(find.text(long)).bottom),
    );
    // At the end of the bubble, inside its space and its border.
    expect(
      tester.getRect(find.text('9:30 AM')).right,
      moreOrLessEquals(box.right - 13),
    );
  });

  testWidgets('should send a failed message again', (
    WidgetTester tester,
  ) async {
    int retries = 0;
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello',
        direction: .outgoing,
        status: .failed,
        onRetried: () => retries++,
      ),
    );
    expect(find.semantics.byLabel('You\nHello\nNot sent'), findsOne);
    await tester.tap(find.text('Retry'));
    expect(retries, 1);
    await pumpInApp(
      tester,
      const OhmyuiChatMessage(
        text: 'Hello',
        direction: .outgoing,
        status: .failed,
      ),
    );
    expect(find.text('Not sent'), findsOne);
    expect(find.text('Retry'), findsNothing);
  });

  testWidgets('should keep only a note of a deleted message', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello',
        direction: .outgoing,
        time: _time,
        status: .read,
        edited: true,
        deleted: true,
        reply: _reply,
        attachments: const <OhmyuiChatAttachment>[
          OhmyuiChatAttachment(name: 'notes.pdf'),
        ],
        child: const Text('Other'),
      ),
    );
    expect(
      find.semantics.byLabel('You\nThis message was deleted\n9:30 AM'),
      findsOne,
    );
    for (final String text in <String>[
      'Hello',
      'Where?',
      'notes.pdf',
      'Other',
    ]) {
      expect(find.text(text), findsNothing);
    }
    expect(find.byIcon(OhmyuiIcons.checkCheck), findsNothing);
    expect(painterOf(tester).isDashed, isTrue);
  });

  testWidgets('should quote the message that it replies to', (
    WidgetTester tester,
  ) async {
    int presses = 0;
    await pumpInApp(
      tester,
      const OhmyuiChatMessage(text: 'Hello', author: 'Luca', reply: _reply),
    );
    expect(
      find.semantics.byLabel('Luca\nIn reply to Anna: Where?\nHello'),
      findsOne,
    );
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello',
        author: 'Luca',
        reply: _reply,
        onReplyPressed: () => presses++,
      ),
    );
    expect(find.semantics.byLabel('Luca\nHello'), findsOne);
    expect(
      find.semantics.byLabel('In reply to Anna: Where?'),
      isSemantics(isButton: true),
    );
    await tester.tap(find.text('Where?'));
    expect(presses, 1);
  });

  testWidgets('should show the attachments with their previews', (
    WidgetTester tester,
  ) async {
    final ui.Image image = (await tester.runAsync(
      () => createTestImage(width: 400, height: 200, cache: false),
    ))!;
    addTearDown(image.dispose);
    final List<(String, int)> presses = <(String, int)>[];
    Future<void> pump(List<OhmyuiChatAttachment> attachments) async {
      await pumpInApp(
        tester,
        OhmyuiChatMessage(
          showAvatar: false,
          attachments: attachments,
          onAttachmentPressed: (OhmyuiChatAttachment attachment, int index) =>
              presses.add((attachment.name, index)),
        ),
      );
      await tester.pumpAndSettle();
    }

    final Finder pictures = find.byType(RawImage);
    // The bubble is 256 pixels wide, with 13 pixels on each side.
    const double width = 256 - 2 * 13;
    await pump(<OhmyuiChatAttachment>[
      OhmyuiChatAttachment(name: 'board.jpg', preview: _Photo(image)),
    ]);
    expect(tester.getSize(pictures), const Size(width, width / 2));

    await pump(<OhmyuiChatAttachment>[
      OhmyuiChatAttachment(name: 'board.jpg', preview: _Photo(image)),
      const OhmyuiChatAttachment(name: 'slides.pdf', size: 2500000),
      OhmyuiChatAttachment(
        name: 'map.png',
        preview: _Photo(image),
        semanticLabel: 'Campus map',
      ),
      const OhmyuiChatAttachment(name: 'gone.png', preview: _Photo(null)),
    ]);
    const double half = (width - 4) / 2;
    expect(tester.getSize(pictures.first), const Size(half, half));
    expect(find.byIcon(OhmyuiIcons.imageOff), findsOne);
    expect(find.byIcon(OhmyuiIcons.fileText), findsOne);
    expect(
      find.semantics.byLabel('board.jpg'),
      isSemantics(isButton: true, isImage: true),
    );
    await tester.tap(find.text('slides.pdf'));
    tester.semantics.tap(find.semantics.byLabel('Campus map'));
    expect(find.semantics.byLabel('slides.pdf, 2.5 MB'), findsOne);
    expect(presses, <(String, int)>[('slides.pdf', 1), ('map.png', 2)]);
  });

  testWidgets('should open the address of an attachment', (
    WidgetTester tester,
  ) async {
    final List<Uri> opened = <Uri>[];
    await pumpInApp(
      tester,
      OhmyuiRouter(
        launch: opened.add,
        child: const OhmyuiChatMessage(
          author: 'Luca',
          attachments: <OhmyuiChatAttachment>[
            OhmyuiChatAttachment(
              name: 'notes.txt',
              url: 'https://example.com/notes.txt',
            ),
            OhmyuiChatAttachment(name: 'draft.txt'),
          ],
        ),
      ),
    );
    // There is no text to read the author with.
    expect(find.semantics.byLabel('Luca'), findsOne);
    expect(find.semantics.byLabel('notes.txt'), isSemantics(isLink: true));
    expect(
      find.semantics.byLabel('draft.txt'),
      isSemantics(isLink: false, isButton: false),
    );
    await tester.tap(find.text('notes.txt'));
    await tester.tap(find.text('draft.txt'));
    expect(opened, <Uri>[Uri.parse('https://example.com/notes.txt')]);
  });

  testWidgets('should be read in order', (WidgetTester tester) async {
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Hello',
        author: 'Luca',
        reply: _reply,
        attachments: const <OhmyuiChatAttachment>[
          OhmyuiChatAttachment(name: 'notes.pdf'),
        ],
        reactions: const Text('2 likes'),
        actions: const <Widget>[Text('Share')],
        onReplyPressed: () {},
        child: const Text('Map'),
      ),
    );
    expect(
      <String>[
        for (final SemanticsNode node
            in tester.semantics.simulatedAccessibilityTraversal())
          node.label,
      ],
      <String>[
        'Luca\nHello',
        'In reply to Anna: Where?',
        'notes.pdf',
        'Map',
        '2 likes',
        'Share',
      ],
    );
  });

  testWidgets('should show the actions under the mouse', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiChatMessage(
        text: 'Hello',
        showAvatar: false,
        actions: <Widget>[Text('Share')],
      ),
    );
    double opacity() =>
        tester.widget<AnimatedOpacity>(find.byType(AnimatedOpacity)).opacity;
    expect(opacity(), 0);
    expect(find.semantics.byLabel('Share'), findsOne);
    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    await mouse.moveTo(tester.getCenter(find.text('Hello')));
    await tester.pumpAndSettle();
    expect(opacity(), 1);
  }, variant: TargetPlatformVariant.only(TargetPlatform.windows));

  testWidgets('should have a ring after a jump to it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, const OhmyuiChatMessage(text: 'Hello'));
    expect(painterOf(tester).ringWidth, 0);
    await pumpInApp(
      tester,
      const OhmyuiChatMessage(text: 'Hello', highlighted: true),
    );
    await tester.pumpAndSettle();
    expect(painterOf(tester).ringWidth, 3);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiChatMessage(
        text: 'Ciao',
        direction: .outgoing,
        time: _time,
        status: .read,
        edited: true,
      ),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(
      find.semantics.byLabel('Tu\nCiao\nmodificato\n09:30\nLetto'),
      findsOne,
    );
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
        OhmyuiChatMessage(
          text: 'Hello',
          direction: .outgoing,
          status: .failed,
          reply: _reply,
          attachments: const <OhmyuiChatAttachment>[
            OhmyuiChatAttachment(name: 'notes.pdf'),
          ],
          onRetried: () {},
          onReplyPressed: () {},
          onAttachmentPressed: (OhmyuiChatAttachment attachment, int index) {},
        ),
      );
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
      await pumpInApp(
        tester,
        // Only the text, so that it is all that screen readers read.
        const OhmyuiChatMessage(text: 'Hello', showAvatar: false),
        brightness: brightness,
      );
      expect(find.semantics.byLabel('Hello'), findsOne);
      await expectLater(tester, meetsGuideline(textContrastGuideline));
      handle.dispose();
    });
  }
}
