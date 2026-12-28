// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reveal_item.dart
// @description Scrolls a list to the item that takes the focus.

import 'package:flutter/widgets.dart';

/// Scrolls the list of [scroll], and not the page around it, to the item that
/// has the focus [node], when it is not in sight.
void revealItem(ScrollController scroll, FocusNode node) {
  final RenderObject? item = node.context?.findRenderObject();
  if (item == null || !scroll.hasClients) return;
  for (final ScrollPositionAlignmentPolicy policy
      in const <ScrollPositionAlignmentPolicy>[
        ScrollPositionAlignmentPolicy.keepVisibleAtEnd,
        ScrollPositionAlignmentPolicy.keepVisibleAtStart,
      ]) {
    scroll.position.ensureVisible(item, alignmentPolicy: policy);
  }
}
