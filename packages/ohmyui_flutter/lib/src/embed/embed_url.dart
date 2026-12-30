// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file embed_url.dart
// @description Check of the address of a page to embed.

/// Address of a page to embed, or null when it is not one.
///
/// Only `http` and `https` addresses can be embedded: the others, such as
/// `javascript:`, give null. A relative address works only on the web, where it
/// starts from the one of the application.
Uri? embedUrl(String src) {
  final Uri? address = src == '' ? null : Uri.tryParse(src);
  if (address == null) return null;
  final Uri url = Uri.base.resolveUri(address);
  final bool isPage = url.isScheme('https') || url.isScheme('http');
  return isPage && url.host != '' ? url : null;
}
