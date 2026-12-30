// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_time.dart
// @description OhmyuiRelativeTime: the time passed since an instant, or left
// until it, in the language of the application ("5 minutes ago", "in 2 days"),
// which updates itself, with the full date in a tooltip and the date in its
// place after a number of days.

import 'package:flutter/widgets.dart';

import '../calendar/date_language.dart';
import '../i18n/i18n.dart';
import '../time_picker/clock.dart';
import '../tooltip/tooltip.dart';
import 'relative_clock.dart';
import 'relative_text.dart';

export 'relative_text.dart' show OhmyuiRelativeTimeFormat;

/// Time passed since an instant, or left until it: "now" under 45 seconds, then
/// minutes, hours, days, months and years.
///
/// The text takes the font and the color of the place where it is, and updates
/// itself. The full date is in a tooltip, with the mouse or a long press, and
/// screen readers read it after the text.
///
/// ```dart
/// OhmyuiRelativeTime(message.sentAt)
/// ```
class OhmyuiRelativeTime extends StatefulWidget {
  /// Creates the text of a [time].
  const OhmyuiRelativeTime(
    this.time, {
    super.key,
    this.format = OhmyuiRelativeTimeFormat.long,
    this.threshold = 30,
    this.live = true,
    this.style,
  });

  /// The instant.
  final DateTime time;

  /// Length of the text.
  final OhmyuiRelativeTimeFormat format;

  /// Days after which the date is written in place of the time passed or left.
  /// When null, the time is always written.
  final int? threshold;

  /// Whether the text updates itself.
  final bool live;

  /// Style of the text, over the one of the place where it is.
  final TextStyle? style;

  @override
  State<OhmyuiRelativeTime> createState() => _OhmyuiRelativeTimeState();
}

class _OhmyuiRelativeTimeState extends State<OhmyuiRelativeTime> {
  /// Current time of a text that does not update itself.
  late DateTime _still;

  /// Text of the last build.
  String _shown = '';

  @override
  void initState() {
    super.initState();
    _still = relativeClock.now;
    if (widget.live) relativeClock.addListener(_update);
  }

  @override
  void didUpdateWidget(OhmyuiRelativeTime oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.live != oldWidget.live || widget.time != oldWidget.time) {
      _still = relativeClock.now;
    }
    if (widget.live == oldWidget.live) return;
    if (widget.live) {
      relativeClock.addListener(_update);
    } else {
      relativeClock.removeListener(_update);
    }
  }

  @override
  void dispose() {
    relativeClock.removeListener(_update);
    super.dispose();
  }

  /// Most ticks leave the text as it is.
  void _update() {
    if (_text != _shown) setState(() {});
  }

  String get _text => relativeText(
    widget.time,
    widget.live ? relativeClock.now : _still,
    language: OhmyuiI18n.languageOf(context),
    format: widget.format,
    threshold: widget.threshold,
  );

  @override
  Widget build(BuildContext context) {
    _shown = _text;
    final DateLanguage language = DateLanguage.of(
      OhmyuiI18n.languageOf(context),
    );
    final DateTime time = widget.time.toLocal();
    return OhmyuiTooltip(
      text: language.dayAt(
        language.longLabel(time),
        clockTextOf(context, time),
      ),
      child: Text(
        _shown,
        softWrap: false,
        // The text does not move when a digit changes.
        style: const TextStyle(
          fontFeatures: <FontFeature>[FontFeature.tabularFigures()],
        ).merge(widget.style),
      ),
    );
  }
}
