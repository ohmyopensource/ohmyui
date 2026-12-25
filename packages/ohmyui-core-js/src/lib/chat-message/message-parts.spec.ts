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
 * @file message-parts.spec.ts
 * @description Unit tests of the parts of a message: its place in a group, its
 * attachments and the number of messages in a badge.
 */

import { describe, expect, it } from 'vitest';
import {
  attachmentPreview,
  endsChatGroup,
  messageCount,
  splitAttachments,
  startsChatGroup,
  type ChatMessageGroupPosition,
} from './message-parts.js';

describe('the place in a group', () => {
  const positions: ChatMessageGroupPosition[] = [
    'single',
    'first',
    'middle',
    'last',
  ];

  it('should know the first and the last message', () => {
    expect(positions.filter(startsChatGroup)).toEqual(['single', 'first']);
    expect(positions.filter(endsChatGroup)).toEqual(['single', 'last']);
  });
});

describe('splitAttachments', () => {
  it('should separate the images with a preview from the files', () => {
    const board = { name: 'board.jpg', type: 'IMAGE/JPEG', url: '/board.jpg' };
    const slides = { name: 'slides.pdf', type: 'application/pdf' };
    const map = { name: 'map', thumbnail: '/map-small.png' };
    // An image without an address has no preview.
    const photo = { name: 'photo.png', type: 'image/png' };
    const notes = { name: 'notes' };
    expect(splitAttachments([board, slides, map, photo, notes])).toEqual({
      images: [
        { attachment: board, index: 0 },
        { attachment: map, index: 2 },
      ],
      files: [
        { attachment: slides, index: 1 },
        { attachment: photo, index: 3 },
        { attachment: notes, index: 4 },
      ],
    });
  });
});

describe('attachmentPreview', () => {
  it('should prefer the small preview', () => {
    const image = { name: 'a', url: '/a.png' };
    expect(attachmentPreview(image)).toBe('/a.png');
    expect(attachmentPreview({ ...image, thumbnail: '/s.png' })).toBe('/s.png');
    expect(attachmentPreview({ name: 'a' })).toBe('');
  });
});

describe('messageCount', () => {
  it('should stop at 99', () => {
    expect(messageCount(3)).toBe('3');
    expect(messageCount(99)).toBe('99');
    expect(messageCount(250)).toBe('99+');
  });
});
