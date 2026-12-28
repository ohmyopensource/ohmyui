// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_upload_test.dart
// @description Unit tests of OhmyuiFileUpload: the files that it adds, replaces
// and removes, the ones that it does not take, the drop, the state of the
// uploads, what screen readers read and the touch area on Android and iOS.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

/// Page with a control before the field, which has the focus.
class _Page extends StatelessWidget {
  const _Page({required this.builder});

  final StatefulWidgetBuilder builder;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: <Widget>[
        const Focus(autofocus: true, child: SizedBox(width: 9, height: 9)),
        StatefulBuilder(builder: builder),
      ],
    );
  }
}

void main() {
  const OhmyuiFile report = OhmyuiFile(name: 'Report.pdf', size: 1840000);
  const OhmyuiFile photo = OhmyuiFile(name: 'Photo.jpg', size: 3200000);
  const OhmyuiFile song = OhmyuiFile(name: 'Song.mp3', size: 900000);

  late List<OhmyuiFileUploadItem> items;
  late List<OhmyuiFile> picked;
  late List<String> events;
  setUp(() {
    items = <OhmyuiFileUploadItem>[];
    picked = <OhmyuiFile>[report, photo];
    events = <String>[];
  });

  String namesOf(Iterable<OhmyuiFile> files) =>
      files.map((OhmyuiFile file) => file.name).join(', ');

  /// Shows a field that keeps its files, as an application does.
  Future<void> pumpField(
    WidgetTester tester, {
    List<String> accept = const <String>[],
    bool multiple = true,
    int? maxSize,
    int? maxFiles,
    Widget Function(BuildContext context, OhmyuiFileDrop drop, Widget child)?
    dropBuilder,
  }) => pumpInApp(
    tester,
    _Page(
      builder: (BuildContext context, StateSetter setState) => OhmyuiFileUpload(
        label: 'Documents',
        items: items,
        accept: accept,
        multiple: multiple,
        maxSize: maxSize,
        maxFiles: maxFiles,
        pickFiles: () async {
          events.add('pick');
          return picked;
        },
        dropBuilder: dropBuilder,
        onChanged: (List<OhmyuiFileUploadItem> value) =>
            setState(() => items = value),
        onAdded: (List<OhmyuiFile> files) =>
            events.add('added ${namesOf(files)}'),
        onRemoved: (OhmyuiFileUploadItem item) =>
            events.add('removed ${item.file.name}'),
        onRejected: (List<OhmyuiFileRejection> rejections) {
          final Iterable<OhmyuiFile> files = rejections.map(
            (OhmyuiFileRejection rejection) => rejection.file,
          );
          events.add('rejected ${namesOf(files)}');
        },
      ),
    ),
  );

  Future<void> tap(WidgetTester tester, Finder finder) async {
    await tester.tap(finder);
    await tester.pumpAndSettle();
  }

  testWidgets('should add the chosen files', (WidgetTester tester) async {
    await pumpField(tester);
    // Without a plugin nothing can be dropped.
    expect(find.text('Drag and drop files here'), findsNothing);
    await tap(tester, find.text('Choose files'));
    expect(events, <String>['pick', 'added Report.pdf, Photo.jpg']);
    expect(items, hasLength(2));
    expect(find.text('Report.pdf'), findsOne);
    expect(find.text('1.8 MB'), findsOne);
    expect(
      find.semantics.byLabel('2 files added'),
      isSemantics(label: '2 files added', isLiveRegion: true),
    );
    // Also with a tap around the button.
    picked = <OhmyuiFile>[song];
    await tap(tester, find.byIcon(OhmyuiIcons.cloudUpload));
    expect(items, hasLength(3));
  });

  testWidgets('should tell why a file is not added', (
    WidgetTester tester,
  ) async {
    picked = <OhmyuiFile>[song, photo, report, report];
    await pumpField(
      tester,
      accept: const <String>['.pdf', 'image/*'],
      maxSize: 2000000,
      maxFiles: 1,
    );
    await tap(tester, find.text('Choose files'));
    expect(events, <String>[
      'pick',
      'rejected Song.mp3, Photo.jpg, Report.pdf',
      'added Report.pdf',
    ]);
    for (final String message in <String>[
      'Song.mp3: this type of file is not accepted.',
      'Photo.jpg: the file is larger than 2 MB.',
      'Report.pdf: you can add up to 1 files.',
    ]) {
      expect(find.text(message), findsOne);
    }
    picked = <OhmyuiFile>[];
    await tap(tester, find.text('Choose files'));
    expect(items, hasLength(1));
  });

  testWidgets('should replace the only file', (WidgetTester tester) async {
    items = <OhmyuiFileUploadItem>[const OhmyuiFileUploadItem(file: report)];
    picked = <OhmyuiFile>[photo];
    await pumpField(tester, multiple: false);
    await tap(tester, find.text('Choose a file'));
    expect(events, <String>['pick', 'removed Report.pdf', 'added Photo.jpg']);
    expect(items.single.file, photo);
  });

  testWidgets('should remove a file with its button', (
    WidgetTester tester,
  ) async {
    items = <OhmyuiFileUploadItem>[
      const OhmyuiFileUploadItem(file: report),
      const OhmyuiFileUploadItem(file: photo),
    ];
    await pumpField(tester);
    await tap(tester, find.byIcon(OhmyuiIcons.x).first);
    expect(items.single.file, photo);
    expect(events, <String>['removed Report.pdf']);
  });

  testWidgets('should keep the focus in the list with the keyboard', (
    WidgetTester tester,
  ) async {
    items = <OhmyuiFileUploadItem>[
      const OhmyuiFileUploadItem(file: report),
      const OhmyuiFileUploadItem(file: photo),
    ];
    picked = <OhmyuiFile>[];
    await pumpField(tester);
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.tab,
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.enter,
      LogicalKeyboardKey.enter,
    ]) {
      await tester.sendKeyEvent(key);
      await tester.pumpAndSettle();
    }
    // The last one is on the button that opens the picker.
    expect(events, <String>['removed Report.pdf', 'removed Photo.jpg', 'pick']);
  });

  testWidgets('should take the dropped files', (WidgetTester tester) async {
    late OhmyuiFileDrop area;
    await pumpField(
      tester,
      dropBuilder: (BuildContext context, OhmyuiFileDrop drop, Widget child) {
        area = drop;
        return child;
      },
    );
    expect(find.text('Drag and drop files here'), findsOne);
    area.onEntered();
    await tester.pumpAndSettle();
    expect(find.text('Release to add the files'), findsOne);
    area.onDropped(<OhmyuiFile>[photo]);
    await tester.pumpAndSettle();
    expect(find.text('Drag and drop files here'), findsOne);
    expect(events, <String>['added Photo.jpg']);
  });

  testWidgets('should be read with the state of the uploads', (
    WidgetTester tester,
  ) async {
    items = <OhmyuiFileUploadItem>[
      const OhmyuiFileUploadItem(file: report),
      const OhmyuiFileUploadItem(
        file: photo,
        status: OhmyuiFileUploadStatus.uploading,
        progress: 64,
      ),
      const OhmyuiFileUploadItem(
        file: song,
        status: OhmyuiFileUploadStatus.error,
      ),
    ];
    await pumpField(tester);
    for (final String label in <String>[
      'Report.pdf, 1.8 MB',
      'Upload of Photo.jpg, 3.2 MB, 64%',
      'Song.mp3, 900 kB, Upload failed',
      'Remove Song.mp3',
    ]) {
      expect(find.semantics.byLabel(label), findsOne, reason: label);
    }
  });

  testWidgets('should not change when it is disabled', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      OhmyuiFileUpload(
        items: const <OhmyuiFileUploadItem>[OhmyuiFileUploadItem(file: report)],
        pickFiles: () async {
          events.add('pick');
          return picked;
        },
        onChanged: null,
      ),
    );
    expect(find.byIcon(OhmyuiIcons.x), findsNothing);
    await tap(tester, find.byIcon(OhmyuiIcons.cloudUpload));
    expect(events, isEmpty);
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
      items = <OhmyuiFileUploadItem>[const OhmyuiFileUploadItem(file: report)];
      await pumpField(tester);
      await expectLater(tester, meetsGuideline(guideline));
      await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  }
}
