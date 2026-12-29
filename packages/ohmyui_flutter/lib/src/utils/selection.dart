// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file selection.dart
// @description Keys of the chosen rows of a list or of a table.

/// The [selection] with a [key] added, or removed when it is there.
Set<T> toggleKey<T>(Set<T> selection, T key) => selection.contains(key)
    ? <T>{
        for (final T other in selection)
          if (other != key) other,
      }
    : <T>{...selection, key};

/// The [selection] with all the [keys] of the rows that show, or without them
/// when they are all there. The keys of the other rows stay.
Set<T> toggleAllKeys<T>(Set<T> selection, Set<T> keys) =>
    selection.containsAll(keys)
    ? selection.difference(keys)
    : selection.union(keys);
