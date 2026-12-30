// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_upload.dart
// @description Use cases of OhmyuiFileUpload. The files and their upload are
// simulated: the catalog has no plugin for them.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the upload field.
final WidgetbookComponent fileUploadComponent = WidgetbookComponent(
  name: 'FileUpload',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiFileUploadVariant variant
            in OhmyuiFileUploadVariant.values)
          variant.name: _Example(
            variant: variant,
            items: _uploads.sublist(1, 2),
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiFileUploadSize size in OhmyuiFileUploadSize.values)
          size.name: _Example(size: size, items: _uploads.sublist(0, 1)),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'State of the uploads',
      child: SizedBox(width: 400, child: _Example(items: _uploads)),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'PDF or images, up to 2 MB.'),
        'error': _Example(errorMessage: 'Add a document.'),
        'success': _Example(successMessage: 'We have all your documents.'),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Rules',
      child: const SizedBox(
        width: 400,
        child: _Example(
          hint: 'Up to three PDF or images of 2 MB.',
          accept: <String>['.pdf', 'image/*'],
          maxSize: 2000000,
          maxFiles: 3,
        ),
      ),
    ),
  ],
);

/// Files in each state of an upload.
const List<OhmyuiFileUploadItem> _uploads = <OhmyuiFileUploadItem>[
  OhmyuiFileUploadItem(
    file: OhmyuiFile(name: 'Quarterly report.pdf', size: 1840000),
  ),
  OhmyuiFileUploadItem(
    file: OhmyuiFile(name: 'Team photo.jpg', size: 3200000),
    status: OhmyuiFileUploadStatus.uploading,
    progress: 64,
  ),
  OhmyuiFileUploadItem(
    file: OhmyuiFile(name: 'Budget 2027.xlsx', size: 96000),
    status: OhmyuiFileUploadStatus.done,
  ),
  OhmyuiFileUploadItem(
    file: OhmyuiFile(name: 'Product demo.mp4', size: 48000000),
    status: OhmyuiFileUploadStatus.error,
    errorMessage: 'The server did not answer. Try again.',
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 400,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Documents'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiFileUploadVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiFileUploadSize.values,
        initial: OhmyuiFileUploadSize.md,
      ),
      multiple: context.knobs.boolean(label: 'multiple', initialValue: true),
      canDrop: context.knobs.boolean(label: 'drop area', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Field that keeps its files and uploads them, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.items = const <OhmyuiFileUploadItem>[],
    this.accept = const <String>[],
    this.multiple = true,
    this.maxSize,
    this.maxFiles,
    this.label = 'Documents',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiFileUploadVariant.primary,
    this.size = OhmyuiFileUploadSize.md,
    this.canDrop = false,
    this.disabled = false,
  });

  final List<OhmyuiFileUploadItem> items;
  final List<String> accept;
  final bool multiple;
  final int? maxSize;
  final int? maxFiles;
  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiFileUploadVariant variant;
  final OhmyuiFileUploadSize size;
  final bool canDrop;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  static const Duration _step = Duration(milliseconds: 300);

  late List<OhmyuiFileUploadItem> _items = widget.items;
  final Map<OhmyuiFile, Timer> _uploads = <OhmyuiFile, Timer>{};
  int _picks = 0;

  @override
  void dispose() {
    for (final Timer upload in _uploads.values) {
      upload.cancel();
    }
    super.dispose();
  }

  /// Files that the picker of the device would return, in turn.
  Future<List<OhmyuiFile>> _pick() async {
    const List<(String, int)> files = <(String, int)>[
      ('Enrollment.pdf', 420000),
      ('Identity card.jpg', 1300000),
      ('Lecture.mp4', 52000000),
      ('Notes.zip', 7400000),
    ];
    final (String name, int size) = files[_picks++ % files.length];
    return <OhmyuiFile>[OhmyuiFile(name: name, size: size)];
  }

  void _upload(List<OhmyuiFile> files) {
    for (final OhmyuiFile file in files) {
      double progress = 0;
      _uploads[file] = Timer.periodic(_step, (Timer timer) {
        progress += 10;
        final bool isDone = progress >= 100;
        if (isDone) _stop(file);
        setState(() {
          _items = <OhmyuiFileUploadItem>[
            for (final OhmyuiFileUploadItem item in _items)
              item.file != file
                  ? item
                  : OhmyuiFileUploadItem(
                      file: file,
                      status: isDone
                          ? OhmyuiFileUploadStatus.done
                          : OhmyuiFileUploadStatus.uploading,
                      progress: progress,
                    ),
          ];
        });
      });
    }
  }

  void _stop(OhmyuiFile file) => _uploads.remove(file)?.cancel();

  @override
  Widget build(BuildContext context) {
    return OhmyuiFileUpload(
      label: widget.label,
      items: _items,
      accept: widget.accept,
      multiple: widget.multiple,
      maxSize: widget.maxSize,
      maxFiles: widget.maxFiles,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      size: widget.size,
      disabled: widget.disabled,
      pickFiles: _pick,
      dropBuilder: widget.canDrop
          ? (BuildContext context, OhmyuiFileDrop drop, Widget child) => child
          : null,
      onChanged: (List<OhmyuiFileUploadItem> items) =>
          setState(() => _items = items),
      onAdded: _upload,
      onRemoved: (OhmyuiFileUploadItem item) => _stop(item.file),
    );
  }
}
