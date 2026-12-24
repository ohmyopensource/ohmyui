/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file file-type-icon.tsx
 * @description FileTypeIcon: the icon of the kind of a file, for FileUpload
 * and the chat components. It is not part of the public API.
 */

import {
  File as FileIcon,
  FileArchive,
  FileHeadphone,
  FileImage,
  FilePlay,
  FileText,
  type LucideIcon,
} from 'lucide-react';
import { fileKind, type FileKind } from '@ohmyopensource/ohmyui-core-js';

/** Icon of each kind of file. */
const KIND_ICONS: Record<FileKind, LucideIcon> = {
  image: FileImage,
  video: FilePlay,
  audio: FileHeadphone,
  text: FileText,
  archive: FileArchive,
  file: FileIcon,
};

/**
 * Icon of a file type: images, videos, audio, texts and PDF, archives, or a
 * generic file.
 */
export function FileTypeIcon({ type }: { type: string }) {
  const Icon = KIND_ICONS[fileKind(type)];
  return <Icon />;
}
