// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_composer.dart
// @description Use cases of OhmyuiChatComposer. The files and their upload are
// simulated: the catalog has no plugin for them.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../landscape.dart';
import '../showcase.dart';

/// Use cases of the field where a message is written.
final WidgetbookComponent chatComposerComponent = WidgetbookComponent(
  name: 'ChatComposer',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Reply and edit',
      child: Showcase(width: 360, <String, Widget>{
        'reply': OhmyuiChatComposer(
          replyTo: _reply,
          onSent: _show,
          onCancelled: () => ohmyuiToast.info('Reply cancelled'),
        ),
        'edit': OhmyuiChatComposer(
          value: 'See you at the library at 3',
          editing: true,
          onSent: _show,
          onCancelled: () => ohmyuiToast.info('Edit cancelled'),
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Files',
      child: const SizedBox(width: 480, child: _FilesExample()),
    ),
    WidgetbookUseCase.child(
      name: 'Limit of characters',
      child: const SizedBox(
        width: 480,
        child: OhmyuiChatComposer(
          value: 'I will be ten minutes late, start without me please!',
          maxLength: 60,
          onSent: _show,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'More lines',
      child: const SizedBox(
        width: 480,
        child: OhmyuiChatComposer(
          value:
              'Summary of today:\n- graphs and shortest paths\n'
              '- exercises on page 14\n- next lecture moves to room B12\n'
              '- bring your laptop',
          maxRows: 4,
          sendOnEnter: false,
          onSent: _show,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Disabled',
      child: const SizedBox(
        width: 480,
        child: OhmyuiChatComposer(
          placeholder: 'Only teachers can write here',
          onSent: null,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiChatMessageVariant variant
            in OhmyuiChatMessageVariant.values)
          variant.name: OhmyuiChatComposer(
            value: 'A message',
            variant: variant,
            onSent: _show,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiChatMessageSize size in OhmyuiChatMessageSize.values)
          size.name: OhmyuiChatComposer(
            value: 'A message',
            size: size,
            onSent: _show,
          ),
      }),
    ),
  ],
);

const OhmyuiChatReply _reply = OhmyuiChatReply(
  author: 'Marco Verdi',
  text: 'Can you send me the notes of this morning?',
);

void _show(OhmyuiChatComposerMessage message) => ohmyuiToast.success(
  message.text != '' ? message.text : 'Files: ${message.attachments.length}',
);

Widget _buildPlayground(BuildContext context) {
  final bool hasLimit = context.knobs.boolean(label: 'maxLength');
  final bool sendsOnEnter = context.knobs.boolean(
    label: 'sendOnEnter',
    initialValue: true,
  );
  return SizedBox(
    width: 480,
    child: OhmyuiChatComposer(
      placeholder: context.knobs.string(label: 'placeholder'),
      maxLength: hasLimit ? 60 : null,
      maxRows: context.knobs.int.slider(
        label: 'maxRows',
        initialValue: 6,
        min: 1,
        max: 10,
      ),
      replyTo: context.knobs.boolean(label: 'replyTo') ? _reply : null,
      editing: context.knobs.boolean(label: 'editing'),
      sendOnEnter: sendsOnEnter,
      disabled: context.knobs.boolean(label: 'disabled'),
      variant: enumKnob(context, 'variant', OhmyuiChatMessageVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiChatMessageSize.values,
        initial: OhmyuiChatMessageSize.md,
      ),
      pickFiles: () async => const <OhmyuiFile>[],
      onSent: _show,
      onCancelled: () {},
    ),
  );
}

/// Field that uploads its files, as an application does.
class _FilesExample extends StatefulWidget {
  const _FilesExample();

  @override
  State<_FilesExample> createState() => _FilesExampleState();
}

class _FilesExampleState extends State<_FilesExample> {
  List<OhmyuiChatComposerAttachment> _attachments =
      const <OhmyuiChatComposerAttachment>[
        OhmyuiChatComposerAttachment(
          file: OhmyuiFile(name: 'hills.png', size: 840000),
          status: OhmyuiFileUploadStatus.done,
          preview: Landscape(),
        ),
        OhmyuiChatComposerAttachment(
          file: OhmyuiFile(name: 'lecture.mp4', size: 48000000),
          status: OhmyuiFileUploadStatus.error,
          errorMessage: 'Too large',
        ),
      ];
  final List<Timer> _uploads = <Timer>[];

  @override
  void dispose() {
    for (final Timer upload in _uploads) {
      upload.cancel();
    }
    super.dispose();
  }

  void _upload(List<OhmyuiFile> files) {
    for (final OhmyuiFile file in files) {
      _setProgress(file, 0);
      _uploads.add(
        Timer.periodic(const Duration(milliseconds: 300), (Timer timer) {
          final double progress = 10.0 * timer.tick;
          if (progress == 100) timer.cancel();
          _setProgress(file, progress);
        }),
      );
    }
  }

  void _setProgress(OhmyuiFile file, double progress) {
    final OhmyuiChatComposerAttachment attachment =
        OhmyuiChatComposerAttachment(
          file: file,
          status: progress == 100
              ? OhmyuiFileUploadStatus.done
              : OhmyuiFileUploadStatus.uploading,
          progress: progress,
        );
    setState(() {
      _attachments = <OhmyuiChatComposerAttachment>[
        for (final OhmyuiChatComposerAttachment other in _attachments)
          if (other.file == file) attachment else other,
        if (progress == 0) attachment,
      ];
    });
  }

  @override
  Widget build(BuildContext context) {
    return OhmyuiChatComposer(
      attachments: _attachments,
      // A new object at each time: two files are the same only when they are.
      pickFiles: () async => <OhmyuiFile>[
        OhmyuiFile(
          name: 'notes-${_uploads.length + 1}.pdf',
          size: 1200000 + 1000 * _uploads.length,
        ),
      ],
      onFilesAdded: _upload,
      onAttachmentRemoved:
          (OhmyuiChatComposerAttachment attachment, int index) => setState(
            () => _attachments = <OhmyuiChatComposerAttachment>[
              for (final OhmyuiChatComposerAttachment other in _attachments)
                if (other != attachment) other,
            ],
          ),
      onSent: (OhmyuiChatComposerMessage message) {
        _show(message);
        setState(() => _attachments = const <OhmyuiChatComposerAttachment>[]);
      },
    );
  }
}
