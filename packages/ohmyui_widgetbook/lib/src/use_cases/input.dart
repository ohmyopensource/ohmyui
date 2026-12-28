// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file input.dart
// @description Use cases of OhmyuiInput.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the text field.
final WidgetbookComponent inputComponent = WidgetbookComponent(
  name: 'Input',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Types',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiInputType type in OhmyuiInputType.values)
          type.name: OhmyuiInput(label: 'Label', type: type, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiInputVariant variant in OhmyuiInputVariant.values)
          variant.name: OhmyuiInput(
            placeholder: 'Give me the focus',
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiInputSize size in OhmyuiInputSize.values)
          size.name: OhmyuiInput(
            label: 'Name',
            placeholder: 'Ada Lovelace',
            iconStart: const Icon(OhmyuiIcons.user),
            size: size,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Icons, prefix and suffix',
      child: const Showcase(width: 280, <String, Widget>{
        'iconStart': OhmyuiInput(
          placeholder: 'Search',
          type: .search,
          iconStart: Icon(OhmyuiIcons.search),
        ),
        'iconEnd': OhmyuiInput(
          placeholder: 'Card number',
          iconEnd: Icon(OhmyuiIcons.lock),
        ),
        'prefix': OhmyuiInput(
          placeholder: 'example.com',
          type: .url,
          prefix: 'https://',
        ),
        'suffix, with the clear button': OhmyuiInput(
          value: '72',
          type: .number,
          suffix: 'kg',
          clearable: true,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'hint': OhmyuiInput(
          label: 'Email',
          type: .email,
          hint: 'We never share it.',
        ),
        'error': OhmyuiInput(
          label: 'Email',
          type: .email,
          value: 'ada@',
          required: true,
          errorMessage: 'This address is not complete.',
        ),
        'success': OhmyuiInput(
          label: 'User name',
          value: 'ada',
          successMessage: 'This name is free.',
        ),
        'readOnly': OhmyuiInput(
          label: 'Student number',
          value: '172345',
          readOnly: true,
        ),
        'disabled': OhmyuiInput(
          label: 'Student number',
          value: '172345',
          disabled: true,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'In a form',
      child: const SizedBox(width: 280, child: _SignInForm()),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: context.knobs.double.slider(
      label: 'width of the container',
      initialValue: 320,
      min: 200,
      max: 600,
    ),
    child: OhmyuiInput(
      type: enumKnob(context, 'type', OhmyuiInputType.values),
      label: context.knobs.string(label: 'label', initialValue: 'Name'),
      placeholder: context.knobs.string(
        label: 'placeholder',
        initialValue: 'Ada Lovelace',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiInputVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiInputSize.values,
        initial: OhmyuiInputSize.md,
      ),
      iconStart: context.knobs.boolean(label: 'iconStart')
          ? const Icon(OhmyuiIcons.user)
          : null,
      prefix: context.knobs.string(label: 'prefix'),
      suffix: context.knobs.string(label: 'suffix'),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
      readOnly: context.knobs.boolean(label: 'readOnly'),
      required: context.knobs.boolean(label: 'required'),
    ),
  );
}

/// Form of Flutter with the validation of two fields.
class _SignInForm extends StatefulWidget {
  const _SignInForm();

  @override
  State<_SignInForm> createState() => _SignInFormState();
}

class _SignInFormState extends State<_SignInForm> {
  final GlobalKey<FormState> _form = GlobalKey<FormState>();

  @override
  Widget build(BuildContext context) {
    return Form(
      key: _form,
      child: AutofillGroup(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          spacing: OhmyuiTokens.spacing4,
          children: <Widget>[
            FormField<String>(
              initialValue: '',
              validator: (String? email) =>
                  email!.contains('@') ? null : 'Write your email address.',
              builder: (FormFieldState<String> field) => OhmyuiInput(
                label: 'Email',
                type: .email,
                required: true,
                autofillHints: const <String>[AutofillHints.email],
                textInputAction: TextInputAction.next,
                value: field.value,
                errorMessage: field.errorText ?? '',
                onChanged: field.didChange,
              ),
            ),
            FormField<String>(
              initialValue: '',
              validator: (String? password) =>
                  password == '' ? 'Write your password.' : null,
              builder: (FormFieldState<String> field) => OhmyuiInput(
                label: 'Password',
                type: .password,
                required: true,
                autofillHints: const <String>[AutofillHints.password],
                value: field.value,
                errorMessage: field.errorText ?? '',
                onChanged: field.didChange,
                onSubmitted: (_) => _form.currentState!.validate(),
              ),
            ),
            OhmyuiButton(
              label: 'Sign in',
              onPressed: () => _form.currentState!.validate(),
            ),
            OhmyuiButton(
              label: 'Reset',
              variant: .flat,
              onPressed: () => _form.currentState!.reset(),
            ),
          ],
        ),
      ),
    );
  }
}
