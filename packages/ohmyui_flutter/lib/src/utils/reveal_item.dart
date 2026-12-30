// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reveal_item.dart
// @description Scrolls a list, or the page, to the item that takes the focus.

import 'package:flutter/widgets.dart';

/// Moves the least that shows the whole item.
const List<ScrollPositionAlignmentPolicy> _policies =
    <ScrollPositionAlignmentPolicy>[
      ScrollPositionAlignmentPolicy.keepVisibleAtEnd,
      ScrollPositionAlignmentPolicy.keepVisibleAtStart,
    ];

/// Scrolls the list of [scroll], and not the page around it, to the item that
/// has the focus [node], when it is not in sight.
void revealItem(ScrollController scroll, FocusNode node) {
  final RenderObject? item = node.context?.findRenderObject();
  if (item == null || !scroll.hasClients) return;
  for (final ScrollPositionAlignmentPolicy policy in _policies) {
    scroll.position.ensureVisible(item, alignmentPolicy: policy);
  }
}

/// Scrolls the list and the page around it to the item that has the focus
/// [node], when it is not in sight.
void revealInPage(FocusNode node) {
  final BuildContext? item = node.context;
  if (item == null || !item.mounted) return;
  for (final ScrollPositionAlignmentPolicy policy in _policies) {
    Scrollable.ensureVisible(item, alignmentPolicy: policy);
  }
}
