// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file stepper.dart
// @description OhmyuiStepper: a process split into steps, with the list of the
// steps and their state, the content of the active step and the buttons to move
// between them, in a row or in a column, free or linear, in eight colors and
// four sizes.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../button/button.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import '../utils/motion.dart';
import '../utils/neutral_set.dart';
import 'step_header.dart';
import 'step_progress.dart';

/// Color of the active and completed steps, of the lines and of the buttons of
/// an [OhmyuiStepper].
enum OhmyuiStepperVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Size of an [OhmyuiStepper].
enum OhmyuiStepperSize {
  /// Circles of 24 pixels.
  xs,

  /// Circles of 28 pixels.
  sm,

  /// Circles of 32 pixels.
  md,

  /// Circles of 40 pixels.
  lg,
}

/// Place of the labels of a horizontal [OhmyuiStepper].
enum OhmyuiStepperLabelPosition {
  /// Beside the circles.
  end,

  /// Under the circles.
  bottom,
}

/// Step of an [OhmyuiStepper].
@immutable
class OhmyuiStep {
  /// Creates a step.
  const OhmyuiStep({
    required this.label,
    this.description = '',
    this.icon,
    this.completed,
    this.optional = false,
    this.errorMessage = '',
    this.child,
  });

  /// Name of the step.
  final String label;

  /// Second line under the label.
  final String description;

  /// Icon in place of the number of the step, usually an [Icon].
  final Widget? icon;

  /// Whether the step is completed. When null, it is once the user moves past
  /// it. With false, a linear stepper does not move past it.
  final bool? completed;

  /// Whether the step shows that it is optional.
  final bool optional;

  /// Error under the label, in place of the [description]. The step is then in
  /// the error state.
  final String errorMessage;

  /// Content of the step. It keeps its state, such as the text of its fields,
  /// when another step is active.
  final Widget? child;
}

/// Process split into steps, such as an enrollment.
///
/// The application keeps the active step: [onChanged] gets the one that the
/// user opens, from the list or with the buttons under the content. A linear
/// stepper opens a step only when the ones before it are completed. Where the
/// labels of a horizontal stepper have no room, only the circles show, with the
/// active step under them.
///
/// ```dart
/// OhmyuiStepper(
///   linear: true,
///   activeIndex: step,
///   onChanged: (int index) => setState(() => step = index),
///   onFinished: enroll,
///   steps: const <OhmyuiStep>[
///     OhmyuiStep(label: 'Course', child: CourseForm()),
///     OhmyuiStep(label: 'Documents', child: DocumentsForm()),
///     OhmyuiStep(label: 'Summary', child: Summary()),
///   ],
/// )
/// ```
class OhmyuiStepper extends StatefulWidget {
  /// Creates a stepper.
  const OhmyuiStepper({
    super.key,
    required this.steps,
    required this.activeIndex,
    this.linear = false,
    this.orientation = Axis.horizontal,
    this.labelPosition = OhmyuiStepperLabelPosition.end,
    this.variant = OhmyuiStepperVariant.primary,
    this.size = OhmyuiStepperSize.md,
    this.showNavigation = true,
    this.backLabel = '',
    this.nextLabel = '',
    this.finishLabel = '',
    this.semanticLabel = '',
    required this.onChanged,
    this.onFinished,
    this.onBlocked,
  });

  /// Steps, in order.
  final List<OhmyuiStep> steps;

  /// Index of the active step.
  final int activeIndex;

  /// Whether a step opens only when the ones before it are completed.
  final bool linear;

  /// Direction of the steps: in a row with the content below them, or in a
  /// column with the content under the active one.
  final Axis orientation;

  /// Place of the labels in a row.
  final OhmyuiStepperLabelPosition labelPosition;

  /// Color of the active and completed steps, of the lines and of the buttons.
  final OhmyuiStepperVariant variant;

  /// Size of the texts, of the circles and of the buttons.
  final OhmyuiStepperSize size;

  /// Whether the content ends with the buttons to go back and forward, and to
  /// finish on the last step.
  final bool showNavigation;

  /// Text of the button that goes back. When empty, the one of the language.
  final String backLabel;

  /// Text of the button that goes forward. When empty, the one of the language.
  final String nextLabel;

  /// Text of the button of the last step. When empty, the one of the language.
  final String finishLabel;

  /// Name of the list of the steps that screen readers read. When empty, the
  /// one of the language.
  final String semanticLabel;

  /// Called with the index of the step that the user opens. When null, the
  /// stepper does not respond.
  final ValueChanged<int>? onChanged;

  /// Called when the user finishes, from the button of the last step.
  final VoidCallback? onFinished;

  /// Called with the index of the step that keeps a linear stepper from going
  /// on or from finishing.
  final ValueChanged<int>? onBlocked;

  @override
  State<OhmyuiStepper> createState() => _OhmyuiStepperState();
}

class _OhmyuiStepperState extends State<OhmyuiStepper>
    with SingleTickerProviderStateMixin {
  /// Entrance of the content below a row, at its end while nothing changes.
  late final AnimationController _entrance = AnimationController(
    vsync: this,
    duration: OhmyuiTokens.transitionDurationSlow,
    value: 1,
  );
  late final Animation<double> _entered = _entrance.drive(
    CurveTween(curve: OhmyuiTokens.transitionEasingEaseInOut),
  );

  final FocusNode _rootNode = FocusNode();

  /// Focus of the content of each step.
  final List<FocusNode> _contentNodes = <FocusNode>[];

  late int _current;
  late int _furthest;

  /// Step that the user asked to open.
  int? _requested;

  bool get _isVertical => widget.orientation == Axis.vertical;

  int get _last => widget.steps.length - 1;

  StepProgress get _progress => (
    completed: <bool?>[
      for (final OhmyuiStep step in widget.steps) step.completed,
    ],
    current: _current,
    furthest: _furthest,
    isLinear: widget.linear,
  );

  StepMetrics get _metrics => switch (widget.size) {
    OhmyuiStepperSize.xs => const StepMetrics(
      fontSize: OhmyuiTokens.fontSizeXs,
      noteFontSize: OhmyuiTokens.fontSize2xs,
      circle: OhmyuiTokens.spacing6,
      iconSize: OhmyuiTokens.iconSizeXs,
    ),
    OhmyuiStepperSize.sm => const StepMetrics(
      fontSize: OhmyuiTokens.fontSizeSm,
      noteFontSize: OhmyuiTokens.fontSizeXs,
      circle: OhmyuiTokens.spacing7,
      iconSize: OhmyuiTokens.iconSizeSm,
    ),
    OhmyuiStepperSize.md => const StepMetrics(
      fontSize: OhmyuiTokens.fontSizeMd,
      noteFontSize: OhmyuiTokens.fontSizeSm,
      circle: OhmyuiTokens.spacing8,
      iconSize: OhmyuiTokens.iconSizeMd,
    ),
    OhmyuiStepperSize.lg => const StepMetrics(
      fontSize: OhmyuiTokens.fontSizeLg,
      noteFontSize: OhmyuiTokens.fontSizeMd,
      circle: OhmyuiTokens.spacing10,
      iconSize: OhmyuiTokens.iconSizeXl,
    ),
  };

  @override
  void initState() {
    super.initState();
    _current = clampStep(widget.activeIndex, widget.steps.length);
    _furthest = _current;
    _updateContentNodes();
  }

  @override
  void didUpdateWidget(OhmyuiStepper oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateContentNodes();
    final int current = clampStep(widget.activeIndex, widget.steps.length);
    if (current == _current) return;
    _current = current;
    _furthest = math.max(_furthest, current);
    _entrance.forward(from: 0);
    // The old content, or the button that was pressed, is no longer there.
    if (_requested == current && _rootNode.hasFocus) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && _current == current) {
          _contentNodes[current].requestFocus();
        }
      });
    }
    _requested = null;
  }

  @override
  void dispose() {
    _entrance.dispose();
    _rootNode.dispose();
    for (final FocusNode node in _contentNodes) {
      node.dispose();
    }
    super.dispose();
  }

  void _updateContentNodes() {
    while (_contentNodes.length < widget.steps.length) {
      _contentNodes.add(FocusNode());
    }
    while (_contentNodes.length > widget.steps.length) {
      _contentNodes.removeLast().dispose();
    }
  }

  void _goTo(int index) {
    if (stepBlocker(_progress, index) case final int blocker) {
      widget.onBlocked?.call(blocker);
      return;
    }
    _requested = index;
    widget.onChanged!(index);
  }

  void _finish() {
    if (stepBlocker(_progress, widget.steps.length, from: 0)
        case final int blocker) {
      widget.onBlocked?.call(blocker);
      return;
    }
    setState(() => _furthest = widget.steps.length);
    widget.onFinished?.call();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.steps.isEmpty) return const SizedBox.shrink();
    return Focus(
      focusNode: _rootNode,
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      child: FillWidth(child: _isVertical ? _column() : _row()),
    );
  }

  /// The list of the steps, for screen readers.
  Widget _list(Widget child) => Semantics(
    container: true,
    explicitChildNodes: true,
    label: widget.semanticLabel != ''
        ? widget.semanticLabel
        : OhmyuiI18n.of(context).stepper.label,
    child: child,
  );

  Widget _header(int index, StepHeaderLayout layout) {
    final OhmyuiStepperMessages texts = OhmyuiI18n.of(context).stepper;
    final OhmyuiStep step = widget.steps[index];
    final bool isCompleted = isStepCompleted(_progress, index);
    final bool hasError = step.errorMessage != '';
    final List<String> notes = <String>[
      if (step.optional) texts.optional,
      if (!hasError && step.description != '') step.description,
    ];
    return StepHeader(
      semanticLabel: <String>[
        _nameOf(index),
        if (hasError) texts.error else if (isCompleted) texts.completed,
        ...notes,
        if (hasError) step.errorMessage,
      ].join(', '),
      number: index + 1,
      icon: step.icon,
      label: step.label,
      notes: notes,
      errorMessage: step.errorMessage,
      isCurrent: index == _current,
      isCompleted: isCompleted,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      metrics: _metrics,
      layout: layout,
      onPressed:
          widget.onChanged == null ||
              index == _current ||
              stepBlocker(_progress, index) != null
          ? null
          : () => _goTo(index),
    );
  }

  /// Place and label of a step, such as "Step 2 of 3: Documents".
  String _nameOf(int index) =>
      interpolate(OhmyuiI18n.of(context).stepper.panel, <String, Object>{
        'index': index + 1,
        'total': widget.steps.length,
        'label': widget.steps[index].label,
      });

  /// Color of the line after a step.
  Color _lineColorOf(OhmyuiThemeData theme, int index) =>
      isStepCompleted(_progress, index)
      ? _colorOf(theme.colors).strong
      : theme.colors.borderDefault;

  // Steps in a row.

  Widget _row() {
    final double move = reducesMotionOf(context) ? 0 : 0.5 * _metrics.fontSize;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        LayoutBuilder(builder: _buildSteps),
        SizedBox(height: 1.25 * _metrics.fontSize),
        AnimatedBuilder(
          animation: _entered,
          builder: (BuildContext context, Widget? child) => Opacity(
            opacity: _entered.value,
            alwaysIncludeSemantics: true,
            child: Transform.translate(
              offset: Offset(0, move * (1 - _entered.value)),
              child: child,
            ),
          ),
          child: FillWidth(
            // Screen readers tell the new step when it changes.
            child: Semantics(
              container: true,
              explicitChildNodes: true,
              liveRegion: true,
              label: _nameOf(_current),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  for (int index = 0; index <= _last; index++)
                    Visibility(
                      visible: index == _current,
                      maintainState: true,
                      child: _content(index),
                    ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSteps(BuildContext context, BoxConstraints constraints) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final StepMetrics metrics = _metrics;
    final int count = widget.steps.length;
    final double natural = _naturalWidth(theme);
    final bool isCompact = constraints.maxWidth < natural;
    final double needed = isCompact ? count * metrics.circleWidth : natural;
    final double width = constraints.hasBoundedWidth
        ? math.max(constraints.maxWidth, needed)
        : needed;
    final bool isBelow =
        widget.labelPosition == OhmyuiStepperLabelPosition.bottom;
    final double cell = width / count;

    Widget steps;
    if (isCompact || isBelow) {
      final StepHeaderLayout layout = isCompact
          ? StepHeaderLayout.circle
          : StepHeaderLayout.below;
      // Beside the labels, the first circle and the last one are at the ends.
      final bool isSpread = isCompact && !isBelow && count > 1;
      steps = CustomPaint(
        foregroundPainter: StepLinesPainter(
          centers: <double>[
            for (int index = 0; index < count; index++)
              isSpread
                  ? metrics.circleWidth / 2 +
                        index * (width - metrics.circleWidth) / (count - 1)
                  : isBelow
                  ? cell * (index + 0.5)
                  : metrics.circleWidth / 2,
          ],
          colors: <Color>[
            for (int index = 0; index < count; index++)
              _lineColorOf(theme, index),
          ],
          metrics: metrics,
          direction: Directionality.of(context),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: <Widget>[
            for (int index = 0; index < count; index++)
              if (isBelow)
                Expanded(
                  child: Align(
                    alignment: Alignment.topCenter,
                    heightFactor: 1,
                    child: _header(index, layout),
                  ),
                )
              else
                _header(index, layout),
          ],
        ),
      );
    } else {
      steps = Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          for (int index = 0; index < count; index++) ...<Widget>[
            _header(index, StepHeaderLayout.row),
            if (index < _last)
              Expanded(
                child: Padding(
                  padding: EdgeInsets.only(
                    top: metrics.lineTop,
                    left: metrics.lineSpace,
                    right: metrics.lineSpace,
                  ),
                  child: DecoratedBox(
                    decoration: ShapeDecoration(
                      shape: const StadiumBorder(),
                      color: _lineColorOf(theme, index),
                    ),
                    child: const SizedBox(height: StepMetrics.lineWidth),
                  ),
                ),
              ),
          ],
        ],
      );
    }

    steps = _list(SizedBox(width: width, child: steps));
    if (width > constraints.maxWidth) {
      steps = SingleChildScrollView(
        primary: false,
        scrollDirection: Axis.horizontal,
        child: steps,
      );
    }
    if (!isCompact) return steps;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 0.5 * metrics.fontSize,
      children: <Widget>[steps, _summary(theme)],
    );
  }

  /// Width of the steps with their labels, with some room for the lines.
  double _naturalWidth(OhmyuiThemeData theme) {
    final StepMetrics metrics = _metrics;
    // The label of the active step is the widest: the layout does not depend on
    // which one it is.
    final TextStyle labelStyle = metrics.labelStyle(
      theme,
      MediaQuery.boldTextOf(context)
          ? FontWeight.bold
          : OhmyuiTokens.fontWeightSemibold,
    );
    final TextStyle noteStyle = metrics.noteStyle(theme);
    final String optional = OhmyuiI18n.of(context).stepper.optional;
    final bool isBelow =
        widget.labelPosition == OhmyuiStepperLabelPosition.bottom;
    double widest = 0;
    double sum = 0;
    for (final OhmyuiStep step in widget.steps) {
      final double label = _widthOf(step.label, labelStyle);
      final double note = <String>[
        if (step.optional) optional,
        step.errorMessage != '' ? step.errorMessage : step.description,
      ].map((String text) => _widthOf(text, noteStyle)).reduce(math.max);
      widest = math.max(widest, label);
      sum +=
          metrics.circleWidth +
          metrics.gap +
          math.max(label, math.min(note, metrics.noteWidth));
    }
    return isBelow
        ? widget.steps.length *
              math.max(widest + 2 * metrics.paddingX, metrics.circleWidth)
        : sum + _last * (metrics.shortestLine + 2 * metrics.lineSpace);
  }

  double _widthOf(String text, TextStyle style) {
    if (text == '') return 0;
    final TextPainter painter = TextPainter(
      text: TextSpan(
        text: text,
        style: DefaultTextStyle.of(context).style.merge(style),
      ),
      textDirection: Directionality.of(context),
      textScaler: MediaQuery.textScalerOf(context),
      maxLines: 1,
    )..layout();
    final double width = painter.width;
    painter.dispose();
    return width.ceilToDouble();
  }

  /// The active step in words, under the circles without labels. Screen readers
  /// read it from the circles.
  Widget _summary(OhmyuiThemeData theme) {
    final StepMetrics metrics = _metrics;
    return ExcludeSemantics(
      child: Padding(
        padding: EdgeInsets.symmetric(horizontal: 0.5 * metrics.fontSize),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 0.125 * metrics.fontSize,
          children: <Widget>[
            Text(
              interpolate(OhmyuiI18n.of(context).stepper.step, <String, Object>{
                'index': _current + 1,
                'total': widget.steps.length,
              }),
              style: metrics
                  .noteStyle(theme)
                  .copyWith(color: theme.colors.textSubtle),
            ),
            Text(
              widget.steps[_current].label,
              style: metrics
                  .labelStyle(theme, OhmyuiTokens.fontWeightSemibold)
                  .copyWith(color: theme.colors.textDefault),
            ),
          ],
        ),
      ),
    );
  }

  // Steps in a column.

  Widget _column() {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final StepMetrics metrics = _metrics;
    final double gap = 0.5 * metrics.fontSize;
    return _list(
      Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: gap,
        children: <Widget>[
          for (int index = 0; index <= _last; index++)
            FillWidth(
              child: CustomPaint(
                foregroundPainter: index == _last
                    ? null
                    : StepStemPainter(
                        color: _lineColorOf(theme, index),
                        metrics: metrics,
                        gap: gap,
                        direction: Directionality.of(context),
                      ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    FillWidth(child: _header(index, StepHeaderLayout.column)),
                    _panel(index),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  /// Content under a step, which opens to its height. A closed one stays out of
  /// the reach of the keyboard and of screen readers.
  Widget _panel(int index) {
    final StepMetrics metrics = _metrics;
    final bool isOpen = index == _current;
    return ClipRect(
      child: AnimatedAlign(
        alignment: AlignmentDirectional.topStart,
        heightFactor: isOpen ? 1 : 0,
        duration: reducesMotionOf(context)
            ? Duration.zero
            : OhmyuiTokens.transitionDurationSlow,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
        child: TickerMode(
          enabled: isOpen,
          child: ExcludeFocus(
            excluding: !isOpen,
            child: ExcludeSemantics(
              excluding: !isOpen,
              child: FillWidth(
                child: Padding(
                  padding: EdgeInsetsDirectional.only(
                    top: 0.25 * metrics.fontSize,
                    bottom: 1.25 * metrics.fontSize,
                    start: metrics.paddingX + metrics.circle + metrics.gap,
                    // Room for the focus ring of a field.
                    end: 3,
                  ),
                  child: Semantics(
                    container: true,
                    explicitChildNodes: true,
                    label: _nameOf(index),
                    child: _content(index),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  // Content.

  /// Content of a step, with the buttons on the active one.
  Widget _content(int index) => Focus(
    focusNode: _contentNodes[index],
    skipTraversal: true,
    includeSemantics: false,
    child: Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        if (widget.steps[index].child case final Widget child)
          FillWidth(child: child),
        if (widget.showNavigation && index == _current)
          FillWidth(child: _navigation()),
      ],
    ),
  );

  Widget _navigation() {
    final OhmyuiStepperMessages texts = OhmyuiI18n.of(context).stepper;
    final bool isEnabled = widget.onChanged != null;
    Widget button(
      String label,
      OhmyuiButtonVariant variant,
      VoidCallback onPressed,
    ) => IntrinsicWidth(
      child: OhmyuiButton(
        label: label,
        variant: variant,
        size: switch (widget.size) {
          OhmyuiStepperSize.xs => OhmyuiButtonSize.xs,
          OhmyuiStepperSize.sm => OhmyuiButtonSize.sm,
          OhmyuiStepperSize.md => OhmyuiButtonSize.md,
          OhmyuiStepperSize.lg => OhmyuiButtonSize.lg,
        },
        onPressed: isEnabled ? onPressed : null,
      ),
    );
    String textOf(String label, String text) => label != '' ? label : text;

    return Padding(
      padding: EdgeInsets.only(top: 1.25 * _metrics.fontSize),
      child: Wrap(
        alignment: _current > 0
            ? WrapAlignment.spaceBetween
            : WrapAlignment.end,
        spacing: OhmyuiTokens.spacing3,
        runSpacing: OhmyuiTokens.spacing3,
        children: <Widget>[
          if (_current > 0)
            button(
              textOf(widget.backLabel, texts.back),
              OhmyuiButtonVariant.ghost,
              () => _goTo(_current - 1),
            ),
          if (_current < _last)
            button(
              textOf(widget.nextLabel, texts.next),
              _buttonVariant,
              () => _goTo(_current + 1),
            )
          else
            button(
              textOf(widget.finishLabel, texts.finish),
              _buttonVariant,
              _finish,
            ),
        ],
      ),
    );
  }

  OhmyuiButtonVariant get _buttonVariant => switch (widget.variant) {
    OhmyuiStepperVariant.primary => OhmyuiButtonVariant.primary,
    OhmyuiStepperVariant.secondary => OhmyuiButtonVariant.secondary,
    OhmyuiStepperVariant.tertiary => OhmyuiButtonVariant.tertiary,
    OhmyuiStepperVariant.success => OhmyuiButtonVariant.success,
    OhmyuiStepperVariant.warning => OhmyuiButtonVariant.warning,
    OhmyuiStepperVariant.error => OhmyuiButtonVariant.error,
    OhmyuiStepperVariant.info => OhmyuiButtonVariant.info,
    OhmyuiStepperVariant.neutral => OhmyuiButtonVariant.outline,
  };

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiStepperVariant.primary => colors.primary,
    OhmyuiStepperVariant.secondary => colors.secondary,
    OhmyuiStepperVariant.tertiary => colors.tertiary,
    OhmyuiStepperVariant.success => colors.success,
    OhmyuiStepperVariant.warning => colors.warning,
    OhmyuiStepperVariant.error => colors.error,
    OhmyuiStepperVariant.info => colors.info,
    OhmyuiStepperVariant.neutral => neutralSetOf(colors),
  };
}
