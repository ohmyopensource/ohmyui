// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_palette.dart
// @description OhmyuiCommandPalette: a search dialog opened with a keyboard
// shortcut (Ctrl+K, or Cmd+K on Apple devices) or a button, with a field that
// filters the commands of the application, grouped and with their shortcuts,
// the recent commands and pages of more commands, in eight colors and three
// sizes.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/motion.dart';
import 'command.dart';
import 'command_list.dart';
import 'command_panel.dart';
import 'hotkey.dart';
import 'palette_options.dart';

export 'command.dart';
export 'palette_options.dart';

/// Opens and closes an [OhmyuiCommandPalette].
///
/// It does nothing while no palette has it.
class OhmyuiCommandPaletteController {
  /// Creates a controller, to give to one palette.
  OhmyuiCommandPaletteController();

  _OhmyuiCommandPaletteState? _palette;

  /// Whether the palette is open.
  bool get isOpen => _palette?._route != null;

  /// Opens the palette.
  void open() => _palette?._open();

  /// Closes the palette.
  void close() => _palette?._close();
}

/// Search dialog for the commands of an application.
///
/// Ctrl+K, or Cmd+K on Apple devices, opens it with a keyboard ([hotkey]), and
/// the button of [trigger] opens it too. The field finds the commands, also
/// with their keywords and without the accents, and shows the best ones first.
/// Without a text the [recent] commands come first. The arrows move, Enter
/// chooses and Escape closes.
///
/// A command with `children` opens a page of more commands, which the search
/// also finds from the first page. Escape, the button of the page, and the back
/// gesture of Android go back.
///
/// ```dart
/// OhmyuiCommandPalette(
///   commands: <OhmyuiCommand>[
///     OhmyuiCommand(label: 'Upload a file', onPressed: upload),
///     OhmyuiCommand(
///       label: 'Change theme',
///       children: <OhmyuiCommand>[
///         OhmyuiCommand(label: 'Light', onPressed: useLightTheme),
///         OhmyuiCommand(label: 'Dark', onPressed: useDarkTheme),
///       ],
///     ),
///   ],
///   trigger: (BuildContext context, VoidCallback open) =>
///       OhmyuiButton(label: 'Search', onPressed: open),
/// )
/// ```
///
/// It goes below the [Navigator] of the application, in one page or around the
/// ones that share it. The shortcut works while that page is on top.
class OhmyuiCommandPalette extends StatefulWidget {
  /// Creates a palette.
  const OhmyuiCommandPalette({
    super.key,
    this.trigger,
    required this.commands,
    this.recent = const <Object>[],
    this.recentLimit = 5,
    this.filter = OhmyuiCommandPaletteFilter.contains,
    this.loading = false,
    this.hotkey = 'mod+k',
    this.placeholder = '',
    this.semanticLabel = '',
    this.closeOnSelect = true,
    this.showHints = true,
    this.variant = OhmyuiCommandPaletteVariant.primary,
    this.size = OhmyuiCommandPaletteSize.md,
    this.controller,
    this.onSelected,
    this.onSearchChanged,
    this.onOpened,
    this.onClosed,
  });

  /// Keys of a shortcut as the device names them, to show them in an
  /// `OhmyuiKbd`: `⌘` and `K` on Apple devices, `Ctrl` and `K` elsewhere.
  static List<String> hotkeyKeys([String hotkey = 'mod+k']) =>
      Hotkey.parse(hotkey)?.names ?? const <String>[];

  /// Builds the button that opens the palette, or a whole page with it: it
  /// calls `open` when it is pressed. When null, only the [hotkey] and the
  /// [controller] open the palette, which takes no space in the page.
  final Widget Function(BuildContext context, VoidCallback open)? trigger;

  /// Commands of the first page.
  final List<OhmyuiCommand> commands;

  /// Keys of the recent commands, the most recent first, shown before the
  /// others when the field is empty. The application keeps them, with the
  /// [OhmyuiCommand.key] of the ones that [onSelected] receives.
  final List<Object> recent;

  /// Most recent commands shown.
  final int recentLimit;

  /// How the text that the user types filters the commands.
  final OhmyuiCommandPaletteFilter filter;

  /// Whether more commands are loading, with a row that says it.
  final bool loading;

  /// Shortcut that opens and closes the palette, such as `mod+k` (Cmd+K on
  /// Apple devices, Ctrl+K elsewhere), `ctrl+shift+p` or `/`. When null, there
  /// is none.
  final String? hotkey;

  /// Text of the empty field. When empty, "Type a command or search…" in the
  /// language of the application.
  final String placeholder;

  /// Name that screen readers read. When empty, "Command palette" in the
  /// language of the application.
  final String semanticLabel;

  /// Whether the palette closes when a command is chosen.
  final bool closeOnSelect;

  /// Whether the keys to move, choose and close are shown at the bottom. They
  /// are not on a phone.
  final bool showHints;

  /// Color of the highlighted command and of the focus.
  final OhmyuiCommandPaletteVariant variant;

  /// Width of the palette, and size of its commands.
  final OhmyuiCommandPaletteSize size;

  /// Opens and closes the palette from the application.
  final OhmyuiCommandPaletteController? controller;

  /// Called with the command that the user chooses, once the palette has
  /// closed, and with the ones that lead to it from the first page. The
  /// [OhmyuiCommand.onPressed] of the command is called after it.
  final void Function(OhmyuiCommand command, List<OhmyuiCommand> path)?
  onSelected;

  /// Called with the text that the user types, for the commands filtered
  /// elsewhere, and with an empty one when the palette empties the field: on
  /// another page and when it closes.
  final ValueChanged<String>? onSearchChanged;

  /// Called when the palette opens.
  final VoidCallback? onOpened;

  /// Called when the palette closes.
  final VoidCallback? onClosed;

  @override
  State<OhmyuiCommandPalette> createState() => _OhmyuiCommandPaletteState();
}

class _OhmyuiCommandPaletteState extends State<OhmyuiCommandPalette> {
  /// The palette that the dialog shows: the dialog is another route, which does
  /// not change with this widget.
  late final ValueNotifier<OhmyuiCommandPalette> _shown;

  /// Route of the open dialog.
  Route<CommandOption>? _route;

  /// Text of the field that the application knows.
  String _query = '';

  @override
  void initState() {
    super.initState();
    _shown = ValueNotifier<OhmyuiCommandPalette>(widget);
    widget.controller?._palette = this;
    // After the controls of the page, which can use the same keys.
    FocusManager.instance.addLateKeyEventHandler(_handleKey);
  }

  @override
  void didUpdateWidget(OhmyuiCommandPalette oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.controller != oldWidget.controller) {
      _leave(oldWidget.controller);
      widget.controller?._palette = this;
    }
    if (_route == null) return;
    // The dialog cannot change during the build of the page.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && _route != null) _shown.value = widget;
    });
  }

  @override
  void dispose() {
    FocusManager.instance.removeLateKeyEventHandler(_handleKey);
    _leave(widget.controller);
    if (_route case final Route<CommandOption> route) {
      // The page goes away with the palette open.
      WidgetsBinding.instance.addPostFrameCallback((_) => _remove(route));
    }
    _shown.dispose();
    super.dispose();
  }

  /// Not when another palette has already taken the [controller].
  void _leave(OhmyuiCommandPaletteController? controller) {
    if (controller?._palette == this) controller?._palette = null;
  }

  static void _remove(Route<CommandOption> route) {
    if (route.isActive) route.navigator?.removeRoute(route);
  }

  KeyEventResult _handleKey(KeyEvent event) {
    if (!(Hotkey.parse(widget.hotkey)?.follows(event) ?? false)) {
      return KeyEventResult.ignored;
    }
    if (_route case final Route<CommandOption> route) {
      if (!route.isCurrent) return KeyEventResult.ignored;
      _close();
    } else {
      // A page under another one, or under a dialog, does not answer.
      final bool isOnTop = ModalRoute.of(context)?.isCurrent ?? true;
      if (!isOnTop) return KeyEventResult.ignored;
      _open();
    }
    return KeyEventResult.handled;
  }

  Future<void> _open() async {
    if (_route != null) return;
    final NavigatorState navigator = Navigator.of(context, rootNavigator: true);
    _shown.value = widget;
    final Route<CommandOption> route = _createRoute(navigator);
    _route = route;
    final Future<CommandOption?> closed = navigator.push(route);
    widget.onOpened?.call();
    final CommandOption? chosen = await closed;
    _route = null;
    if (!mounted) return;
    if (_query != '') _handleSearchChanged('');
    widget.onClosed?.call();
    if (chosen != null) _select(chosen);
  }

  void _close([CommandOption? chosen]) {
    final Route<CommandOption>? route = _route;
    if (route == null) return;
    if (route.isCurrent) {
      route.navigator?.pop(chosen);
    } else {
      // The application has opened something above the palette.
      _remove(route);
    }
  }

  void _handleSearchChanged(String text) {
    _query = text;
    widget.onSearchChanged?.call(text);
  }

  void _handleChosen(CommandOption option) {
    if (widget.closeOnSelect) {
      _close(option);
    } else {
      _select(option);
    }
  }

  void _select(CommandOption option) {
    widget.onSelected?.call(option.command, option.path);
    option.command.onPressed?.call();
  }

  Route<CommandOption> _createRoute(NavigatorState navigator) {
    final CapturedThemes themes = InheritedTheme.capture(
      from: context,
      to: navigator.context,
    );
    return RawDialogRoute<CommandOption>(
      // Escape is for the dialog, which goes back a page first.
      barrierDismissible: false,
      barrierLabel: OhmyuiI18n.of(context).commandPalette.hintClose,
      barrierColor: Color.fromRGBO(
        0,
        0,
        0,
        OhmyuiTheme.of(context).isDark ? 0.7 : 0.5,
      ),
      transitionDuration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationFast,
      traversalEdgeBehavior: TraversalEdgeBehavior.closedLoop,
      barrierBuilder:
          (BuildContext context, RouteBarrierDetails details, Widget barrier) =>
              FadeTransition(
                opacity: details.animation,
                child: ModalBarrier(
                  color: details.barrierColor,
                  semanticsLabel: details.barrierLabel,
                  // Also from a page of commands.
                  onDismiss: _close,
                ),
              ),
      transitionBuilder:
          (
            BuildContext context,
            Animation<double> animation,
            Animation<double> secondaryAnimation,
            Widget child,
          ) {
            final Animation<double> entrance = animation.drive(
              CurveTween(curve: OhmyuiTokens.transitionEasingEaseOut),
            );
            return FadeTransition(
              opacity: entrance,
              child: ScaleTransition(
                scale: entrance.drive(Tween<double>(begin: 0.98, end: 1)),
                alignment: Alignment.topCenter,
                child: child,
              ),
            );
          },
      pageBuilder:
          (
            BuildContext context,
            Animation<double> animation,
            Animation<double> secondaryAnimation,
          ) => themes.wrap(
            ValueListenableBuilder<OhmyuiCommandPalette>(
              valueListenable: _shown,
              builder:
                  (
                    BuildContext context,
                    OhmyuiCommandPalette palette,
                    Widget? child,
                  ) => CommandPanel(
                    commands: palette.commands,
                    recent: palette.recent,
                    recentLimit: palette.recentLimit,
                    filter: palette.filter,
                    loading: palette.loading,
                    placeholder: palette.placeholder,
                    semanticLabel: palette.semanticLabel,
                    showHints: palette.showHints,
                    variant: palette.variant,
                    size: palette.size,
                    onSearchChanged: _handleSearchChanged,
                    onChosen: _handleChosen,
                    onClosed: _close,
                  ),
            ),
          ),
    );
  }

  @override
  Widget build(BuildContext context) =>
      widget.trigger?.call(context, _open) ?? const SizedBox.shrink();
}
