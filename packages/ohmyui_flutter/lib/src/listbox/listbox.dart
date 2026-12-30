// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file listbox.dart
// @description Options of the lists that open below a field: the comparison of
// texts without case and accents, the search, the groups and the moves between
// the options.

/// Option of a list.
abstract interface class ListboxItem {
  /// Text of the option.
  String get label;

  /// Second line of the option.
  String get description;

  /// Name of the group of the option.
  String get group;

  /// Whether the option cannot be chosen.
  bool get disabled;
}

/// How the text that the user types filters the options.
enum ListboxFilter {
  /// The options with the text anywhere in their label.
  contains,

  /// The options whose label starts with the text.
  startsWith,

  /// Every option: they come already filtered, such as from a server.
  none,
}

/// Letters with an accent, by the letter without it.
const Map<String, String> _accented = <String, String>{
  'a': 'àáâãäåāăąǎǟǡǻȁȃȧḁạảấầẩẫậắằẳẵặ',
  'b': 'ḃḅḇ',
  'c': 'çćĉċčḉ',
  'd': 'ďḋḍḏḑḓ',
  'e': 'èéêëēĕėęěȅȇȩḕḗḙḛḝẹẻẽếềểễệ',
  'f': 'ḟ',
  'g': 'ĝğġģǧǵḡ',
  'h': 'ĥȟḣḥḧḩḫ',
  'i': 'ìíîïĩīĭįǐȉȋḭḯỉị',
  'j': 'ĵ',
  'k': 'ķǩḱḳḵ',
  'l': 'ĺļľḷḹḻḽ',
  'm': 'ḿṁṃ',
  'n': 'ñńņňǹṅṇṉṋ',
  'o': 'òóôõöōŏőơǒǫǭȍȏȫȭȯȱṍṏṑṓọỏốồổỗộớờởỡợ',
  'p': 'ṕṗ',
  'r': 'ŕŗřȑȓṙṛṝṟ',
  's': 'śŝşšșṡṣṥṧṩ',
  't': 'ţťțṫṭṯṱ',
  'u': 'ùúûüũūŭůűųưǔǖǘǚǜȕȗṳṵṷṹṻụủứừửữự',
  'v': 'ṽṿ',
  'w': 'ŵẁẃẅẇẉ',
  'x': 'ẋẍ',
  'y': 'ýÿŷȳẏỳỵỷỹ',
  'z': 'źżžẑẓẕ',
  'α': 'ά',
  'ε': 'έ',
  'η': 'ή',
  'ι': 'ίϊΐ',
  'ο': 'ό',
  'σ': 'ς',
  'υ': 'ύϋΰ',
  'ω': 'ώ',
  'е': 'ёѐ',
  'и': 'йѝ',
  'і': 'ї',
  'г': 'ѓ',
  'к': 'ќ',
  'у': 'ў',
};

final Map<int, String> _plainLetters = <int, String>{
  for (final MapEntry<String, String>(key: String letter, value: String others)
      in _accented.entries)
    for (final int other in others.runes) other: letter,
};

/// [text] in lower case and without accents, to compare texts.
String foldText(String text) {
  final StringBuffer result = StringBuffer();
  for (final int letter in text.toLowerCase().runes) {
    // An accent can also be a character of its own, after its letter.
    if (letter >= 0x300 && letter <= 0x36F) continue;
    result.write(_plainLetters[letter] ?? String.fromCharCode(letter));
  }
  return result.toString();
}

/// Part of a label, and whether it is the text that the user typed.
typedef LabelPart = ({String text, bool isMatch});

/// Start and end of the text that the user typed in a [label], or null when the
/// label does not have it.
(int, int)? matchRange(String label, String query) {
  final String term = foldText(query.trim());
  if (term == '') return null;
  // Each letter that is compared points to its place in the label, also where
  // the two texts do not have the same length.
  final StringBuffer folded = StringBuffer();
  final List<int> starts = <int>[];
  final List<int> ends = <int>[];
  int place = 0;
  for (final int letter in label.runes) {
    final String character = String.fromCharCode(letter);
    final String plain = foldText(character);
    final int next = place + character.length;
    if (plain == '' && ends.isNotEmpty) {
      ends.last = next;
    }
    for (int index = 0; index < plain.length; index++) {
      starts.add(place);
      ends.add(next);
    }
    folded.write(plain);
    place = next;
  }
  final int start = folded.toString().indexOf(term);
  return start < 0 ? null : (starts[start], ends[start + term.length - 1]);
}

/// Parts of a [label] around the text that the user typed.
List<LabelPart> splitMatch(String label, String query) {
  final (int, int)? range = matchRange(label, query);
  if (range == null) return <LabelPart>[(text: label, isMatch: false)];
  final (int start, int end) = range;
  return <LabelPart>[
    if (start > 0) (text: label.substring(0, start), isMatch: false),
    (text: label.substring(start, end), isMatch: true),
    if (end < label.length) (text: label.substring(end), isMatch: false),
  ];
}

/// Options whose label has the text that the user typed, in the order of the
/// list: the groups one after the other, from the one of the first option.
List<T> searchItems<T extends ListboxItem>(
  List<T> items,
  String query, {
  ListboxFilter filter = ListboxFilter.contains,
}) {
  final Map<String, List<T>> groups = <String, List<T>>{};
  for (final T item in items) {
    if (!_isFound(item.label, query, filter)) continue;
    (groups[item.group] ??= <T>[]).add(item);
  }
  return <T>[for (final List<T> group in groups.values) ...group];
}

bool _isFound(String label, String query, ListboxFilter filter) {
  if (query.trim() == '') return true;
  return switch (filter) {
    ListboxFilter.contains => matchRange(label, query) != null,
    ListboxFilter.startsWith => matchRange(label, query)?.$1 == 0,
    ListboxFilter.none => true,
  };
}

/// Index of the option that can be chosen whose label is the text that the user
/// typed, or -1.
int labelIndex(List<ListboxItem> items, String text) {
  final String term = foldText(text.trim());
  return items.indexWhere(
    (ListboxItem item) => !item.disabled && foldText(item.label) == term,
  );
}

/// Index of the first option that can be chosen, or -1.
int firstEnabled(List<ListboxItem> items) =>
    items.indexWhere((ListboxItem item) => !item.disabled);

/// Index of the last option that can be chosen, or -1.
int lastEnabled(List<ListboxItem> items) =>
    items.lastIndexWhere((ListboxItem item) => !item.disabled);

/// Index of the option that can be chosen after [index], or before it with a
/// negative [step]. At the ends of the list it is still [index].
int stepEnabled(List<ListboxItem> items, int index, int step) {
  if (index < 0) return step > 0 ? firstEnabled(items) : lastEnabled(items);
  for (
    int next = index + step;
    next >= 0 && next < items.length;
    next += step
  ) {
    if (!items[next].disabled) return next;
  }
  return index;
}

/// Index of the next option after [index] that starts with the letters that the
/// user [typed], or -1. The same letter again goes through the options that
/// start with it.
int typedIndex(List<ListboxItem> items, int index, String typed) {
  final String letters = foldText(typed);
  if (letters == '') return -1;
  final String first = letters.substring(0, 1);
  final String term = letters.replaceAll(first, '') == '' ? first : letters;
  final int start = term.length == 1 ? index + 1 : (index < 0 ? 0 : index);
  for (int step = 0; step < items.length; step++) {
    final int next = (start + step) % items.length;
    if (!items[next].disabled && foldText(items[next].label).startsWith(term)) {
      return next;
    }
  }
  return -1;
}
