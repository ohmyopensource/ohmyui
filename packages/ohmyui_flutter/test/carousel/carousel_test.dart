// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file carousel_test.dart
// @description Unit tests of OhmyuiCarousel: what screen readers read, the
// arrows, the swipes, the dots, the keyboard, the position of the application,
// the slides in view, their height, the changes of size, the rotation, the
// focus and the touch area.

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';

import '../harness.dart';

const List<String> _places = <String>['Library', 'Lab', 'Canteen', 'Gym'];

void main() {
  late List<int> moves;

  setUp(() => moves = <int>[]);

  /// Carousel with a gap of 20 pixels, whose first slide has a name.
  Widget carousel({
    List<String> places = _places,
    int index = 0,
    int perView = 1,
    double peek = 0,
    bool loop = false,
    Duration? autoplay,
    OhmyuiCarouselArrowPlacement arrowPlacement = .sides,
  }) => OhmyuiCarousel(
    semanticLabel: 'Campus',
    index: index,
    perView: perView,
    gap: 20,
    peek: peek,
    loop: loop,
    autoplay: autoplay,
    arrowPlacement: arrowPlacement,
    onIndexChanged: moves.add,
    slides: <OhmyuiCarouselSlide>[
      for (final String place in places)
        OhmyuiCarouselSlide(
          label: place == 'Library' ? place : '',
          child: SizedBox(height: 100, child: Text(place)),
        ),
    ],
  );

  /// Distance of a slide from the start of the row.
  double startOf(WidgetTester tester, String place) =>
      tester.getTopLeft(find.text(place)).dx -
      tester.getTopLeft(find.byType(OhmyuiCarousel)).dx;

  Future<void> tapIcon(WidgetTester tester, IconData icon) async {
    await tester.tap(find.byIcon(icon));
    await tester.pumpAndSettle();
  }

  testWidgets('should name the carousel and its slides', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel());
    expect(find.semantics.byLabel('Campus'), findsOne);
    expect(
      find.semantics.byLabel('Slides'),
      isSemantics(value: 'Slide 1 of 4', isLiveRegion: false),
    );
    expect(find.semantics.byLabel('Library, 1 of 4'), findsOne);
    expect(find.semantics.byLabel('2 of 4'), findsOne);
    expect(find.semantics.byLabel('4 of 4'), findsOne);
  });

  testWidgets('should move with the arrows and stop at the ends', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel());
    expect(
      find.semantics.byLabel('Previous slide'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    expect(
      find.semantics.byLabel('Slides'),
      isSemantics(value: 'Slide 2 of 4', isLiveRegion: true),
    );
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    expect(startOf(tester, 'Gym'), moreOrLessEquals(0));
    expect(
      find.semantics.byLabel('Next slide'),
      isSemantics(hasEnabledState: true, isEnabled: false),
    );
    await tapIcon(tester, OhmyuiIcons.chevronLeft);
    expect(moves, <int>[1, 2, 3, 2]);
  });

  testWidgets('should go from the first slide to the last with loop', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel(loop: true));
    await tapIcon(tester, OhmyuiIcons.chevronLeft);
    expect(startOf(tester, 'Gym'), moreOrLessEquals(0));
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    expect(moves, <int>[3, 0]);
  });

  testWidgets('should stop at a slide after a swipe', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel());
    await tester.drag(find.text('Library'), const Offset(-250, 0));
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    expect(
      find.semantics.byLabel('Slides'),
      isSemantics(value: 'Slide 2 of 4', isLiveRegion: false),
    );
    // A slow and short one goes back, a fast one does not.
    await tester.drag(find.text('Lab'), const Offset(-80, 0));
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    await tester.fling(find.text('Lab'), const Offset(-80, 0), 1000);
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Canteen'), moreOrLessEquals(0));
    expect(moves, <int>[1, 2]);
  });

  testWidgets('should have a dot for each position of the slides in view', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel(perView: 2, peek: 40));
    final Finder dots = find.byType(AnimatedContainer);
    expect(dots, findsExactly(3));
    // Two slides of 130 pixels, their gaps, and 40 pixels of the next one.
    expect(startOf(tester, 'Lab'), moreOrLessEquals(150));
    expect(startOf(tester, 'Canteen'), moreOrLessEquals(300));
    await tester.tap(dots.at(2));
    await tester.pumpAndSettle();
    // The last slide ends with the row.
    expect(startOf(tester, 'Gym'), moreOrLessEquals(190));
    expect(moves, <int>[2]);

    await pumpInApp(tester, carousel(places: _places.sublist(0, 2)));
    expect(dots, findsExactly(2));
    await pumpInApp(
      tester,
      carousel(places: _places.sublist(0, 2), perView: 2),
    );
    expect(dots, findsNothing);
    expect(find.byIcon(OhmyuiIcons.chevronRight), findsNothing);
  });

  for (final TextDirection direction in TextDirection.values) {
    testWidgets('should move with the keyboard, ${direction.name}', (
      WidgetTester tester,
    ) async {
      await pumpInApp(
        tester,
        Directionality(
          textDirection: direction,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: <Widget>[
              const Focus(
                autofocus: true,
                child: SizedBox(width: containerWidth, height: 9),
              ),
              carousel(),
            ],
          ),
        ),
      );
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      final bool isLtr = direction == TextDirection.ltr;
      for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
        if (isLtr) .arrowRight else .arrowLeft,
        .end,
        if (isLtr) .arrowLeft else .arrowRight,
        .home,
      ]) {
        await tester.sendKeyEvent(key);
        await tester.pumpAndSettle();
      }
      expect(moves, <int>[1, 3, 2, 0]);
    });
  }

  testWidgets('should follow the position of the application', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel(index: 2));
    expect(startOf(tester, 'Canteen'), moreOrLessEquals(0));
    await pumpInApp(tester, carousel());
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Library'), moreOrLessEquals(0));
    expect(moves, isEmpty);
    // The application learns that a position does not exist.
    await pumpInApp(tester, carousel(index: 9));
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Gym'), moreOrLessEquals(0));
    expect(moves, <int>[3]);
  });

  testWidgets('should keep a position when there are fewer slides', (
    WidgetTester tester,
  ) async {
    await pumpInApp(tester, carousel(index: 3));
    await pumpInApp(tester, carousel(index: 3, places: _places.sublist(0, 2)));
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    expect(moves, <int>[1]);
  });

  testWidgets('should keep its place when its width changes', (
    WidgetTester tester,
  ) async {
    Widget inWidth(double width) => Center(
      heightFactor: 1,
      child: SizedBox(width: width, child: carousel()),
    );
    await pumpInApp(tester, inWidth(300));
    await tapIcon(tester, OhmyuiIcons.chevronRight);
    await pumpInApp(tester, inWidth(200));
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Lab'), moreOrLessEquals(0));
    expect(moves, <int>[1]);
  });

  testWidgets('should make the slides as high as the highest one', (
    WidgetTester tester,
  ) async {
    const Key low = ValueKey<String>('low');
    await pumpInApp(
      tester,
      OhmyuiCarousel(
        slides: <OhmyuiCarouselSlide>[
          const OhmyuiCarouselSlide(child: SizedBox(key: low, height: 40)),
          OhmyuiCarouselSlide(
            // It has no intrinsic height.
            child: LayoutBuilder(
              builder: (BuildContext context, BoxConstraints constraints) =>
                  const SizedBox(height: 120),
            ),
          ),
        ],
      ),
    );
    expect(tester.getSize(find.byKey(low)), const Size(containerWidth, 120));
  });

  testWidgets('should change by itself, and wait under the mouse', (
    WidgetTester tester,
  ) async {
    const Duration time = Duration(seconds: 3);
    await pumpInApp(tester, carousel(autoplay: time));
    expect(find.semantics.byLabel('Stop automatic slide show'), findsOne);
    await tester.pump(time);
    expect(moves, <int>[1]);
    expect(
      find.semantics.byLabel('Slides'),
      isSemantics(value: 'Slide 2 of 4', isLiveRegion: false),
    );

    final TestGesture mouse = await tester.createGesture(
      kind: PointerDeviceKind.mouse,
    );
    await mouse.addPointer(location: Offset.zero);
    addTearDown(mouse.removePointer);
    await mouse.moveTo(tester.getCenter(find.byType(OhmyuiCarousel)));
    await tester.pump(time * 2);
    expect(moves, <int>[1]);
    await mouse.moveTo(Offset.zero);
    await tester.pump(time);
    await tester.pump(time);
    // After the last slide it starts again.
    await tester.pump(time);
    expect(moves, <int>[1, 2, 3, 0]);

    await tester.tap(find.byIcon(OhmyuiIcons.pause));
    await tester.pump(time * 2);
    expect(moves, hasLength(4));
    await tester.tap(find.byIcon(OhmyuiIcons.play));
    await tester.pump(time);
    expect(moves, <int>[1, 2, 3, 0, 1]);
  });

  testWidgets('should stop when the focus enters it', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      Column(
        mainAxisSize: MainAxisSize.min,
        children: <Widget>[
          const Focus(
            autofocus: true,
            child: SizedBox(width: containerWidth, height: 9),
          ),
          carousel(autoplay: const Duration(seconds: 3)),
        ],
      ),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    expect(find.semantics.byLabel('Start automatic slide show'), findsOne);
    await tester.pump(const Duration(seconds: 6));
    expect(moves, isEmpty);
  });

  testWidgets('should not change by itself when it could disturb', (
    WidgetTester tester,
  ) async {
    const Duration time = Duration(seconds: 3);
    Future<void> expectStill(Widget child, {bool reducesMotion = false}) async {
      await pumpInApp(
        tester,
        KeyedSubtree(key: UniqueKey(), child: child),
        reducesMotion: reducesMotion,
      );
      await tester.pump(time * 2);
      expect(moves, isEmpty);
    }

    await expectStill(carousel(autoplay: time), reducesMotion: true);
    // With a screen reader.
    await expectStill(
      Builder(
        builder: (BuildContext context) => MediaQuery(
          data: MediaQuery.of(context).copyWith(accessibleNavigation: true),
          child: carousel(autoplay: time),
        ),
      ),
    );
    // Under another page.
    await expectStill(
      TickerMode(enabled: false, child: carousel(autoplay: time)),
    );
  });

  testWidgets('should show the slide whose content takes the focus', (
    WidgetTester tester,
  ) async {
    final List<FocusNode> nodes = <FocusNode>[
      for (int slide = 0; slide < 3; slide++) FocusNode(),
    ];
    for (final FocusNode node in nodes) {
      addTearDown(node.dispose);
    }
    await pumpInApp(
      tester,
      OhmyuiCarousel(
        onIndexChanged: moves.add,
        slides: <OhmyuiCarouselSlide>[
          for (final (int index, FocusNode node) in nodes.indexed)
            OhmyuiCarouselSlide(
              child: OhmyuiButton(
                label: 'Open $index',
                focusNode: node,
                onPressed: () {},
              ),
            ),
        ],
      ),
    );
    nodes.last.requestFocus();
    await tester.pumpAndSettle();
    expect(startOf(tester, 'Open 2'), inInclusiveRange(0, containerWidth));
    expect(moves, <int>[2]);
  });

  testWidgets('should use the texts of the language', (
    WidgetTester tester,
  ) async {
    await pumpInApp(
      tester,
      const OhmyuiCarousel(
        slides: <OhmyuiCarouselSlide>[
          OhmyuiCarouselSlide(child: Text('Uno')),
          OhmyuiCarouselSlide(child: Text('Due')),
        ],
      ),
      locale: const Locale('it'),
    );
    await tester.pump();
    expect(find.semantics.byLabel('Presentazione'), findsOne);
    expect(find.semantics.byLabel('Diapositiva successiva'), findsOne);
    expect(
      find.semantics.byLabel('Diapositive'),
      isSemantics(value: 'Diapositiva 1 di 2'),
    );
  });

  touchGuidelines.forEach((
    TargetPlatform platform,
    AccessibilityGuideline guideline,
  ) {
    testWidgets('should be easy to touch on ${platform.name}', (
      WidgetTester tester,
    ) async {
      final SemanticsHandle handle = tester.ensureSemantics();
      for (final OhmyuiCarouselArrowPlacement placement
          in OhmyuiCarouselArrowPlacement.values) {
        await pumpInApp(
          tester,
          carousel(
            autoplay: const Duration(seconds: 3),
            arrowPlacement: placement,
          ),
        );
        await expectLater(tester, meetsGuideline(guideline));
        await expectLater(tester, meetsGuideline(labeledTapTargetGuideline));
      }
      handle.dispose();
    }, variant: TargetPlatformVariant.only(platform));
  });
}
