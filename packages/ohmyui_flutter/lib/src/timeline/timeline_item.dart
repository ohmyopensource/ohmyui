// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file timeline_item.dart
// @description Event of OhmyuiTimeline, with its state and its color.

import 'package:flutter/widgets.dart';

/// Color of the markers and of the lines of an `OhmyuiTimeline`.
enum OhmyuiTimelineVariant {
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

/// State of an event of an `OhmyuiTimeline` that shows a process.
enum OhmyuiTimelineStatus {
  /// The event is done: its marker and the line after it have the color.
  done,

  /// The event is in progress: its marker has a halo.
  current,

  /// The event is to come: its marker is empty.
  upcoming,
}

/// Event of an `OhmyuiTimeline`.
@immutable
class OhmyuiTimelineItem {
  /// Creates an event.
  const OhmyuiTimelineItem({
    this.title = '',
    this.description = '',
    this.date,
    this.showTime = false,
    this.dateLabel = '',
    this.icon,
    this.status,
    this.variant,
    this.child,
  });

  /// Title of the event.
  final String title;

  /// Text under the title.
  final String description;

  /// Date of the event, written in the language of the application.
  final DateTime? date;

  /// Whether the time is after the [date].
  final bool showTime;

  /// Text in place of the [date], such as "Yesterday".
  final String dateLabel;

  /// Icon in the marker, usually an [Icon], in place of a dot. The timeline
  /// gives it its size and its color.
  final Widget? icon;

  /// State of the event, for a process.
  final OhmyuiTimelineStatus? status;

  /// Color of this event, in place of the one of the timeline.
  final OhmyuiTimelineVariant? variant;

  /// Content of the event, in place of its title, its date and its
  /// description.
  final Widget? child;
}
