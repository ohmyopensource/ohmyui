// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file listbox_panel.dart
// @description Panel with the options of a field: the groups, the text that the
// user typed in bold, a second line, a check on the chosen options, a loader
// and a message when there are none.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/spinning_loader.dart';
import '../utils/touch_target.dart';
import 'listbox.dart';

/// Focus of the options of a list, which also tells where they are.
class ListboxNodes {
  final List<FocusNode> _nodes = <FocusNode>[];

  /// Focus of the option at an index.
  FocusNode operator [](int index) {
    while (_nodes.length <= index) {
      _nodes.add(FocusNode());
    }
    return _nodes[index];
  }

  /// Scrolls the list to an option that is not in sight. It does nothing with a
  /// negative index.
  void reveal(int index) {
    if (index < 0) return;
    final BuildContext? option = this[index].context;
    if (option == null || !option.mounted) return;
    for (final ScrollPositionAlignmentPolicy policy
        in const <ScrollPositionAlignmentPolicy>[
          ScrollPositionAlignmentPolicy.keepVisibleAtEnd,
          ScrollPositionAlignmentPolicy.keepVisibleAtStart,
        ]) {
      Scrollable.ensureVisible(option, alignmentPolicy: policy);
    }
  }

  /// Releases the focus of the options.
  void dispose() {
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
  }
}

/// Options of a field, on a surface above the page.
class ListboxPanel extends StatelessWidget {
  /// Creates a panel.
  const ListboxPanel({
    super.key,
    required this.label,
    required this.items,
    required this.isChosen,
    required this.isMultiple,
    this.hasCheck = true,
    required this.activeIndex,
    this.showsActive = false,
    required this.nodes,
    required this.accent,
    required this.fontSize,
    required this.iconSize,
    required this.maxHeight,
    this.header,
    this.query = '',
    required this.emptyText,
    this.loadingText = '',
    this.resultsText = '',
    required this.onActivated,
    required this.onChosen,
  });

  /// Name that screen readers read.
  final String label;

  /// Options, in the order of the list.
  final List<ListboxItem> items;

  /// Whether the option at an index is chosen.
  final bool Function(int index) isChosen;

  /// Whether the user can choose more options.
  final bool isMultiple;

  /// Whether the chosen options have a check. Without it, the list only adds
  /// something to the field.
  final bool hasCheck;

  /// Index of the highlighted option, or -1.
  final int activeIndex;

  /// Whether the option is highlighted also on a phone, where the keyboard can
  /// confirm the first one that the search finds.
  final bool showsActive;

  /// Focus of the options.
  final ListboxNodes nodes;

  /// Color of the check and of the background of the chosen options.
  final Color accent;

  /// Size of the texts.
  final double fontSize;

  /// Size of the check.
  final double iconSize;

  /// Highest height of the options, without the [header].
  final double maxHeight;

  /// Content above the options, such as a search field.
  final Widget? header;

  /// Text that the user typed.
  final String query;

  /// Message without options.
  final String emptyText;

  /// Message after the options while others are loading. When empty, nothing is
  /// loading.
  final String loadingText;

  /// What screen readers read when it changes, such as the number of options.
  final String resultsText;

  /// Called with the index of the option under the mouse.
  final ValueChanged<int> onActivated;

  /// Called with the index of the option that the user chooses.
  final ValueChanged<int> onChosen;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    const double border = OhmyuiTokens.borderWidthXs;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(begin: 0, end: 1),
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseOut,
      builder: (BuildContext context, double opacity, Widget? child) =>
          Opacity(opacity: opacity, child: child),
      child: CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusMd,
          color: theme.isDark ? neutral.shade100 : neutral.shade0,
          borderColor: theme.isDark ? neutral.shade300 : neutral.shade200,
          borderWidth: border,
          shadows: OhmyuiTokens.shadowLg,
        ),
        child: Padding(
          padding: const EdgeInsets.all(border),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: <Widget>[
              ?header,
              Flexible(
                child: Semantics(
                  container: true,
                  explicitChildNodes: true,
                  liveRegion: resultsText != '',
                  label: resultsText != '' ? '$label, $resultsText' : label,
                  child: items.isEmpty
                      ? ExcludeSemantics(
                          child: loadingText != ''
                              ? _loader(theme)
                              : _message(theme),
                        )
                      : ConstrainedBox(
                          constraints: BoxConstraints(maxHeight: maxHeight),
                          child: SingleChildScrollView(
                            primary: false,
                            padding: const EdgeInsets.all(
                              OhmyuiTokens.spacing1,
                            ),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: <Widget>[
                                for (final (int index, ListboxItem item)
                                    in items.indexed) ...<Widget>[
                                  if (item.group != '' &&
                                      (index == 0 ||
                                          items[index - 1].group != item.group))
                                    _groupName(theme, item.group),
                                  _option(theme, index, item),
                                ],
                              ],
                            ),
                          ),
                        ),
                ),
              ),
              if (loadingText != '' && items.isNotEmpty)
                ExcludeSemantics(child: _loader(theme)),
            ],
          ),
        ),
      ),
    );
  }

  TextStyle _textStyle(
    OhmyuiThemeData theme, {
    required Color color,
    double? size,
    FontWeight weight = OhmyuiTokens.fontWeightRegular,
  }) => TextStyle(
    color: color,
    fontFamily: theme.bodyFontFamily,
    fontSize: size ?? fontSize,
    fontWeight: weight,
    height: OhmyuiTokens.fontLineHeightSnug,
    leadingDistribution: TextLeadingDistribution.even,
    decoration: TextDecoration.none,
  );

  Widget _message(OhmyuiThemeData theme) {
    const double size = OhmyuiTokens.fontSizeSm;
    return Padding(
      padding: const EdgeInsets.all(0.75 * size),
      child: Text(
        emptyText,
        textAlign: TextAlign.center,
        style: _textStyle(theme, color: theme.colors.textMuted, size: size),
      ),
    );
  }

  Widget _loader(OhmyuiThemeData theme) {
    const double size = OhmyuiTokens.fontSizeSm;
    return Padding(
      padding: const EdgeInsets.all(0.75 * size),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: 0.5 * size,
        children: <Widget>[
          SpinningLoader(
            size: iconSize,
            color: theme.colors.textMuted,
            slowsDown: true,
          ),
          Flexible(
            child: Text(
              loadingText,
              style: _textStyle(
                theme,
                color: theme.colors.textMuted,
                size: size,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _groupName(OhmyuiThemeData theme, String name) {
    const double size = OhmyuiTokens.fontSizeXs;
    return Semantics(
      container: true,
      header: true,
      label: name,
      child: ExcludeSemantics(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(
            0.65 * size,
            0.6 * size,
            0.65 * size,
            0.25 * size,
          ),
          child: Text(
            name.toUpperCase(),
            style:
                _textStyle(
                  theme,
                  color: theme.colors.textMuted,
                  size: size,
                  weight: OhmyuiTokens.fontWeightBold,
                ).copyWith(
                  letterSpacing: OhmyuiTokens.fontLetterSpacingWider * size,
                ),
          ),
        ),
      ),
    );
  }

  Widget _option(OhmyuiThemeData theme, int index, ListboxItem item) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isChosen = this.isChosen(index);
    final TextStyle style = _textStyle(
      theme,
      color: isChosen ? neutral.shade800 : neutral.shade700,
      weight: isChosen
          ? OhmyuiTokens.fontWeightSemibold
          : OhmyuiTokens.fontWeightRegular,
    );
    // With a finger there is no option to highlight until it is pressed.
    final bool isActive =
        index == activeIndex &&
        (showsActive ||
            FocusManager.instance.highlightMode ==
                FocusHighlightMode.traditional);
    return MouseRegion(
      onHover: item.disabled || index == activeIndex
          ? null
          : (_) => onActivated(index),
      child: Pressable(
        label: item.label,
        semantics: SemanticsProperties(
          button: true,
          selected: hasCheck ? isChosen : null,
          inMutuallyExclusiveGroup: hasCheck && !isMultiple,
          hint: item.description,
        ),
        focusNode: nodes[index],
        onPressed: item.disabled ? null : (Offset? position) => onChosen(index),
        builder: (BuildContext context, Set<WidgetState> states) {
          final bool isOn = isActive || states.contains(WidgetState.pressed);
          return Opacity(
            opacity: item.disabled ? 0.45 : 1,
            child: CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusSm,
                color: isChosen
                    ? accent.withValues(alpha: isOn ? 0.18 : 0.1)
                    : !isOn
                    ? null
                    : theme.isDark
                    ? neutral.shade200
                    : neutral.shade100,
              ),
              child: ConstrainedBox(
                constraints: BoxConstraints(minHeight: touchTargetSize),
                child: Padding(
                  padding: EdgeInsets.symmetric(
                    vertical: 0.5 * fontSize,
                    horizontal: 0.65 * fontSize,
                  ),
                  child: Row(
                    spacing: 0.5 * fontSize,
                    children: <Widget>[
                      Expanded(child: _texts(theme, item, style)),
                      if (hasCheck)
                        SizedBox(
                          width: iconSize,
                          child: isChosen
                              ? Icon(
                                  OhmyuiIcons.check,
                                  size: iconSize,
                                  color: accent,
                                )
                              : null,
                        ),
                    ],
                  ),
                ),
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _texts(OhmyuiThemeData theme, ListboxItem item, TextStyle style) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 0.1 * fontSize,
      children: <Widget>[
        Text.rich(
          TextSpan(
            children: <InlineSpan>[
              for (final LabelPart part in splitMatch(item.label, query))
                TextSpan(
                  text: part.text,
                  style: part.isMatch
                      ? TextStyle(
                          color: theme.colors.neutral.shade800,
                          fontWeight: OhmyuiTokens.fontWeightBold,
                        )
                      : null,
                ),
            ],
          ),
          style: style,
        ),
        if (item.description != '')
          Text(
            item.description,
            style: style.copyWith(
              color: theme.colors.textMuted,
              fontSize: 0.85 * fontSize,
            ),
          ),
      ],
    );
  }
}
