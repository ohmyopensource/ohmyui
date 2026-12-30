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
 * @file mailto.ts
 * @description `mailto:` URLs with a prefilled subject and body, encoded as
 * RFC 6068 asks: spaces as `%20`, which mail clients read as spaces, unlike
 * `+`, and line breaks as `%0D%0A`.
 */

/** Fields prefilled in the email of a `mailto:` URL. */
export interface MailtoFields {
  /** Subject of the email. */
  subject?: string;
  /** Body of the email. */
  body?: string;
}

/**
 * Encodes a field of a `mailto:` URL, with its line breaks as CRLF.
 *
 * @param value Text of the field.
 */
function encodeField(value: string): string {
  return encodeURIComponent(value.replace(/\r?\n/g, '\r\n'));
}

/**
 * `mailto:` URL of an address, with the subject and the body when they are
 * not empty.
 *
 * @param address Email address.
 * @param fields Subject and body of the email.
 */
export function mailtoUrl(address: string, fields: MailtoFields = {}): string {
  const params: string[] = [];
  if (fields.subject) params.push(`subject=${encodeField(fields.subject)}`);
  if (fields.body) params.push(`body=${encodeField(fields.body)}`);
  return `mailto:${address}${params.length ? `?${params.join('&')}` : ''}`;
}
