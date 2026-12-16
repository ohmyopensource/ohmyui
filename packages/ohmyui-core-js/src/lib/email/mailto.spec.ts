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
 * @file mailto.spec.ts
 * @description Unit tests of the `mailto:` URLs: the plain address, the
 * subject and the body, and their encoding.
 */

import { describe, it, expect } from 'vitest';
import { mailtoUrl } from './mailto.js';

describe('mailtoUrl', () => {
  it('should give the plain address without subject and body', () => {
    expect(mailtoUrl('ciao@ohmyopensource.dev')).toBe(
      'mailto:ciao@ohmyopensource.dev',
    );
  });

  it('should leave out empty fields', () => {
    expect(
      mailtoUrl('ciao@ohmyopensource.dev', { subject: '', body: '' }),
    ).toBe('mailto:ciao@ohmyopensource.dev');
  });

  it('should add the subject and the body, in this order', () => {
    expect(
      mailtoUrl('ciao@ohmyopensource.dev', { body: 'Body', subject: 'Hi' }),
    ).toBe('mailto:ciao@ohmyopensource.dev?subject=Hi&body=Body');
  });

  it('should write spaces as %20, not as +', () => {
    expect(
      mailtoUrl('ciao@ohmyopensource.dev', {
        subject: 'Richiesta di supporto',
      }),
    ).toBe('mailto:ciao@ohmyopensource.dev?subject=Richiesta%20di%20supporto');
  });

  it('should encode the reserved characters of the fields', () => {
    expect(
      mailtoUrl('ciao@ohmyopensource.dev', { subject: 'A&B = 100% sure?' }),
    ).toBe(
      'mailto:ciao@ohmyopensource.dev?subject=A%26B%20%3D%20100%25%20sure%3F',
    );
  });

  it('should write the line breaks of the body as CRLF', () => {
    expect(
      mailtoUrl('ciao@ohmyopensource.dev', { body: 'Hi,\nthanks\r\nLuca' }),
    ).toBe('mailto:ciao@ohmyopensource.dev?body=Hi%2C%0D%0Athanks%0D%0ALuca');
  });
});
