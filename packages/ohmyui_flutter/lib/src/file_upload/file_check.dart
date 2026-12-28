// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file file_check.dart
// @description Rules of an upload field: the check of the chosen files against
// the accepted types, the size and the number, and the type, the kind and the
// size of a file.

import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../number_input/number_text.dart';
import 'upload_file.dart';

/// Rules that the files of a field follow.
typedef FileRules = ({
  List<String> accept,
  bool multiple,
  int? maxSize,
  int? maxFiles,
});

/// Files that a field takes, and the ones that it does not.
typedef FileCheck = ({
  List<OhmyuiFile> accepted,
  List<OhmyuiFileRejection> rejected,
});

/// Kind of a file, which has its own icon.
enum FileKind {
  /// Image.
  image,

  /// Video.
  video,

  /// Audio.
  audio,

  /// Text or PDF.
  text,

  /// Archive, such as a ZIP.
  archive,

  /// Any other file.
  other,
}

/// MIME types by extension, for the files without a type.
const Map<String, String> _types = <String, String>{
  '7z': 'application/x-7z-compressed',
  'aac': 'audio/aac',
  'avi': 'video/x-msvideo',
  'avif': 'image/avif',
  'bmp': 'image/bmp',
  'csv': 'text/csv',
  'doc': 'application/msword',
  'docx':
      'application/vnd.openxmlformats-officedocument'
      '.wordprocessingml.document',
  'flac': 'audio/flac',
  'gif': 'image/gif',
  'gz': 'application/gzip',
  'heic': 'image/heic',
  'heif': 'image/heif',
  'html': 'text/html',
  'jpeg': 'image/jpeg',
  'jpg': 'image/jpeg',
  'json': 'application/json',
  'm4a': 'audio/mp4',
  'm4v': 'video/x-m4v',
  'md': 'text/markdown',
  'mkv': 'video/x-matroska',
  'mov': 'video/quicktime',
  'mp3': 'audio/mpeg',
  'mp4': 'video/mp4',
  'odp': 'application/vnd.oasis.opendocument.presentation',
  'ods': 'application/vnd.oasis.opendocument.spreadsheet',
  'odt': 'application/vnd.oasis.opendocument.text',
  'ogg': 'audio/ogg',
  'pdf': 'application/pdf',
  'png': 'image/png',
  'ppt': 'application/vnd.ms-powerpoint',
  'pptx':
      'application/vnd.openxmlformats-officedocument'
      '.presentationml.presentation',
  'rar': 'application/vnd.rar',
  'rtf': 'application/rtf',
  'svg': 'image/svg+xml',
  'tar': 'application/x-tar',
  'tif': 'image/tiff',
  'tiff': 'image/tiff',
  'txt': 'text/plain',
  'wav': 'audio/wav',
  'webm': 'video/webm',
  'webp': 'image/webp',
  'xls': 'application/vnd.ms-excel',
  'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'xml': 'application/xml',
  'zip': 'application/zip',
};

final RegExp _archive = RegExp('zip|compressed|tar|gzip|7z|rar');

/// MIME type of a file, or the one of its extension; empty when neither is
/// known.
String fileType(OhmyuiFile file) => file.type != ''
    ? file.type.toLowerCase()
    : _types[file.name.split('.').last.toLowerCase()] ?? '';

/// Kind of a file.
FileKind fileKind(OhmyuiFile file) {
  final String type = fileType(file);
  if (type == 'application/pdf') return FileKind.text;
  return switch (type.split('/').first) {
    'image' => FileKind.image,
    'video' => FileKind.video,
    'audio' => FileKind.audio,
    'text' => FileKind.text,
    _ => _archive.hasMatch(type) ? FileKind.archive : FileKind.other,
  };
}

/// Whether a file is in a list of extensions (`.pdf`), MIME types (`image/png`)
/// and groups (`image/*`). An empty list accepts every file.
bool acceptsFile(OhmyuiFile file, List<String> accept) {
  if (accept.isEmpty) return true;
  final String name = file.name.toLowerCase();
  final String type = fileType(file);
  return accept.any((String entry) {
    final String rule = entry.trim().toLowerCase();
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) {
      return type.startsWith(rule.substring(0, rule.length - 1));
    }
    return type == rule;
  });
}

/// Divides the chosen [files] between the ones that follow the rules and the
/// others, when the field already has [count] of them. Without `multiple` the
/// new file takes the place of the one of the field.
FileCheck checkFiles(List<OhmyuiFile> files, int count, FileRules rules) {
  final int? maxFiles = rules.maxFiles;
  final int? room = !rules.multiple
      ? 1
      : maxFiles == null
      ? null
      : maxFiles - count;
  final List<OhmyuiFile> accepted = <OhmyuiFile>[];
  final List<OhmyuiFileRejection> rejected = <OhmyuiFileRejection>[];
  for (final OhmyuiFile file in files) {
    final int? maxSize = rules.maxSize;
    final OhmyuiFileRejectionReason? reason = !acceptsFile(file, rules.accept)
        ? OhmyuiFileRejectionReason.type
        : maxSize != null && file.size > maxSize
        ? OhmyuiFileRejectionReason.size
        : room != null && accepted.length >= room
        ? OhmyuiFileRejectionReason.count
        : null;
    if (reason == null) {
      accepted.add(file);
    } else {
      rejected.add(OhmyuiFileRejection(file, reason));
    }
  }
  return (accepted: accepted, rejected: rejected);
}

/// Message that tells why the field does not take a file.
String rejectionText(
  OhmyuiFileRejection rejection,
  FileRules rules,
  OhmyuiFileUploadMessages texts,
  String language,
) {
  final String name = rejection.file.name;
  return switch (rejection.reason) {
    OhmyuiFileRejectionReason.type => interpolate(
      texts.rejectedType,
      <String, Object>{'name': name},
    ),
    OhmyuiFileRejectionReason.size => interpolate(
      texts.rejectedSize,
      <String, Object>{
        'name': name,
        'size': formatFileSize(rules.maxSize ?? 0, language),
      },
    ),
    OhmyuiFileRejectionReason.count when rules.multiple => interpolate(
      texts.rejectedCount,
      <String, Object>{'name': name, 'count': rules.maxFiles ?? 0},
    ),
    OhmyuiFileRejectionReason.count => interpolate(
      texts.rejectedSingle,
      <String, Object>{'name': name},
    ),
  };
}

/// Size in a language, such as "1.5 MB". The units are powers of 1000.
String formatFileSize(int bytes, String language) {
  const List<String> units = <String>['B', 'kB', 'MB', 'GB'];
  double value = bytes < 0 ? 0 : bytes.toDouble();
  int unit = 0;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  final String number = formatNumber(
    roundNumber(value, unit == 0 ? 0 : 1),
    language: language,
  );
  return '$number ${units[unit]}';
}

/// Text of the state of a file: how much is uploaded, the end or the error.
/// Empty for a file that is only chosen.
String fileStatusText(
  OhmyuiFileUploadItem item,
  OhmyuiFileUploadMessages texts,
) => switch (item.status) {
  OhmyuiFileUploadStatus.ready => '',
  OhmyuiFileUploadStatus.uploading => switch (item.progress) {
    final double progress => '${progress.clamp(0, 100).round()}%',
    null => '',
  },
  OhmyuiFileUploadStatus.done => texts.done,
  OhmyuiFileUploadStatus.error =>
    item.errorMessage != '' ? item.errorMessage : texts.failed,
};
