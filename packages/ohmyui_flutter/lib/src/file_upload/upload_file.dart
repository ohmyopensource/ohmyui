// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file upload_file.dart
// @description Data of OhmyuiFileUpload: the files that the user chooses, the
// state of their upload, and the ones that the field does not take.

import 'package:flutter/foundation.dart';

/// File that the user chose.
///
/// The picker of the application gives it. Two files are the same only when
/// they are the same object.
@immutable
class OhmyuiFile {
  /// Creates a file.
  const OhmyuiFile({
    required this.name,
    required this.size,
    this.type = '',
    this.source,
  });

  /// Name with its extension, such as "report.pdf".
  final String name;

  /// Size in bytes.
  final int size;

  /// MIME type, such as `application/pdf`. When empty, the one of the extension
  /// of the [name]: on a phone many pickers do not tell it.
  final String type;

  /// What the application needs to read the file, such as the object of its
  /// picker. The widget does not use it.
  final Object? source;
}

/// State of the upload of a file.
enum OhmyuiFileUploadStatus {
  /// Chosen, not uploaded yet.
  ready,

  /// The upload is going on.
  uploading,

  /// Uploaded.
  done,

  /// The upload failed.
  error,
}

/// File of an upload field, with the state of its upload.
@immutable
class OhmyuiFileUploadItem {
  /// Creates an item.
  const OhmyuiFileUploadItem({
    required this.file,
    this.status = OhmyuiFileUploadStatus.ready,
    this.progress,
    this.errorMessage = '',
  });

  /// The file.
  final OhmyuiFile file;

  /// State of the upload.
  final OhmyuiFileUploadStatus status;

  /// How much is uploaded, from 0 to 100. Null when nobody knows it.
  final double? progress;

  /// Why the upload failed. When empty, "Upload failed" in the language of the
  /// application.
  final String errorMessage;
}

/// Why an upload field does not take a file.
enum OhmyuiFileRejectionReason {
  /// Its type is not accepted.
  type,

  /// It is too large.
  size,

  /// There are already enough files.
  count,
}

/// File that an upload field does not take.
@immutable
class OhmyuiFileRejection {
  /// Creates a rejection.
  const OhmyuiFileRejection(this.file, this.reason);

  /// The file.
  final OhmyuiFile file;

  /// Why the field does not take it.
  final OhmyuiFileRejectionReason reason;
}
