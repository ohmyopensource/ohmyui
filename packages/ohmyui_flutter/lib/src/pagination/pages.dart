// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pages.dart
// @description Pages of a list split into pages: how many there are, and the
// ones to show, with an ellipsis in place of the others.

import 'dart:math' as math;

/// Number of pages of a list, at least 1.
int pageCount(int totalItems, int pageSize) =>
    math.max(1, (totalItems / pageSize).ceil());

/// Pages to show: the first and the last one, and the ones around
/// [currentPage]. A null stands for the pages that are left out.
///
/// The pages are at most [maxVisiblePages], the first and the last included.
List<int?> pageList({
  required int totalPages,
  required int currentPage,
  required int maxVisiblePages,
}) {
  if (totalPages <= maxVisiblePages) {
    return <int?>[for (int page = 1; page <= totalPages; page++) page];
  }
  final int inner = maxVisiblePages - 2;
  int start = math.max(2, currentPage - inner ~/ 2);
  int end = start + inner - 1;
  if (end >= totalPages) {
    end = totalPages - 1;
    start = math.max(2, end - inner + 1);
  }
  return <int?>[
    1,
    if (start > 2) null,
    for (int page = start; page <= end; page++) page,
    if (end < totalPages - 1) null,
    totalPages,
  ];
}
