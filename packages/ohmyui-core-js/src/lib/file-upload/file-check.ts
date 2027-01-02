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
 * @file file-check.ts
 * @description Files of an upload field and of the chat components: the check
 * of the chosen files against the accepted types, the size and the number,
 * the size and the kind of a file, and the texts about a file.
 */

import type { OhmyuiLocale, OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';

/** State of a file: chosen, uploading, uploaded or failed. */
export type FileUploadStatus = 'ready' | 'uploading' | 'done' | 'error';

/** A chosen file and the state of its upload. */
export interface FileUploadItem {
  /** The file. */
  file: File;
  /** State of the upload; `ready` when missing. */
  status?: FileUploadStatus;
  /**
   * Share of the upload done, from 0 to 100, while `status` is
   * `uploading`; null when unknown.
   */
  progress?: number | null;
  /** Message shown when `status` is `error`, in place of the default one. */
  error?: string;
}

/** Why a file was not added. */
export type FileUploadRejectReason = 'type' | 'size' | 'count';

/** A file that was not added, and why. */
export interface FileUploadRejection {
  /** The file that was not added. */
  file: File;
  /** The rule that the file breaks: its type, its size or the number of files. */
  reason: FileUploadRejectReason;
}

/** Rules that the files of a field follow. */
export interface FileUploadRules {
  /** Accepted types, as the `accept` of a file input; empty for all. */
  accept: string;
  /** Whether the field holds more than one file. */
  multiple: boolean;
  /** Largest size of a file in bytes, or null. */
  maxSize: number | null;
  /** Largest number of files with `multiple`, or null. */
  maxFiles: number | null;
}

/** Kind of a file, which has its own icon. */
export type FileKind =
  'image' | 'video' | 'audio' | 'text' | 'archive' | 'file';

/** Symbols of the units of the file sizes, by powers of 1000 (SI). */
const SIZE_UNITS = ['B', 'kB', 'MB', 'GB'];

/** Archive types. */
const ARCHIVE = /zip|compressed|tar|gzip|7z|rar/;

/** Kinds that are the first part of the MIME type. */
const TYPE_KINDS: readonly string[] = ['image', 'video', 'audio', 'text'];

/**
 * Formats a size in bytes in a language, as "1.5 MB" or "1,5 MB". The
 * numbers follow the language; the unit symbols are the same in every
 * language.
 *
 * @param bytes The size.
 * @param locale The language.
 */
export function formatFileSize(bytes: number, locale: OhmyuiLocale): string {
  let value = Math.max(0, bytes);
  let unit = 0;
  while (value >= 1000 && unit < SIZE_UNITS.length - 1) {
    value /= 1000;
    unit++;
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${number} ${SIZE_UNITS[unit]}`;
}

/**
 * Whether a file matches an `accept` list, as the file picker reads it:
 * extensions (`.pdf`), MIME types (`image/png`) and groups (`image/*`),
 * separated by commas. An empty list accepts every file.
 *
 * @param file The file.
 * @param accept The list.
 */
export function acceptsFile(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

/**
 * Kind of a file type: images, videos, audio, texts and PDF, archives, or a
 * generic file.
 *
 * @param type The MIME type of the file.
 */
export function fileKind(type: string): FileKind {
  const lower = type.toLowerCase();
  if (ARCHIVE.test(lower)) return 'archive';
  if (lower === 'application/pdf') return 'text';
  const group = lower.split('/')[0];
  return TYPE_KINDS.includes(group) ? (group as FileKind) : 'file';
}

/**
 * Splits the chosen files between the ones that follow the rules and the
 * rejected ones. Without `multiple` a new file replaces the one of the field.
 *
 * @param files The files, in the order they were chosen.
 * @param count Number of files already in the field.
 * @param rules Rules of the field.
 */
export function checkFiles(
  files: readonly File[],
  count: number,
  rules: FileUploadRules,
): { accepted: File[]; rejected: FileUploadRejection[] } {
  const accepted: File[] = [];
  const rejected: FileUploadRejection[] = [];
  let room = 1;
  if (rules.multiple) {
    room =
      rules.maxFiles === null ? Infinity : Math.max(0, rules.maxFiles - count);
  }
  for (const file of files) {
    if (!acceptsFile(file, rules.accept)) {
      rejected.push({ file, reason: 'type' });
    } else if (rules.maxSize !== null && file.size > rules.maxSize) {
      rejected.push({ file, reason: 'size' });
    } else if (accepted.length >= room) {
      rejected.push({ file, reason: 'count' });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}

/**
 * Message that tells why a file was not added.
 *
 * @param rejection The file and the reason.
 * @param rules Rules of the field.
 * @param texts Texts in the current language.
 * @param locale The language of the size.
 */
export function fileRejectionText(
  rejection: FileUploadRejection,
  rules: FileUploadRules,
  texts: OhmyuiMessages['fileUpload'],
  locale: OhmyuiLocale,
): string {
  const { name } = rejection.file;
  if (rejection.reason === 'type') {
    return interpolate(texts.rejectedType, { name });
  }
  if (rejection.reason === 'size') {
    const size = formatFileSize(rules.maxSize ?? 0, locale);
    return interpolate(texts.rejectedSize, { name, size });
  }
  return rules.multiple
    ? interpolate(texts.rejectedCount, { name, count: rules.maxFiles ?? 0 })
    : interpolate(texts.rejectedSingle, { name });
}

/**
 * Text of the state of a file: the share of the upload, its end or its error;
 * empty for a file that is only chosen.
 *
 * @param item The file.
 * @param texts Texts in the current language.
 */
export function fileStatusText(
  item: FileUploadItem,
  texts: OhmyuiMessages['fileUpload'],
): string {
  switch (item.status) {
    case 'uploading':
      return typeof item.progress === 'number'
        ? `${Math.round(Math.min(100, Math.max(0, item.progress)))}%`
        : '';
    case 'done':
      return texts.done;
    case 'error':
      return item.error || texts.failed;
    default:
      return '';
  }
}
