// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_list.dart
// @description Use cases of OhmyuiVirtualList.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the virtual list.
final WidgetbookComponent virtualListComponent = WidgetbookComponent(
  name: 'VirtualList',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Rows of different heights',
      child: SizedBox(
        width: 360,
        child: OhmyuiVirtualList<int>(
          semanticLabel: 'Messages',
          items: _numbers(5000),
          itemBuilder: (BuildContext context, int item, int index) =>
              _Bubble(number: item),
          framed: true,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Chat',
      child: const SizedBox(width: 360, child: _ChatExample()),
    ),
    WidgetbookUseCase.child(
      name: 'More rows at the end',
      child: const SizedBox(width: 360, child: _MoreExample()),
    ),
    WidgetbookUseCase.child(
      name: 'Scroll to a row',
      child: const SizedBox(width: 360, child: _ScrollExample()),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: Showcase(width: 320, <String, Widget>{
        'loading': _students(_numbers(3), height: 260, loading: true),
        'empty': _students(const <int>[]),
      }),
    ),
  ],
);

const List<String> _names = <String>[
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
];
const List<String> _sentences = <String>[
  'Did you see the new timetable?',
  'Yes, the lab moved to room 4.',
  'Can you share the notes of the last lesson? I missed the part about the '
      'scheduler and the examples of the exercises.',
  'Sure.',
  'The exam is on Thursday at 9. Bring your student card, a pen and the '
      'printed form.',
  'Thanks!',
];

List<int> _numbers(int count) => <int>[
  for (int number = 0; number < count; number++) number,
];

Widget _students(
  List<int> items, {
  OhmyuiVirtualListVariant variant = OhmyuiVirtualListVariant.primary,
  double height = 360,
  bool loading = false,
  bool framed = true,
  OhmyuiVirtualListController? controller,
  VoidCallback? onEndReached,
}) => OhmyuiVirtualList<int>(
  semanticLabel: 'Students',
  items: items,
  itemKey: (int item) => item,
  itemBuilder: (BuildContext context, int item, int index) => _Student(item),
  itemSize: 60,
  height: height,
  loading: loading,
  variant: variant,
  framed: framed,
  controller: controller,
  onEndReached: onEndReached,
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _students(
      _numbers(context.knobs.boolean(label: 'empty') ? 0 : 10000),
      variant: enumKnob(context, 'variant', OhmyuiVirtualListVariant.values),
      height: context.knobs.double.slider(
        label: 'height',
        initialValue: 360,
        min: 120,
        max: 640,
      ),
      loading: context.knobs.boolean(label: 'loading'),
      framed: context.knobs.boolean(label: 'framed', initialValue: true),
    ),
  );
}

/// Row of a student.
class _Student extends StatelessWidget {
  const _Student(this.number);

  final int number;

  @override
  Widget build(BuildContext context) {
    final String name = _names[number % _names.length];
    return DecoratedBox(
      decoration: BoxDecoration(
        border: Border(
          bottom: BorderSide(
            color: OhmyuiTheme.of(context).colors.borderDefault,
          ),
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(
          vertical: OhmyuiTokens.spacing2,
          horizontal: OhmyuiTokens.spacing4,
        ),
        child: Row(
          spacing: OhmyuiTokens.spacing3,
          children: <Widget>[
            OhmyuiAvatar(name: name, size: .sm),
            Expanded(child: Text(name)),
            OhmyuiText('#${number + 1}', variant: .caption),
          ],
        ),
      ),
    );
  }
}

/// Message of a chat, at the end for the ones of the user.
class _Bubble extends StatelessWidget {
  const _Bubble({required this.number});

  final int number;

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final bool isMine = number % 3 == 0;
    return Padding(
      padding: const EdgeInsets.symmetric(
        vertical: OhmyuiTokens.spacing1_5,
        horizontal: OhmyuiTokens.spacing3,
      ),
      child: Align(
        alignment: isMine
            ? AlignmentDirectional.centerEnd
            : AlignmentDirectional.centerStart,
        child: FractionallySizedBox(
          widthFactor: 0.75,
          child: DecoratedBox(
            decoration: BoxDecoration(
              color: isMine ? colors.primary.strong : colors.surfaceSubtle,
              borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
            ),
            child: Padding(
              padding: const EdgeInsets.symmetric(
                vertical: OhmyuiTokens.spacing2,
                horizontal: OhmyuiTokens.spacing3,
              ),
              child: Text(
                _sentences[number.abs() % _sentences.length],
                style: TextStyle(
                  color: isMine ? colors.primary.onStrong : colors.textDefault,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Chat that stays at the end, and loads the older messages.
class _ChatExample extends StatefulWidget {
  const _ChatExample();

  @override
  State<_ChatExample> createState() => _ChatExampleState();
}

class _ChatExampleState extends State<_ChatExample> {
  final OhmyuiVirtualListController _list = OhmyuiVirtualListController();

  /// Numbers of the messages, below zero for the older ones.
  int _first = 0;
  int _last = 40;
  bool _isLoading = false;

  void _loadOlder() {
    if (_isLoading || _first <= -200) return;
    setState(() => _isLoading = true);
    Timer(const Duration(milliseconds: 600), () {
      if (!mounted) return;
      setState(() {
        _first -= 20;
        _isLoading = false;
      });
    });
  }

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: OhmyuiTokens.spacing3,
    children: <Widget>[
      OhmyuiVirtualList<int>(
        semanticLabel: 'Messages',
        items: <int>[
          for (int number = _first; number <= _last; number++) number,
        ],
        itemKey: (int item) => item,
        itemBuilder: (BuildContext context, int item, int index) =>
            _Bubble(number: item),
        height: 360,
        stickToEnd: true,
        framed: true,
        controller: _list,
        onStartReached: _loadOlder,
      ),
      Wrap(
        spacing: OhmyuiTokens.spacing2,
        runSpacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          OhmyuiButton(
            label: 'Send a message',
            size: .sm,
            onPressed: () => setState(() => _last++),
          ),
          OhmyuiButton(
            label: 'Back to the end',
            size: .sm,
            variant: .outline,
            onPressed: () => _list.scrollToEnd(animated: true),
          ),
        ],
      ),
      OhmyuiText(
        _isLoading
            ? 'Loading older messages…'
            : '${_last - _first + 1} messages. Scroll up to load older ones.',
        variant: .caption,
      ),
    ],
  );
}

/// List that loads more rows when its end comes into view.
class _MoreExample extends StatefulWidget {
  const _MoreExample();

  @override
  State<_MoreExample> createState() => _MoreExampleState();
}

class _MoreExampleState extends State<_MoreExample> {
  int _count = 30;
  bool _isLoading = false;

  void _loadMore() {
    if (_count >= 300) return;
    setState(() => _isLoading = true);
    Timer(const Duration(milliseconds: 800), () {
      if (!mounted) return;
      setState(() {
        _count += 30;
        _isLoading = false;
      });
    });
  }

  @override
  Widget build(BuildContext context) =>
      _students(_numbers(_count), loading: _isLoading, onEndReached: _loadMore);
}

/// Buttons that scroll to a row.
class _ScrollExample extends StatefulWidget {
  const _ScrollExample();

  @override
  State<_ScrollExample> createState() => _ScrollExampleState();
}

class _ScrollExampleState extends State<_ScrollExample> {
  final OhmyuiVirtualListController _list = OhmyuiVirtualListController();

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    spacing: OhmyuiTokens.spacing3,
    children: <Widget>[
      Wrap(
        spacing: OhmyuiTokens.spacing2,
        runSpacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          OhmyuiButton(
            label: 'Row 1',
            size: .sm,
            variant: .outline,
            onPressed: () => _list.scrollToIndex(0, animated: true),
          ),
          OhmyuiButton(
            label: 'Row 5000 in the middle',
            size: .sm,
            variant: .outline,
            onPressed: () => _list.scrollToIndex(4999, align: .center),
          ),
          OhmyuiButton(
            label: 'Last row',
            size: .sm,
            variant: .outline,
            onPressed: _list.scrollToEnd,
          ),
        ],
      ),
      _students(_numbers(10000), controller: _list),
    ],
  );
}
