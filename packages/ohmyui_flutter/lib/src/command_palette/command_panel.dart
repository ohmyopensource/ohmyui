// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_panel.dart
// @description Dialog of the command palette: the field with the button of the
// open page, the commands in groups, the row that says that they are loading or
// that there are none, and the keys at the bottom. It moves the highlight,
// opens the pages and goes back.

import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../kbd/kbd.dart';
import '../listbox/listbox_panel.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/reveal_item.dart';
import '../utils/spinning_loader.dart';
import '../utils/touch_target.dart';
import 'command.dart';
import 'command_list.dart';
import 'command_row.dart';
import 'palette_options.dart';
import 'palette_style.dart';

/// Dialog of a palette, in the space of the screen.
class CommandPanel extends StatefulWidget {
  /// Creates a dialog.
  const CommandPanel({
    super.key,
    required this.commands,
    required this.recent,
    required this.recentLimit,
    required this.filter,
    required this.loading,
    required this.placeholder,
    required this.semanticLabel,
    required this.showHints,
    required this.variant,
    required this.size,
    required this.onSearchChanged,
    required this.onChosen,
    required this.onClosed,
  });

  /// Commands of the first page.
  final List<OhmyuiCommand> commands;

  /// Keys of the recent commands.
  final List<Object> recent;

  /// Most recent commands shown.
  final int recentLimit;

  /// How the text filters the commands.
  final OhmyuiCommandPaletteFilter filter;

  /// Whether more commands are loading.
  final bool loading;

  /// Text of the empty field of the first page. When empty, the one of the
  /// language.
  final String placeholder;

  /// Name of the dialog. When empty, the one of the language.
  final String semanticLabel;

  /// Whether the keys are shown at the bottom.
  final bool showHints;

  /// Color of the palette.
  final OhmyuiCommandPaletteVariant variant;

  /// Size of the palette.
  final OhmyuiCommandPaletteSize size;

  /// Called with the text of the field when it changes.
  final ValueChanged<String> onSearchChanged;

  /// Called with the command that the user chooses.
  final ValueChanged<CommandOption> onChosen;

  /// Called when the user closes the palette.
  final VoidCallback onClosed;

  @override
  State<CommandPanel> createState() => _CommandPanelState();
}

/// What screen readers read when it changes.
enum _Announced { nothing, command, results, page }

/// What the dialog shows.
typedef _View = ({
  List<OhmyuiCommand> pages,
  List<CommandGroup> groups,
  List<CommandOption> options,
  int active,
});

class _CommandPanelState extends State<CommandPanel> {
  /// Highest height of the list.
  static const double _listHeight = 400;

  /// Width of a screen from which there is space above the dialog.
  static const double _wideScreen = 600;

  static const double _border = OhmyuiTokens.borderWidthXs;

  /// Pause after the last key before the number of commands is read.
  static const Duration _announceDelay = Duration(milliseconds: 500);

  /// Commands that a page key goes by.
  static const int _pageStep = 5;

  final TextEditingController _controller = TextEditingController();
  final FocusNode _fieldNode = FocusNode();
  final ScrollController _scroll = ScrollController();
  final ListboxNodes _nodes = ListboxNodes();

  /// Commands whose pages the user opened, as they were then.
  List<OhmyuiCommand> _openedPages = const <OhmyuiCommand>[];

  /// Command that the user highlighted, or null for the first one.
  CommandOption? _highlight;

  _Announced _announced = _Announced.nothing;
  Timer? _announceTimer;

  /// Whether the field, or a button beside it, has the focus.
  bool _isSearchFocused = true;

  @override
  void dispose() {
    _announceTimer?.cancel();
    _controller.dispose();
    _fieldNode.dispose();
    _scroll.dispose();
    _nodes.dispose();
    super.dispose();
  }

  /// The commands of now: a key can arrive before the frame of the one before
  /// it.
  _View _readView() {
    final List<OhmyuiCommand> pages = currentPages(
      widget.commands,
      _openedPages,
    );
    final List<CommandGroup> groups = commandGroups(
      commands: widget.commands,
      pages: pages,
      query: _controller.text,
      searches: widget.filter == OhmyuiCommandPaletteFilter.contains,
      recent: widget.recent,
      recentLimit: widget.recentLimit,
    );
    final List<CommandOption> options = <CommandOption>[
      for (final CommandGroup group in groups) ...group.options,
    ];
    return (
      pages: pages,
      groups: groups,
      options: options,
      active: highlightedIndex(options, _highlight),
    );
  }

  // Search.

  void _handleChanged(String text) {
    _announceTimer?.cancel();
    _announceTimer = Timer(
      _announceDelay,
      () => setState(() => _announced = _Announced.results),
    );
    setState(() {
      _highlight = null;
      _announced = _Announced.nothing;
    });
    widget.onSearchChanged(text);
    _reveal();
  }

  void _clear() {
    _controller.clear();
    _handleChanged('');
    _fieldNode.requestFocus();
  }

  // Highlight.

  /// Changes what screen readers read, now.
  void _announce(_Announced announced) {
    _announceTimer?.cancel();
    _announced = announced;
  }

  void _move(int step) {
    final _View view = _readView();
    final int next = moveHighlight(view.options, view.active, step);
    if (next < 0) return;
    setState(() {
      _highlight = view.options[next];
      _announce(_Announced.command);
    });
    _reveal();
  }

  /// Highlights the command under the mouse, where it is.
  void _handleHovered(CommandOption option) => setState(() {
    _highlight = option;
    _announce(_Announced.nothing);
  });

  /// Scrolls the list to the highlighted command, after the frame that shows
  /// it.
  void _reveal() => WidgetsBinding.instance.addPostFrameCallback((_) {
    if (!mounted || !_scroll.hasClients) return;
    final _View view = _readView();
    if (view.active == highlightedIndex(view.options, null)) {
      // With the name of its group above it.
      _scroll.jumpTo(0);
    } else {
      revealItem(_scroll, _nodes[view.active]);
    }
  });

  // Pages.

  /// Shows a page, with an empty field, and reads its name.
  void _showPages(List<OhmyuiCommand> pages) {
    final bool hadText = _controller.text != '';
    setState(() {
      _openedPages = pages;
      _highlight = null;
      _announce(_Announced.page);
    });
    _controller.clear();
    if (hadText) widget.onSearchChanged('');
    // On a phone it would open the keyboard again.
    if (!isTouchPlatform) _fieldNode.requestFocus();
    _reveal();
  }

  /// Goes back to the page before, or closes the first one.
  void _goBack() {
    final List<OhmyuiCommand> pages = _readView().pages;
    if (pages.isEmpty) {
      widget.onClosed();
    } else {
      _showPages(pages.sublist(0, pages.length - 1));
    }
  }

  /// Opens the page of a command, or chooses it.
  void _choose(CommandOption option) {
    if (option.command.children == null) {
      widget.onChosen(option);
    } else {
      _showPages(<OhmyuiCommand>[...option.path, option.command]);
    }
  }

  void _handleSubmitted(String text) {
    final _View view = _readView();
    if (view.active >= 0) _choose(view.options[view.active]);
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    // The keys also choose the characters of some writing systems.
    if (event is KeyUpEvent || _controller.value.isComposingRangeValid) {
      return KeyEventResult.ignored;
    }
    final bool isInField = _fieldNode.hasFocus;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.escape:
        // Held down, it goes back once.
        if (event is KeyDownEvent) _goBack();
      case LogicalKeyboardKey.arrowDown when isInField:
        _move(1);
      case LogicalKeyboardKey.arrowUp when isInField:
        _move(-1);
      case LogicalKeyboardKey.pageDown when isInField:
        _move(_pageStep);
      case LogicalKeyboardKey.pageUp when isInField:
        _move(-_pageStep);
      case LogicalKeyboardKey.backspace
          when isInField &&
              event is KeyDownEvent &&
              _controller.text == '' &&
              _openedPages.isNotEmpty:
        _goBack();
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  // Look.

  @override
  Widget build(BuildContext context) {
    final PaletteMetrics metrics = paletteMetricsOf(widget.size);
    final Size screen = MediaQuery.sizeOf(context);
    // The parts of the screen that the device and its keyboard cover.
    final EdgeInsets covered =
        MediaQuery.paddingOf(context) + MediaQuery.viewInsetsOf(context);
    final bool isWide = screen.width >= _wideScreen;
    final double margin = isWide
        ? OhmyuiTokens.spacing4
        : OhmyuiTokens.spacing2;
    final double width = math.min(
      metrics.width,
      math.max(0, screen.width - covered.horizontal - 2 * margin),
    );
    return PopScope<Object?>(
      // The back gesture of Android goes back a page first.
      canPop: _openedPages.isEmpty,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _goBack();
      },
      child: Padding(
        padding: EdgeInsets.only(
          left: covered.left,
          top: math.max(
            covered.top + margin,
            isWide ? 0.12 * screen.height : 0,
          ),
          right: covered.right,
          bottom: covered.bottom + margin,
        ),
        child: Align(
          alignment: Alignment.topCenter,
          child: SizedBox(width: width, child: _dialog(metrics, width)),
        ),
      ),
    );
  }

  Widget _dialog(PaletteMetrics metrics, double width) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiCommandPaletteMessages texts = OhmyuiI18n.of(context)
        .commandPalette;
    final PaletteColors colors = paletteColorsOf(theme, widget.variant);
    final _View view = _readView();
    final String announcement = _announcementOf(view, texts);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      scopesRoute: true,
      namesRoute: true,
      role: SemanticsRole.dialog,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      // A press on a command does not take the focus from the field.
      child: TextFieldTapRegion(
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onKeyEvent: _handleKey,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusLg,
              color: theme.colors.surfaceDefault,
              borderColor: theme.colors.borderDefault,
              borderWidth: _border,
              shadows: OhmyuiTokens.shadowLg,
            ),
            child: Padding(
              padding: const EdgeInsets.all(_border),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(
                  OhmyuiTokens.radiusLg - _border,
                ),
                child: Stack(
                  fit: StackFit.passthrough,
                  children: <Widget>[
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: <Widget>[
                        _search(theme, texts, colors, metrics, view, width),
                        if (view.options.isNotEmpty)
                          Flexible(child: _list(texts, colors, metrics, view)),
                        ?_note(theme, texts, view),
                        // A phone has no keys to press.
                        if (widget.showHints && !isTouchPlatform)
                          _hints(theme, texts, metrics, view),
                      ],
                    ),
                    if (announcement != '')
                      PositionedDirectional(
                        start: 0,
                        bottom: 0,
                        child: Semantics(
                          container: true,
                          liveRegion: true,
                          label: announcement,
                          // Screen readers leave out what has no size.
                          child: const SizedBox.square(dimension: 1),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// What changed. The highlighted command is a part of it, because the focus
  /// stays in the field.
  String _announcementOf(_View view, OhmyuiCommandPaletteMessages texts) {
    if (_announced == _Announced.nothing) return '';
    final String results = widget.loading
        ? texts.loading
        : commandCountText(view.options.length, _controller.text, texts);
    return <String>[
      if (_announced == _Announced.page && view.pages.isNotEmpty)
        view.pages.last.label,
      if (_announced != _Announced.command) results,
      if (view.active >= 0) commandText(view.options[view.active], texts),
    ].join('\n');
  }

  /// The field, with the button of the page and the one that empties it.
  Widget _search(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    PaletteColors colors,
    PaletteMetrics metrics,
    _View view,
    double width,
  ) {
    final OhmyuiCommand? page = view.pages.lastOrNull;
    final bool hasText = _controller.text != '';
    // The touch area of the button takes the space around it.
    final double inset =
        math.max(0, touchTargetSize - OhmyuiTokens.controlTargetMin) / 2;
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onFocusChange: (bool hasFocus) =>
          setState(() => _isSearchFocused = hasFocus),
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: _isSearchFocused
                  ? colors.accent
                  : theme.colors.borderDefault,
              width: _isSearchFocused ? 2 * _border : _border,
            ),
          ),
        ),
        child: Padding(
          padding: EdgeInsetsDirectional.only(
            start: metrics.paddingX,
            end: math.max(0, metrics.paddingX - (hasText ? inset : 0)),
            bottom: _border,
          ),
          child: Row(
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              Icon(
                OhmyuiIcons.search,
                size: metrics.icon,
                color: theme.colors.textSubtle,
              ),
              if (page != null)
                ConstrainedBox(
                  constraints: BoxConstraints(maxWidth: 0.4 * width),
                  child: _pageButton(theme, texts, colors, metrics, page),
                ),
              Expanded(child: _field(theme, texts, colors, metrics, page)),
              if (hasText) _clearButton(theme, texts, colors, metrics),
            ],
          ),
        ),
      ),
    );
  }

  Widget _field(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    PaletteColors colors,
    PaletteMetrics metrics,
    OhmyuiCommand? page,
  ) {
    return TextEditor(
      controller: _controller,
      focusNode: _fieldNode,
      style: paletteTextStyle(
        theme,
        1.1 * metrics.text,
        theme.colors.textDefault,
      ),
      accent: colors.strong,
      placeholder: page != null && page.placeholder != ''
          ? page.placeholder
          : widget.placeholder != ''
          ? widget.placeholder
          : texts.placeholder,
      semanticLabel: page == null
          ? texts.search
          : interpolate(texts.searchIn, <String, Object>{'page': page.label}),
      autofocus: true,
      corrected: false,
      inputAction: TextInputAction.go,
      keepsFocus: true,
      onChanged: _handleChanged,
      onSubmitted: _handleSubmitted,
      builder: (BuildContext context, Widget text) => ConstrainedBox(
        constraints: BoxConstraints(minHeight: metrics.field),
        child: Align(
          alignment: AlignmentDirectional.centerStart,
          heightFactor: 1,
          child: text,
        ),
      ),
    );
  }

  /// Button with the name of the page, which goes back.
  Widget _pageButton(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    PaletteColors colors,
    PaletteMetrics metrics,
    OhmyuiCommand page,
  ) {
    final double em = 0.85 * metrics.text;
    return Pressable(
      label: '${page.label}, ${texts.back}',
      onPressed: (Offset? position) => _goBack(),
      builder: (BuildContext context, Set<WidgetState> states) => CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusFull,
          color: _isUsed(states) ? colors.iconTint : colors.tint,
          ringColor: states.contains(WidgetState.focused) ? colors.focus : null,
          ringWidth: OhmyuiTokens.borderWidthSm,
          ringOffset: OhmyuiTokens.spacingPx,
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            minHeight: OhmyuiTokens.controlTargetMin,
          ),
          child: Padding(
            padding: EdgeInsetsDirectional.only(
              start: 0.35 * em,
              end: 0.65 * em,
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OhmyuiTokens.spacing1,
              children: <Widget>[
                Icon(
                  Directionality.of(context) == TextDirection.ltr
                      ? OhmyuiIcons.chevronLeft
                      : OhmyuiIcons.chevronRight,
                  size: 1.15 * em,
                  color: colors.strong,
                ),
                Flexible(
                  child: Text(
                    page.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: paletteTextStyle(
                      theme,
                      em,
                      theme.colors.textDefault,
                      weight: OhmyuiTokens.fontWeightSemibold,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _clearButton(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    PaletteColors colors,
    PaletteMetrics metrics,
  ) => Pressable(
    label: texts.clear,
    onPressed: (Offset? position) => _clear(),
    builder: (BuildContext context, Set<WidgetState> states) => CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusSm,
        color: _isUsed(states) ? colors.tile : null,
        ringColor: states.contains(WidgetState.focused) ? colors.focus : null,
        ringWidth: OhmyuiTokens.borderWidthSm,
        ringOffset: OhmyuiTokens.spacingPx,
      ),
      child: SizedBox.square(
        dimension: OhmyuiTokens.controlTargetMin,
        child: Icon(
          OhmyuiIcons.x,
          size: metrics.icon,
          color: _isUsed(states)
              ? theme.colors.textDefault
              : theme.colors.textSubtle,
        ),
      ),
    ),
  );

  static bool _isUsed(Set<WidgetState> states) =>
      states.contains(WidgetState.hovered) ||
      states.contains(WidgetState.pressed);

  Widget _list(
    OhmyuiCommandPaletteMessages texts,
    PaletteColors colors,
    PaletteMetrics metrics,
    _View view,
  ) {
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: texts.commands,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxHeight: _listHeight),
        child: SingleChildScrollView(
          controller: _scroll,
          primary: false,
          padding: const EdgeInsets.all(OhmyuiTokens.spacing1_5),
          // On a phone the keyboard leaves its space to the commands.
          keyboardDismissBehavior: isTouchPlatform
              ? ScrollViewKeyboardDismissBehavior.onDrag
              : ScrollViewKeyboardDismissBehavior.manual,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            spacing: OhmyuiTokens.spacing1,
            children: <Widget>[
              for (final CommandGroup group in view.groups)
                Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: <Widget>[
                    if (group.isRecent)
                      CommandGroupName(texts.recent)
                    else if (group.label != '')
                      CommandGroupName(group.label),
                    for (final CommandOption option in group.options)
                      CommandRow(
                        option: option,
                        isActive: option.index == view.active,
                        node: _nodes[option.index],
                        colors: colors,
                        metrics: metrics,
                        onHovered: () => _handleHovered(option),
                        onPressed: () => _choose(option),
                      ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  /// The row that says that the commands are loading, or that there are none.
  Widget? _note(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    _View view,
  ) {
    final bool isEmpty = view.options.isEmpty;
    if (!isEmpty && !widget.loading) return null;
    final Color color = theme.colors.textSubtle;
    final Widget note = Padding(
      padding: const EdgeInsets.symmetric(
        vertical: OhmyuiTokens.spacing6,
        horizontal: OhmyuiTokens.spacing4,
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          if (widget.loading)
            SpinningLoader(
              size: OhmyuiTokens.iconSizeLg,
              color: color,
              slowsDown: true,
            )
          else
            Icon(
              OhmyuiIcons.searchX,
              size: OhmyuiTokens.iconSizeLg,
              color: color,
            ),
          Flexible(
            child: Text(
              widget.loading
                  ? texts.loading
                  : noCommandsText(_controller.text, texts),
              textAlign: TextAlign.center,
              style: paletteTextStyle(theme, OhmyuiTokens.fontSizeSm, color),
            ),
          ),
        ],
      ),
    );
    // The keyboard of a phone on its side leaves little space.
    return isEmpty
        ? Flexible(child: SingleChildScrollView(primary: false, child: note))
        : note;
  }

  /// The keys that move, choose and close.
  Widget _hints(
    OhmyuiThemeData theme,
    OhmyuiCommandPaletteMessages texts,
    PaletteMetrics metrics,
    _View view,
  ) {
    Widget hint(List<String> keys, String text) => Row(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing1,
      children: <Widget>[
        for (final String key in keys)
          OhmyuiKbd(<String>[key], size: OhmyuiKbdSize.xs),
        Text(
          text,
          style: paletteTextStyle(
            theme,
            OhmyuiTokens.fontSizeXs,
            theme.colors.textSubtle,
          ),
        ),
      ],
    );
    return ExcludeSemantics(
      child: DecoratedBox(
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(color: theme.colors.borderDefault, width: _border),
          ),
        ),
        child: Padding(
          padding: EdgeInsets.symmetric(
            vertical: OhmyuiTokens.spacing2 + _border,
            horizontal: metrics.paddingX,
          ),
          child: Wrap(
            spacing: OhmyuiTokens.spacing5,
            runSpacing: OhmyuiTokens.spacing1_5,
            children: <Widget>[
              hint(const <String>['↑', '↓'], texts.hintMove),
              hint(<String>[texts.enterKey], texts.hintChoose),
              hint(const <String>[
                'Esc',
              ], view.pages.isEmpty ? texts.hintClose : texts.back),
            ],
          ),
        ),
      ),
    );
  }
}
