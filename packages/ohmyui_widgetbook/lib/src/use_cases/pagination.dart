// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file pagination.dart
// @description Use cases of OhmyuiPagination. On the screen of a phone, which the
// Viewport addon shows, there are only the arrows and the current page.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the pagination.
final WidgetbookComponent paginationComponent = WidgetbookComponent(
  name: 'Pagination',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Emphases',
      child: Showcase(<String, Widget>{
        for (final OhmyuiPaginationEmphasis emphasis
            in OhmyuiPaginationEmphasis.values)
          emphasis.name: _Example(emphasis: emphasis),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiPaginationVariant variant
            in OhmyuiPaginationVariant.values)
          variant.name: _Example(variant: variant, showsOnlyPages: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiPaginationSize size in OhmyuiPaginationSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Go to a page',
      child: const _Example(showJumpToPage: true),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(<String, Widget>{
        'disabled': _Example(disabled: true),
        'without items': _Example(totalItems: 0),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    totalItems: context.knobs.int.input(label: 'totalItems', initialValue: 237),
    maxVisiblePages: context.knobs.int.slider(
      label: 'maxVisiblePages',
      initialValue: 5,
      min: 5,
      max: 11,
    ),
    variant: enumKnob(context, 'variant', OhmyuiPaginationVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiPaginationSize.values,
      initial: OhmyuiPaginationSize.md,
    ),
    emphasis: enumKnob(context, 'emphasis', OhmyuiPaginationEmphasis.values),
    showJumpToPage: context.knobs.boolean(label: 'showJumpToPage'),
    showFirstLastOnMobile: context.knobs.boolean(
      label: 'showFirstLastOnMobile',
    ),
    disabled: context.knobs.boolean(label: 'disabled'),
  );
}

/// Pagination that keeps its page and the number of items per page.
class _Example extends StatefulWidget {
  const _Example({
    this.totalItems = 237,
    this.maxVisiblePages = 5,
    this.variant = OhmyuiPaginationVariant.primary,
    this.size = OhmyuiPaginationSize.md,
    this.emphasis = OhmyuiPaginationEmphasis.filled,
    this.showsOnlyPages = false,
    this.showJumpToPage = false,
    this.showFirstLastOnMobile = false,
    this.disabled = false,
  });

  final int totalItems;
  final int maxVisiblePages;
  final OhmyuiPaginationVariant variant;
  final OhmyuiPaginationSize size;
  final OhmyuiPaginationEmphasis emphasis;
  final bool showsOnlyPages;
  final bool showJumpToPage;
  final bool showFirstLastOnMobile;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  int _page = 5;
  int _pageSize = 10;

  @override
  Widget build(BuildContext context) {
    return OhmyuiPagination(
      totalItems: widget.totalItems,
      currentPage: _page,
      pageSize: _pageSize,
      maxVisiblePages: widget.maxVisiblePages,
      variant: widget.variant,
      size: widget.size,
      emphasis: widget.emphasis,
      showPageSizeSelector: !widget.showsOnlyPages,
      showInfo: !widget.showsOnlyPages,
      showJumpToPage: widget.showJumpToPage,
      showFirstLastOnMobile: widget.showFirstLastOnMobile,
      disabled: widget.disabled,
      onPageChanged: (int page) => setState(() => _page = page),
      onPageSizeChanged: (int pageSize) => setState(() => _pageSize = pageSize),
    );
  }
}
