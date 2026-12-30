// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_check_test.dart
// @description Unit tests of the rules of an upload field: the accepted types,
// the check of the chosen files and the texts of a file.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/file_upload/file_check.dart';

OhmyuiFile _file(String name, {int size = 1000, String type = ''}) =>
    OhmyuiFile(name: name, size: size, type: type);

void main() {
  test('should accept extensions, types and groups', () {
    bool accepts(OhmyuiFile file, List<String> accept) =>
        acceptsFile(file, accept);

    expect(accepts(_file('notes'), const <String>[]), isTrue);
    expect(accepts(_file('Report.PDF'), const <String>['.pdf']), isTrue);
    expect(accepts(_file('photo.heic'), const <String>['image/*']), isTrue);
    expect(
      accepts(_file('photo', type: 'image/png'), const <String>['image/png']),
      isTrue,
    );
    expect(accepts(_file('song.mp3'), const <String>['image/*']), isFalse);
    expect(accepts(_file('notes'), const <String>['image/*']), isFalse);
  });

  test('should tell the kind of a file', () {
    expect(fileKind(_file('photo.jpg')), FileKind.image);
    expect(fileKind(_file('report.pdf')), FileKind.text);
    expect(fileKind(_file('backup.tar.gz')), FileKind.archive);
    expect(fileKind(_file('budget.xlsx')), FileKind.other);
    expect(fileKind(_file('clip', type: 'video/mp4')), FileKind.video);
  });

  test('should divide the files that follow the rules from the others', () {
    final OhmyuiFile report = _file('report.pdf');
    final OhmyuiFile song = _file('song.mp3');
    final OhmyuiFile scan = _file('scan.pdf', size: 5000);
    final OhmyuiFile plan = _file('plan.pdf');
    final List<OhmyuiFile> files = <OhmyuiFile>[report, song, scan, plan];
    FileCheck check({required bool multiple, int? maxFiles, int count = 0}) =>
        checkFiles(files, count, (
          accept: const <String>['.pdf'],
          multiple: multiple,
          maxSize: 2000,
          maxFiles: maxFiles,
        ));
    Map<String, OhmyuiFileRejectionReason> reasonsOf(FileCheck check) =>
        <String, OhmyuiFileRejectionReason>{
          for (final OhmyuiFileRejection rejection in check.rejected)
            rejection.file.name: rejection.reason,
        };

    final FileCheck all = check(multiple: true);
    expect(all.accepted, <OhmyuiFile>[report, plan]);
    expect(reasonsOf(all), <String, OhmyuiFileRejectionReason>{
      'song.mp3': OhmyuiFileRejectionReason.type,
      'scan.pdf': OhmyuiFileRejectionReason.size,
    });
    expect(check(multiple: false, count: 1).accepted, <OhmyuiFile>[report]);
    final FileCheck full = check(multiple: true, maxFiles: 3, count: 2);
    expect(full.accepted, <OhmyuiFile>[report]);
    expect(reasonsOf(full)['plan.pdf'], OhmyuiFileRejectionReason.count);
  });

  test('should write a size in a language', () {
    expect(formatFileSize(0, 'en'), '0 B');
    expect(formatFileSize(999, 'en'), '999 B');
    expect(formatFileSize(96000, 'en'), '96 kB');
    expect(formatFileSize(1540000, 'en'), '1.5 MB');
    expect(formatFileSize(1540000, 'it'), '1,5 MB');
  });

  test('should tell the state of an upload', () {
    String textOf(
      OhmyuiFileUploadStatus status, {
      double? progress,
      String errorMessage = '',
    }) => fileStatusText(
      OhmyuiFileUploadItem(
        file: _file('report.pdf'),
        status: status,
        progress: progress,
        errorMessage: errorMessage,
      ),
      OhmyuiMessages.en.fileUpload,
    );

    expect(textOf(OhmyuiFileUploadStatus.ready), '');
    expect(textOf(OhmyuiFileUploadStatus.uploading), '');
    expect(textOf(OhmyuiFileUploadStatus.uploading, progress: 63.7), '64%');
    expect(textOf(OhmyuiFileUploadStatus.done), 'Uploaded');
    expect(textOf(OhmyuiFileUploadStatus.error), 'Upload failed');
    expect(
      textOf(OhmyuiFileUploadStatus.error, errorMessage: 'No connection.'),
      'No connection.',
    );
  });
}
