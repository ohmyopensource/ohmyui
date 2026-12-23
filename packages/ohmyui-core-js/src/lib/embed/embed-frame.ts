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
 * @file embed-frame.ts
 * @description What an embedded page may be and may do: the check of its
 * address, the sandbox levels and the permissions, as the attributes of its
 * iframe.
 */

/**
 * What the embedded page may do: `strict` nothing, `safe` run scripts with
 * its own origin, `forms` and `popups` also send forms or open windows,
 * `full` everything a page may need, `none` no sandbox at all.
 */
export type EmbedSandbox =
  'strict' | 'safe' | 'forms' | 'popups' | 'full' | 'none';

const SAFE = ['allow-same-origin', 'allow-scripts'];

/** `sandbox` attribute of each level, or null for no attribute. */
export const EMBED_SANDBOX: Readonly<Record<EmbedSandbox, string | null>> = {
  strict: '',
  safe: SAFE.join(' '),
  forms: [...SAFE, 'allow-forms'].join(' '),
  popups: [...SAFE, 'allow-popups'].join(' '),
  full: [
    ...SAFE,
    'allow-forms',
    'allow-popups',
    'allow-pointer-lock',
    'allow-top-navigation',
  ].join(' '),
  none: null,
};

/** Permissions that an embedded page asks for separately. */
export interface EmbedPermissions {
  /** Whether the page may use the camera. */
  camera: boolean;
  /** Whether the page may use the microphone. */
  microphone: boolean;
  /** Whether the page may go fullscreen. */
  fullscreen: boolean;
  /** Whether the page may play media on its own. */
  autoplay: boolean;
}

/**
 * `allow` attribute of the iframe, empty without permissions.
 *
 * @param permissions Permissions of the page.
 */
export function embedAllow(permissions: EmbedPermissions): string {
  return [
    permissions.camera ? 'camera' : '',
    permissions.microphone ? 'microphone' : '',
    permissions.fullscreen ? 'fullscreen' : '',
    permissions.autoplay ? 'autoplay' : '',
  ]
    .filter(Boolean)
    .join('; ');
}

/**
 * Absolute address of a page to embed. Only `http` and `https` addresses can
 * be embedded: the others, such as `javascript:`, give null.
 *
 * @param src Address, absolute or relative.
 * @param baseUrl Address of the page around it, for relative addresses.
 */
export function embedUrl(src: string, baseUrl: string): string | null {
  if (!src) return null;
  try {
    const url = new URL(src, baseUrl);
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null;
  } catch {
    return null;
  }
}
