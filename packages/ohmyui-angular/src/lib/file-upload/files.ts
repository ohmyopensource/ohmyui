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
 * @file files.ts
 * @description Icon of a file type, for FileUpload and the chat components.
 * It is not part of the public API.
 */

import {
  LucideFile,
  LucideFileArchive,
  LucideFileHeadphone,
  LucideFileImage,
  LucideFilePlay,
  LucideFileText,
  LucideIconData,
} from '@lucide/angular';
import { fileKind, type FileKind } from '@ohmyopensource/ohmyui-core-js';
import type { LucideIconClass } from '../icon/lucide-icon-class';

/** Icon of each kind of file, as a class (see `LucideIconClass`). */
const KIND_ICONS: Record<FileKind, LucideIconClass> = {
  image: LucideFileImage,
  video: LucideFilePlay,
  audio: LucideFileHeadphone,
  text: LucideFileText,
  archive: LucideFileArchive,
  file: LucideFile,
};

/**
 * Icon of a file type: images, videos, audio, texts and PDF, archives, or a
 * generic file.
 *
 * @param type The MIME type of the file.
 * @returns The Lucide icon.
 */
export function fileTypeIcon(type: string): LucideIconData {
  return KIND_ICONS[fileKind(type)].icon;
}
