// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reactions.dart
// @description Use cases of OhmyuiReactions.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the reactions.
final WidgetbookComponent reactionsComponent = WidgetbookComponent(
  name: 'Reactions',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Many reactions',
      child: const SizedBox(
        width: 320,
        child: ReactionsExample(
          reactions: <OhmyuiReaction>[
            OhmyuiReaction(emoji: '👍', count: 1249, reacted: true),
            OhmyuiReaction(emoji: '🎉', count: 318),
            OhmyuiReaction(emoji: '❤️', count: 96),
            OhmyuiReaction(emoji: '😂', count: 41),
            OhmyuiReaction(emoji: '🚀', count: 17),
            OhmyuiReaction(emoji: '👀', count: 9),
            OhmyuiReaction(emoji: '🙏', count: 3),
          ],
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Other emoji',
      child: const ReactionsExample(
        reactions: <OhmyuiReaction>[
          OhmyuiReaction(emoji: '✅', count: 2, reacted: true),
        ],
        options: <String>['✅', '❓', '👀', '🚀', '💡', '🔥'],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Read only',
      child: const OhmyuiReactions(reactions: _reactions, onToggled: null),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 260, <String, Widget>{
        for (final OhmyuiReactionsVariant variant
            in OhmyuiReactionsVariant.values)
          variant.name: ReactionsExample(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiReactionsSize size in OhmyuiReactionsSize.values)
          size.name: ReactionsExample(size: size),
      }),
    ),
  ],
);

const List<OhmyuiReaction> _reactions = <OhmyuiReaction>[
  OhmyuiReaction(
    emoji: '👍',
    count: 4,
    reacted: true,
    label: 'Luca, Anna, Marco and you',
  ),
  OhmyuiReaction(emoji: '🎉', count: 2, label: 'Anna and Giulia'),
  OhmyuiReaction(emoji: '❤️', count: 1, label: 'Marco'),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: ReactionsExample(
      variant: enumKnob(context, 'variant', OhmyuiReactionsVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiReactionsSize.values,
        initial: OhmyuiReactionsSize.md,
      ),
    ),
  );
}

/// Reactions that an application keeps.
class ReactionsExample extends StatefulWidget {
  /// Creates the reactions.
  const ReactionsExample({
    super.key,
    this.reactions = _reactions,
    this.options = OhmyuiReactions.defaultOptions,
    this.variant = OhmyuiReactionsVariant.primary,
    this.size = OhmyuiReactionsSize.md,
  });

  /// Reactions at the start.
  final List<OhmyuiReaction> reactions;

  /// Emoji to choose.
  final List<String> options;

  /// Color of the reactions of the user.
  final OhmyuiReactionsVariant variant;

  /// Size of the reactions.
  final OhmyuiReactionsSize size;

  @override
  State<ReactionsExample> createState() => _ReactionsExampleState();
}

class _ReactionsExampleState extends State<ReactionsExample> {
  late List<OhmyuiReaction> _list = widget.reactions;

  void _toggle(String emoji, bool isReacted) {
    final bool isNew = !_list.any(
      (OhmyuiReaction reaction) => reaction.emoji == emoji,
    );
    setState(
      () => _list = <OhmyuiReaction>[
        for (final OhmyuiReaction reaction in _list)
          if (reaction.emoji != emoji)
            reaction
          else if (isReacted || reaction.count > 1)
            OhmyuiReaction(
              emoji: emoji,
              count: reaction.count + (isReacted ? 1 : -1),
              reacted: isReacted,
              label: reaction.label,
            ),
        if (isNew)
          OhmyuiReaction(emoji: emoji, count: 1, reacted: true, label: 'You'),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return OhmyuiReactions(
      reactions: _list,
      options: widget.options,
      variant: widget.variant,
      size: widget.size,
      onToggled: _toggle,
    );
  }
}
