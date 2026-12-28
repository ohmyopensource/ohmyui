// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file mailto.dart
// @description `mailto:` addresses with a prefilled subject and body, encoded as
// RFC 6068 asks: spaces as `%20`, which mail clients read as spaces, unlike `+`,
// and line breaks as `%0D%0A`.

/// `mailto:` address of [email], with the subject and the body when they are not
/// empty.
Uri mailtoUri(String email, {String subject = '', String body = ''}) {
  final String fields = <String>[
    if (subject != '') 'subject=${_encode(subject)}',
    if (body != '') 'body=${_encode(body)}',
  ].join('&');
  return Uri.parse('mailto:$email${fields == '' ? '' : '?$fields'}');
}

/// Field of a `mailto:` address, with its line breaks as CRLF.
String _encode(String value) =>
    Uri.encodeComponent(value.replaceAll(RegExp(r'\r?\n'), '\r\n'));
