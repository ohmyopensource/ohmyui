// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file code_block.dart
// @description OhmyuiCodeBlock: a block of code with colors for its language, a
// header with the name of the file and a copy button, optional line numbers,
// highlighted lines, wrapping and a maximum height.

import 'package:flutter/rendering.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/widgets.dart';

import '../copy_button/copy_button.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/keyboard_scroll.dart';
import 'code_tokens.dart';

/// Block of code, as wide as its container.
///
/// The [language] gives the colors and the name in the header: TypeScript,
/// JavaScript, JSON, HTML, CSS, Bash, Python, Java, Dart, SQL and YAML, with
/// their usual short names. With another language the code is plain.
///
/// Inside a `SelectionArea` the code can be selected, and the numbers of the
/// lines are not copied with it.
///
/// ```dart
/// const OhmyuiCodeBlock(
///   'final double average = sum / count;',
///   language: 'dart',
///   filename: 'average.dart',
/// )
/// ```
class OhmyuiCodeBlock extends StatefulWidget {
  /// Creates a block with some code.
  const OhmyuiCodeBlock(
    this.code, {
    super.key,
    this.language = '',
    this.filename = '',
    this.semanticLabel = '',
    this.lineNumbers = false,
    this.startLine = 1,
    this.highlight = const <int>{},
    this.wrap = false,
    this.maxHeight,
    this.copyable = true,
    this.onCopied,
  });

  /// Code to show. The last line break is left out.
  final String code;

  /// Language of the code, such as `ts`, `html` or `bash`.
  final String language;

  /// Name of the file in the header.
  final String filename;

  /// Name of the block for screen readers. When empty, "Code: " in the language
  /// of the application, with the file or the language.
  final String semanticLabel;

  /// Whether the lines show their numbers.
  final bool lineNumbers;

  /// Number of the first line.
  final int startLine;

  /// Numbers of the highlighted lines, counted from [startLine].
  final Set<int> highlight;

  /// Whether the long lines wrap, instead of scrolling sideways.
  final bool wrap;

  /// Height after which the code scrolls, without the header.
  final double? maxHeight;

  /// Whether the header shows the copy button.
  final bool copyable;

  /// Called with the code after the button has copied it.
  final ValueChanged<String>? onCopied;

  @override
  State<OhmyuiCodeBlock> createState() => _OhmyuiCodeBlockState();
}

class _OhmyuiCodeBlockState extends State<OhmyuiCodeBlock> {
  static const double _border = 1.5;

  /// Character of a line without text, which takes no space.
  static const String _blank = '\u200B';

  final _CodeSelection _selection = _CodeSelection();
  late String _text;
  late List<List<CodeToken>> _lines;

  @override
  void initState() {
    super.initState();
    _read();
  }

  @override
  void didUpdateWidget(OhmyuiCodeBlock oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.code != oldWidget.code ||
        widget.language != oldWidget.language) {
      _read();
    }
  }

  @override
  void dispose() {
    _selection.dispose();
    super.dispose();
  }

  void _read() {
    _text = codeText(widget.code);
    _lines = <List<CodeToken>>[
      for (final List<CodeToken> line in tokenizeCode(_text, widget.language))
        expandTabs(line),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final OhmyuiCodeBlockMessages texts = OhmyuiI18n.of(context).codeBlock;
    final String language = languageLabel(widget.language);
    final String title = widget.filename != '' ? widget.filename : language;
    final TextDirection direction = Directionality.of(context);
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel != ''
          ? widget.semanticLabel
          : title != ''
          ? interpolate(texts.labelNamed, <String, Object>{'name': title})
          : texts.label,
      // The code goes from left to right in every language.
      child: Directionality(
        textDirection: TextDirection.ltr,
        child: KeyboardScroll(
          radius: OhmyuiTokens.radiusMd,
          ringColor: colors.primary.focus,
          builder:
              (
                BuildContext context,
                ScrollController horizontal,
                ScrollController vertical,
              ) => _frame(theme, <Widget>[
                if (title != '' || widget.copyable)
                  Directionality(
                    textDirection: direction,
                    child: SelectionContainer.disabled(
                      child: _header(theme, texts, title, language),
                    ),
                  ),
                _code(theme, horizontal, vertical),
              ]),
        ),
      ),
    );
  }

  Widget _frame(OhmyuiThemeData theme, List<Widget> children) {
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: _backgroundOf(theme),
        borderColor: theme.colors.borderDefault,
        borderWidth: _border,
      ),
      child: Padding(
        padding: const EdgeInsets.all(_border),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd - _border),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: children,
          ),
        ),
      ),
    );
  }

  static Color _backgroundOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade50
      : theme.colors.neutral.shade100;

  // Header.

  Widget _header(
    OhmyuiThemeData theme,
    OhmyuiCodeBlockMessages texts,
    String title,
    String language,
  ) {
    final OhmyuiColors colors = theme.colors;
    final bool isFile = widget.filename != '';
    final TextStyle style = TextStyle(
      color: colors.textSubtle,
      fontFamily: theme.bodyFontFamily,
      fontSize: OhmyuiTokens.fontSizeSm,
      fontWeight: OhmyuiTokens.fontWeightMedium,
      height: OhmyuiTokens.fontLineHeightSnug,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    return DecoratedBox(
      decoration: BoxDecoration(
        color: theme.isDark ? colors.neutral.shade100 : colors.neutral.shade50,
        border: Border(
          bottom: BorderSide(color: colors.borderDefault, width: _border),
        ),
      ),
      child: Padding(
        padding: const EdgeInsetsDirectional.only(
          start: OhmyuiTokens.spacing4,
          end: OhmyuiTokens.spacing1_5,
          bottom: _border,
        ),
        child: ConstrainedBox(
          constraints: const BoxConstraints(
            minHeight: OhmyuiTokens.controlHeightMd,
          ),
          child: Row(
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    vertical: OhmyuiTokens.spacing1,
                  ),
                  child: Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: !isFile
                        ? style
                        : style.copyWith(
                            color: colors.textDefault,
                            fontFamily: theme.monoFontFamily,
                            fontFamilyFallback: theme.monoFontFamilyFallback,
                          ),
                  ),
                ),
              ),
              if (isFile && language != '')
                Text(
                  language,
                  style: style.copyWith(
                    fontSize: OhmyuiTokens.fontSizeXs,
                    fontWeight: OhmyuiTokens.fontWeightRegular,
                  ),
                ),
              if (widget.copyable)
                OhmyuiCopyButton(
                  value: _text,
                  label: texts.copy,
                  size: OhmyuiCopyButtonSize.xs,
                  onCopied: widget.onCopied,
                ),
            ],
          ),
        ),
      ),
    );
  }

  // Code.

  Widget _code(
    OhmyuiThemeData theme,
    ScrollController horizontal,
    ScrollController vertical,
  ) {
    final TextStyle style = TextStyle(
      color: theme.colors.textDefault,
      fontFamily: theme.monoFontFamily,
      fontFamilyFallback: theme.monoFontFamilyFallback,
      fontSize: OhmyuiTokens.fontSizeSm,
      fontWeight: OhmyuiTokens.fontWeightRegular,
      height: OhmyuiTokens.fontLineHeightRelaxed,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    final double? gutter = widget.lineNumbers ? _gutterOf(style) : null;
    Widget lines = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        for (final (int index, List<CodeToken> line) in _lines.indexed)
          _line(theme, style, widget.startLine + index, line, gutter),
      ],
    );
    if (SelectionContainer.maybeOf(context) != null) {
      lines = SelectionContainer(delegate: _selection, child: lines);
    }
    // Screen readers read the lines as one text.
    final Widget content = Semantics(
      container: true,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: OhmyuiTokens.spacing3),
        child: lines,
      ),
    );
    final Widget area = widget.wrap
        ? content
        : LayoutBuilder(
            builder: (BuildContext context, BoxConstraints constraints) =>
                SingleChildScrollView(
                  controller: horizontal,
                  scrollDirection: Axis.horizontal,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minWidth: constraints.maxWidth),
                    child: IntrinsicWidth(child: content),
                  ),
                ),
          );
    return switch (widget.maxHeight) {
      null => area,
      final double maxHeight => ConstrainedBox(
        constraints: BoxConstraints(maxHeight: maxHeight),
        child: SingleChildScrollView(controller: vertical, child: area),
      ),
    };
  }

  /// Width of the numbers of the lines.
  double _gutterOf(TextStyle style) {
    final int last = widget.startLine + _lines.length - 1;
    final TextPainter painter = TextPainter(
      text: TextSpan(text: '0' * '$last'.length, style: style),
      textDirection: TextDirection.ltr,
      textScaler: MediaQuery.textScalerOf(context),
    )..layout();
    final double width = painter.width;
    painter.dispose();
    return width + OhmyuiTokens.spacing4;
  }

  Widget _line(
    OhmyuiThemeData theme,
    TextStyle style,
    int number,
    List<CodeToken> tokens,
    double? gutter,
  ) {
    final OhmyuiColors colors = theme.colors;
    final bool isHighlighted = widget.highlight.contains(number);
    final Widget code = Text.rich(
      TextSpan(
        semanticsLabel: tokens.isEmpty ? '' : null,
        text: tokens.isEmpty ? _blank : null,
        children: <TextSpan>[
          for (final CodeToken token in tokens)
            TextSpan(
              text: token.text,
              style: _styleOf(colors, token.type, isHighlighted: isHighlighted),
            ),
        ],
      ),
      style: style,
      softWrap: widget.wrap,
    );
    final Widget line = Padding(
      padding: EdgeInsets.only(
        left: gutter == null ? OhmyuiTokens.spacing4 : 0,
        right: OhmyuiTokens.spacing4,
      ),
      child: gutter == null
          ? code
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: <Widget>[
                SelectionContainer.disabled(
                  child: ExcludeSemantics(
                    child: Container(
                      width: gutter,
                      margin: const EdgeInsets.only(
                        right: OhmyuiTokens.spacing3,
                      ),
                      child: Text(
                        '$number',
                        textAlign: TextAlign.right,
                        softWrap: false,
                        style: style.copyWith(
                          color: isHighlighted
                              ? colors.textDefault
                              : colors.textSubtle,
                        ),
                      ),
                    ),
                  ),
                ),
                Expanded(child: code),
              ],
            ),
    );
    if (!isHighlighted) return line;
    final Color accent = colors.primary.strong;
    return DecoratedBox(
      decoration: BoxDecoration(
        color: Color.alphaBlend(
          accent.withValues(alpha: accent.a * (theme.isDark ? 0.18 : 0.12)),
          _backgroundOf(theme),
        ),
        border: Border(left: BorderSide(color: accent, width: 3)),
      ),
      child: line,
    );
  }

  /// Look of a piece of code, or null for plain text.
  static TextStyle? _styleOf(
    OhmyuiColors colors,
    CodeTokenType? type, {
    required bool isHighlighted,
  }) => switch (type) {
    CodeTokenType.comment => TextStyle(
      // Comments keep their contrast on the tint of a highlighted line.
      color: isHighlighted ? colors.textMuted : colors.textSubtle,
      fontStyle: FontStyle.italic,
    ),
    CodeTokenType.string => TextStyle(color: colors.success.strong),
    CodeTokenType.number => TextStyle(color: colors.warning.strong),
    CodeTokenType.keyword => TextStyle(color: colors.secondary.strong),
    CodeTokenType.literal ||
    CodeTokenType.attribute => TextStyle(color: colors.tertiary.strong),
    CodeTokenType.type ||
    CodeTokenType.property => TextStyle(color: colors.info.strong),
    CodeTokenType.function => TextStyle(color: colors.primary.strong),
    CodeTokenType.tag ||
    CodeTokenType.variable => TextStyle(color: colors.error.strong),
    null => null,
  };
}

/// Selection of the lines of a block, copied with a line break between them.
class _CodeSelection extends StaticSelectionContainerDelegate {
  @override
  void didChangeSelectables() {
    super.didChangeSelectables();
    // The lines join the selection around the block at the end of a frame.
    SchedulerBinding.instance.scheduleFrame();
  }

  @override
  SelectedContent? getSelectedContent() {
    final List<String> lines = <String>[
      for (final Selectable line in selectables)
        if (line.getSelectedContent() case final SelectedContent content)
          content.plainText.replaceAll(_OhmyuiCodeBlockState._blank, ''),
    ];
    return lines.isEmpty ? null : SelectedContent(plainText: lines.join('\n'));
  }
}
