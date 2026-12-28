// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_rules.dart
// @description Rules of a field with tags: the check of a new tag against the
// suggestions, the limit and the tags already there, the split of a list and
// the suggestions that match the typed text.

import '../listbox/listbox.dart';

/// Why a text does not become a tag.
enum TagRefusal {
  /// It is empty.
  empty,

  /// It is not one of the suggestions.
  unknown,

  /// The tags reached the limit.
  limit,

  /// The tag is already there.
  duplicate,
}

/// Tag of a text, and why it is not added, or null.
typedef TagCheck = ({String tag, TagRefusal? refusal});

/// Suggestion in the list of a field with tags.
class TagSuggestion implements ListboxItem {
  /// Creates a suggestion.
  const TagSuggestion(this.label);

  @override
  final String label;

  @override
  String get description => '';

  @override
  String get group => '';

  @override
  bool get disabled => false;
}

/// Tag of a [text]: the text without the spaces around it, written as the
/// suggestion that it matches.
///
/// The [tags] are the ones already added; without a [maxTags] there is no
/// limit.
TagCheck checkTag(
  String text,
  List<String> tags, {
  required List<String>? suggestions,
  required bool allowCustom,
  required bool allowDuplicates,
  required int? maxTags,
}) {
  final String trimmed = text.trim();
  final String term = foldText(trimmed);
  bool isSame(String other) => foldText(other) == term;
  final String? suggestion = suggestions?.where(isSame).firstOrNull;
  return (
    tag: suggestion ?? trimmed,
    refusal: trimmed == ''
        ? TagRefusal.empty
        : suggestion == null && !allowCustom
        ? TagRefusal.unknown
        : maxTags != null && tags.length >= maxTags
        ? TagRefusal.limit
        : !allowDuplicates && tags.any(isSame)
        ? TagRefusal.duplicate
        : null,
  );
}

/// Parts of a [text] between the separators, or null when it has none of them.
List<String>? splitTags(String text, List<String> separators) {
  final String pattern = <String>[
    for (final String separator in separators)
      if (separator != '') RegExp.escape(separator),
  ].join('|');
  if (pattern == '') return null;
  final List<String> parts = text.split(RegExp(pattern));
  return parts.length > 1 ? parts : null;
}

/// Suggestions that match the typed [text] and are not [tags] yet. An empty
/// text keeps all of them.
List<TagSuggestion> suggestTags(
  List<String> suggestions,
  List<String> tags,
  String text,
) {
  final Set<String> taken = <String>{
    for (final String tag in tags) foldText(tag),
  };
  return searchItems(<TagSuggestion>[
    for (final String suggestion in suggestions)
      if (!taken.contains(foldText(suggestion))) TagSuggestion(suggestion),
  ], text);
}
