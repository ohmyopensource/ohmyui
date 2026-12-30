// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text_menu.dart
// @description Menu of a text field, with cut, copy, paste and the other actions
// of the platform: the one of the system on iOS, a bar above the text on the
// other phones and a list next to the mouse on a computer. On the web it is the
// one of the browser.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Builds the menu of a text field.
Widget buildTextMenu(BuildContext context, EditableTextState field) {
  // The menu of iOS pastes without asking for a permission.
  if (SystemContextMenu.isSupportedByField(field)) {
    return SystemContextMenu.editableText(editableTextState: field);
  }
  return TextMenu(
    anchors: field.contextMenuAnchors,
    items: field.contextMenuButtonItems,
  );
}

/// Menu with the actions on a text.
class TextMenu extends StatelessWidget {
  /// Creates a menu.
  const TextMenu({super.key, required this.anchors, required this.items});

  /// Points next to the text where the menu can be.
  final TextSelectionToolbarAnchors anchors;

  /// Actions of the menu.
  final List<ContextMenuButtonItem> items;

  /// Space between the menu and the edges of the screen.
  static const double _screenGap = OhmyuiTokens.spacing2;

  @override
  Widget build(BuildContext context) {
    final List<Widget> actions = <Widget>[
      for (final ContextMenuButtonItem item in items)
        if (_labelOf(context, item) case final String label)
          _TextMenuAction(label: label, onPressed: item.onPressed),
    ];
    if (actions.isEmpty) return const SizedBox.shrink();

    final EdgeInsets gaps =
        MediaQuery.paddingOf(context) + const EdgeInsets.all(_screenGap);
    final Offset origin = gaps.topLeft;
    final Offset above = anchors.primaryAnchor;
    final Offset below = anchors.secondaryAnchor ?? above;
    return Padding(
      padding: gaps,
      child: isTouchPlatform
          ? CustomSingleChildLayout(
              delegate: TextSelectionToolbarLayoutDelegate(
                anchorAbove:
                    above - origin - const Offset(0, OhmyuiTokens.spacing2),
                // Leave the place of the handles.
                anchorBelow:
                    below - origin + const Offset(0, OhmyuiTokens.spacing5),
              ),
              child: _TextMenuPanel(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(mainAxisSize: MainAxisSize.min, children: actions),
                ),
              ),
            )
          : CustomSingleChildLayout(
              delegate: DesktopTextSelectionToolbarLayoutDelegate(
                anchor: above - origin,
              ),
              child: _TextMenuPanel(
                child: IntrinsicWidth(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: actions,
                  ),
                ),
              ),
            ),
    );
  }

  /// Name of an action in the language of the application, or null for an
  /// action without a name.
  String? _labelOf(BuildContext context, ContextMenuButtonItem item) {
    final WidgetsLocalizations texts = WidgetsLocalizations.of(context);
    return item.label ??
        switch (item.type) {
          ContextMenuButtonType.cut => texts.cutButtonLabel,
          ContextMenuButtonType.copy => texts.copyButtonLabel,
          ContextMenuButtonType.paste => texts.pasteButtonLabel,
          ContextMenuButtonType.selectAll => texts.selectAllButtonLabel,
          ContextMenuButtonType.lookUp => texts.lookUpButtonLabel,
          ContextMenuButtonType.searchWeb => texts.searchWebButtonLabel,
          ContextMenuButtonType.share => texts.shareButtonLabel,
          ContextMenuButtonType.delete ||
          ContextMenuButtonType.liveTextInput ||
          ContextMenuButtonType.custom => null,
        };
  }
}

/// Box around the actions.
class _TextMenuPanel extends StatelessWidget {
  const _TextMenuPanel({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    const double border = OhmyuiTokens.borderWidthXs;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusLg,
        color: theme.isDark ? neutral.shade100 : neutral.shade0,
        borderColor: theme.isDark ? neutral.shade300 : neutral.shade200,
        borderWidth: border,
        shadows: OhmyuiTokens.shadowMd,
      ),
      child: Padding(
        padding: const EdgeInsets.all(border),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OhmyuiTokens.radiusLg - border),
          child: Padding(
            padding: const EdgeInsets.all(OhmyuiTokens.spacing1),
            child: child,
          ),
        ),
      ),
    );
  }
}

/// Action of the menu.
class _TextMenuAction extends StatelessWidget {
  const _TextMenuAction({required this.label, required this.onPressed});

  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      // The focus stays in the field.
      focusable: false,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusMd,
            color: isActive ? theme.colors.flatHoverBg : null,
          ),
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: touchTargetSize),
            child: Padding(
              padding: const EdgeInsets.symmetric(
                vertical: 0.5 * OhmyuiTokens.fontSizeMd,
                horizontal: 0.75 * OhmyuiTokens.fontSizeMd,
              ),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                widthFactor: 1,
                heightFactor: 1,
                child: Text(
                  label,
                  maxLines: 1,
                  style: TextStyle(
                    color: theme.colors.neutral.shade700,
                    fontFamily: theme.bodyFontFamily,
                    fontSize: OhmyuiTokens.fontSizeMd,
                    fontWeight: OhmyuiTokens.fontWeightRegular,
                    height: OhmyuiTokens.fontLineHeightSnug,
                    leadingDistribution: TextLeadingDistribution.even,
                    decoration: TextDecoration.none,
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}
