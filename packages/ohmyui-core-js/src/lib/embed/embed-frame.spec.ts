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
 * @file embed-frame.spec.ts
 * @description Unit tests of the attributes of an embedded page: the
 * addresses that can be embedded, the sandbox levels and the permissions.
 */

import { describe, expect, it } from 'vitest';
import { EMBED_SANDBOX, embedAllow, embedUrl } from './embed-frame.js';

const BASE = 'https://example.com/docs/';

describe('embedUrl', () => {
  it('should give the absolute address of http and https pages', () => {
    expect(embedUrl('https://maps.example.com/rome', BASE)).toBe(
      'https://maps.example.com/rome',
    );
    expect(embedUrl('http://example.org', BASE)).toBe('http://example.org/');
    expect(embedUrl('map.html?city=rome', BASE)).toBe(
      'https://example.com/docs/map.html?city=rome',
    );
  });

  it('should refuse the other addresses', () => {
    for (const src of [
      '',
      'javascript:alert(1)',
      'data:text/html,hi',
      'https://',
    ]) {
      expect(embedUrl(src, BASE)).toBeNull();
    }
  });
});

describe('EMBED_SANDBOX', () => {
  it('should allow more at each level', () => {
    expect(EMBED_SANDBOX.strict).toBe('');
    expect(EMBED_SANDBOX.safe).toBe('allow-same-origin allow-scripts');
    expect(EMBED_SANDBOX.forms).toContain('allow-forms');
    expect(EMBED_SANDBOX.popups).toContain('allow-popups');
    expect(EMBED_SANDBOX.full).toContain('allow-top-navigation');
    expect(EMBED_SANDBOX.none).toBeNull();
  });
});

describe('embedAllow', () => {
  it('should list the permissions of the page', () => {
    const none = {
      camera: false,
      microphone: false,
      fullscreen: false,
      autoplay: false,
    };
    expect(embedAllow(none)).toBe('');
    expect(embedAllow({ ...none, camera: true, autoplay: true })).toBe(
      'camera; autoplay',
    );
  });
});
