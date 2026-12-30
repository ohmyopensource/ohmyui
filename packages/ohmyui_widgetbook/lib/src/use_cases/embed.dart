// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file embed.dart
// @description Use cases of OhmyuiEmbed. The catalog has no web view: a page
// drawn here takes its place, and answers after a moment as a real one.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the embedded page.
final WidgetbookComponent embedComponent = WidgetbookComponent(
  name: 'Embed',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Shadows',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiEmbedShadow shadow in OhmyuiEmbedShadow.values)
          shadow.name: OhmyuiEmbed(
            src: _address,
            shadow: shadow,
            builder: _buildPage,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: Showcase(width: 300, <String, Widget>{
        'loading': OhmyuiEmbed(
          src: _address,
          builder: (BuildContext context, OhmyuiEmbedPage page) =>
              const SizedBox.shrink(),
        ),
        'the page fails': OhmyuiEmbed(
          src: _address,
          builder: (BuildContext context, OhmyuiEmbedPage page) =>
              _Page(page, fails: true),
        ),
        'the address is not one of a page': OhmyuiEmbed(
          src: 'javascript:alert(1)',
          builder: _buildPage,
        ),
        'other message': OhmyuiEmbed(
          src: '',
          errorMessage: 'The map is not ready yet.',
          builder: _buildPage,
        ),
      }),
    ),
  ],
);

const String _address = 'https://example.com/map';

Widget _buildPage(BuildContext context, OhmyuiEmbedPage page) => _Page(page);

Widget _buildPlayground(BuildContext context) {
  final bool hasHeight = context.knobs.boolean(label: 'height');
  final double height = context.knobs.double.slider(
    label: 'height, in pixels',
    initialValue: 240,
    min: 120,
    max: 480,
  );
  return SizedBox(
    width: 480,
    child: OhmyuiEmbed(
      src: context.knobs.string(label: 'src', initialValue: _address),
      semanticLabel: context.knobs.string(
        label: 'semanticLabel',
        initialValue: 'Map of the campus',
      ),
      height: hasHeight ? height : null,
      shape: enumKnob(
        context,
        'shape',
        OhmyuiEmbedShape.values,
        initial: OhmyuiEmbedShape.rounded,
      ),
      shadow: enumKnob(context, 'shadow', OhmyuiEmbedShadow.values),
      bordered: context.knobs.boolean(label: 'bordered', initialValue: true),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      builder: _buildPage,
    ),
  );
}

/// Page that answers after a moment.
class _Page extends StatefulWidget {
  const _Page(this.page, {this.fails = false});

  final OhmyuiEmbedPage page;
  final bool fails;

  @override
  State<_Page> createState() => _PageState();
}

class _PageState extends State<_Page> {
  late final Timer _answer;

  @override
  void initState() {
    super.initState();
    _answer = Timer(
      const Duration(milliseconds: 1500),
      widget.fails ? widget.page.onFailed : widget.page.onLoaded,
    );
  }

  @override
  void dispose() {
    _answer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    return ColoredBox(
      color: colors.surfaceDefault,
      child: Center(
        child: OhmyuiText('${widget.page.url}', align: TextAlign.center),
      ),
    );
  }
}
