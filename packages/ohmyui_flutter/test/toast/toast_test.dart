// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast_test.dart
// @description Unit tests of OhmyuiToastController: the variants and the
// defaults, the limit of each place, how the toasts close and stop, and the
// text that screen readers read.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/toast/toast_item.dart';

void main() {
  late OhmyuiToastController controller;
  setUp(() {
    controller = OhmyuiToastController()
      // As a container does, which waits for the exit of the toasts.
      ..addListener(() {});
    addTearDown(controller.dispose);
  });

  OhmyuiToast toastOf(String id) =>
      controller.toasts.singleWhere((OhmyuiToast toast) => toast.id == id);

  test('should show a neutral toast with the defaults', () {
    final OhmyuiToast toast = toastOf(controller.show('Saved'));
    expect(toast.message, 'Saved');
    expect(toast.title, '');
    expect(toast.variant, OhmyuiToastVariant.neutral);
    expect(toast.duration, const Duration(seconds: 4));
    expect(toast.position, OhmyuiToastPosition.topEnd);
    expect(toast.dismissible, isTrue);
  });

  test('should set the variant with the shortcuts', () {
    controller
      ..success('a')
      ..error('b')
      ..warning('c')
      ..info('d');
    expect(
      <OhmyuiToastVariant>[
        for (final OhmyuiToast toast in controller.toasts) toast.variant,
      ],
      <OhmyuiToastVariant>[
        OhmyuiToastVariant.success,
        OhmyuiToastVariant.error,
        OhmyuiToastVariant.warning,
        OhmyuiToastVariant.info,
      ],
    );
  });

  test('should take the values of the container, or its own ones', () {
    controller.configure(
      duration: const Duration(seconds: 2),
      errorDuration: const Duration(seconds: 9),
      position: OhmyuiToastPosition.bottomCenter,
      maxPerPosition: 5,
    );
    expect(toastOf(controller.info('a')).duration, const Duration(seconds: 2));
    expect(toastOf(controller.error('b')).duration, const Duration(seconds: 9));
    final OhmyuiToast own = toastOf(
      controller.error(
        'c',
        duration: Duration.zero,
        position: OhmyuiToastPosition.topStart,
      ),
    );
    expect(own.duration, Duration.zero);
    expect(own.position, OhmyuiToastPosition.topStart);
  });

  test('should close the oldest toast of a full place', () {
    final List<String> ids = <String>[
      for (int index = 0; index < 5; index++) controller.show('$index'),
    ];
    final String other = controller.show(
      'other',
      position: OhmyuiToastPosition.bottomEnd,
    );
    expect(controller.toasts.any((OhmyuiToast t) => t.isLeaving), isFalse);
    controller.show('new');
    expect(toastOf(ids.first).isLeaving, isTrue);
    expect(toastOf(ids[1]).isLeaving, isFalse);
    expect(toastOf(other).isLeaving, isFalse);
  });

  test('should close one toast, the ones of a place or all of them', () {
    final String first = controller.show('first');
    final String second = controller.show('second');
    final String bottom = controller.show(
      'bottom',
      position: OhmyuiToastPosition.bottomEnd,
    );
    controller.dismiss(first);
    expect(toastOf(first).isLeaving, isTrue);
    expect(toastOf(second).isLeaving, isFalse);
    controller.dismissPosition(OhmyuiToastPosition.bottomEnd);
    expect(toastOf(bottom).isLeaving, isTrue);
    expect(toastOf(second).isLeaving, isFalse);
    controller.dismissAll();
    expect(toastOf(second).isLeaving, isTrue);
    controller.remove(second);
    expect(controller.toasts, hasLength(2));
  });

  test('should close at once without a container', () {
    final OhmyuiToastController alone = OhmyuiToastController();
    addTearDown(alone.dispose);
    alone.dismiss(alone.show('Saved'));
    expect(alone.toasts, isEmpty);
  });

  test('should pause and resume a toast that is not going away', () {
    final String id = controller.show('Saved');
    controller.pause(id);
    expect(toastOf(id).isPaused, isTrue);
    controller.resume(id);
    expect(toastOf(id).isPaused, isFalse);
    controller
      ..dismiss(id)
      ..pause(id);
    expect(toastOf(id).isPaused, isFalse);
  });

  test('should name the variant and separate the title', () {
    controller
      ..success('Your changes are saved.', title: 'Saved')
      ..error('The file is too large.', title: 'Upload failed!')
      ..show('Synced.');
    expect(
      <String>[
        for (final OhmyuiToast toast in controller.toasts)
          toastAnnouncement(toast, OhmyuiMessages.en.toast),
      ],
      <String>[
        'Success: Saved. Your changes are saved.',
        'Error: Upload failed! The file is too large.',
        'Notification: Synced.',
      ],
    );
  });
}
