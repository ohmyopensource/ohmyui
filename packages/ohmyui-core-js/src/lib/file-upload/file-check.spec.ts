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
 * @file file-check.spec.ts
 * @description Unit tests of the files of an upload field: the accepted types,
 * the size and the kind of a file, the check of the chosen files and the texts
 * about a file.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  acceptsFile,
  checkFiles,
  fileKind,
  fileRejectionText,
  fileStatusText,
  formatFileSize,
  type FileUploadRules,
} from './file-check.js';

const english = OHMYUI_TRANSLATIONS.en.fileUpload;
const italian = OHMYUI_TRANSLATIONS.it.fileUpload;

const rules: FileUploadRules = {
  accept: '',
  multiple: true,
  maxSize: null,
  maxFiles: null,
};

/** A file of a name, a type and a size in bytes. */
function file(name: string, type = 'text/plain', size = 1500): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('acceptsFile', () => {
  it('should check a file against an accept list', () => {
    const photo = file('Photo.PNG', 'image/png');
    expect(acceptsFile(photo, '')).toBe(true);
    expect(acceptsFile(photo, '.png, .jpg')).toBe(true);
    expect(acceptsFile(photo, 'image/*')).toBe(true);
    expect(acceptsFile(photo, 'image/jpeg,.pdf')).toBe(false);
    expect(
      acceptsFile(file('a.pdf', 'application/pdf'), 'application/pdf'),
    ).toBe(true);
  });
});

describe('formatFileSize', () => {
  it('should format the size of a file in each language', () => {
    expect(formatFileSize(800, 'en')).toBe('800 B');
    expect(formatFileSize(2_500_000_000_000, 'en')).toBe('2,500 GB');
    expect(formatFileSize(1500, 'en')).toBe('1.5 kB');
    expect(formatFileSize(2_400_000, 'it')).toBe('2,4 MB');
  });
});

describe('fileKind', () => {
  it('should tell the kind of a file from its type', () => {
    expect(fileKind('image/png')).toBe('image');
    expect(fileKind('Video/MP4')).toBe('video');
    expect(fileKind('audio/mpeg')).toBe('audio');
    expect(fileKind('text/csv')).toBe('text');
    expect(fileKind('application/pdf')).toBe('text');
    expect(fileKind('application/x-7z-compressed')).toBe('archive');
    expect(fileKind('application/json')).toBe('file');
    expect(fileKind('')).toBe('file');
  });
});

describe('checkFiles', () => {
  it('should reject files by type, size and number', () => {
    const files = [
      file('one.png', 'image/png'),
      file('anim.gif', 'image/gif'),
      file('big.png', 'image/png', 5000),
      file('two.png', 'image/png'),
    ];
    const { accepted, rejected } = checkFiles(files, 1, {
      accept: '.png',
      multiple: true,
      maxSize: 2000,
      maxFiles: 2,
    });
    expect(accepted).toEqual([files[0]]);
    expect(rejected).toEqual([
      { file: files[1], reason: 'type' },
      { file: files[2], reason: 'size' },
      { file: files[3], reason: 'count' },
    ]);
  });

  it('should keep one file without multiple, also in place of another', () => {
    const files = [file('a.txt'), file('b.txt')];
    const single = { ...rules, multiple: false };
    expect(checkFiles(files, 1, single).accepted).toEqual([files[0]]);
    expect(checkFiles(files, 1, single).rejected[0].reason).toBe('count');
    expect(checkFiles(files, 7, rules).accepted).toEqual(files);
  });
});

describe('texts of a file', () => {
  it('should tell why a file was not added', () => {
    const limits = { ...rules, maxSize: 2_500_000, maxFiles: 3 };
    const text = (reason: 'type' | 'size' | 'count', multiple = true) =>
      fileRejectionText(
        { file: file('a.txt'), reason },
        { ...limits, multiple },
        english,
        'en',
      );
    expect(text('type')).toBe('a.txt: this type of file is not accepted.');
    expect(text('size')).toBe('a.txt: the file is larger than 2.5 MB.');
    expect(text('count')).toBe('a.txt: you can add up to 3 files.');
    expect(text('count', false)).toBe('a.txt: you can add only one file.');
    expect(
      fileRejectionText(
        { file: file('a.txt'), reason: 'size' },
        limits,
        italian,
        'it',
      ),
    ).toBe('a.txt: il file supera 2,5 MB.');
  });

  it('should tell the state of an upload', () => {
    const item = { file: file('a.txt') };
    expect(fileStatusText(item, english)).toBe('');
    expect(
      fileStatusText({ ...item, status: 'uploading', progress: 40.4 }, english),
    ).toBe('40%');
    expect(fileStatusText({ ...item, status: 'uploading' }, english)).toBe('');
    expect(fileStatusText({ ...item, status: 'done' }, english)).toBe(
      'Uploaded',
    );
    expect(fileStatusText({ ...item, status: 'error' }, english)).toBe(
      'Upload failed',
    );
    expect(
      fileStatusText({ ...item, status: 'error', error: 'Busy.' }, english),
    ).toBe('Busy.');
  });
});
