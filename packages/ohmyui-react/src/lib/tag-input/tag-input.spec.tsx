/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file tag-input.spec.tsx
 * @description Unit tests of TagInput: the tags added with Enter, a separator,
 * a paste or on blur, the repeated tags and the limit with its counter, the
 * removal with Backspace, the arrows between the tags and the remove buttons,
 * the suggestions, the clear button, the controlled tags, the form data and
 * the reset of the form, the messages, the classes, the ref and the texts in
 * Italian.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiTagInput, type OhmyuiTagInputProps } from './tag-input.js';

const suggestions = ['Angular', 'React', 'Spring Boot', 'Svelte', 'Vue'];

/** Renders a tag input in a form, with a button after it. */
function renderTags(
  props: OhmyuiTagInputProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTagInputProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiTagInput
          label="Skills"
          placeholder="Add a skill"
          debounce={0}
          {...next}
        />
      </form>
      <button className="outside" type="button">
        Outside
      </button>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const field = query<HTMLInputElement>('.ohmyui-tag-input__input');
  return {
    query,
    queryAll,
    field,
    form: query<HTMLFormElement>('form'),
    tags: () =>
      queryAll('.ohmyui-tag-input__tag-text').map((el) => el.textContent),
    removeButtons: () => queryAll('.ohmyui-tag-input__remove'),
    labels: () => queryAll('[role="option"]').map((el) => el.textContent),
    status: () => query('[role="status"]').textContent,
    type: (text: string) =>
      fireEvent.change(field, { target: { value: text } }),
    key: (key: string, target: HTMLElement = field) =>
      fireEvent.keyDown(target, { key }),
    update: (next: OhmyuiTagInputProps) => rerender(ui(next)),
  };
}

describe('TagInput', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should render a text field named by its label and a list of tags', () => {
    const { query, field, tags, removeButtons, update } = renderTags({
      value: ['Java', 'Kotlin'],
    });
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.hasAttribute('role')).toBe(false);
    expect(field.hasAttribute('aria-expanded')).toBe(false);
    expect(query('ul').children).toHaveLength(2);
    expect(tags()).toEqual(['Java', 'Kotlin']);
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Remove Java');
    expect(removeButtons()[0].tabIndex).toBe(-1);
    expect(field.placeholder).toBe('');
    update({ value: [] });
    expect(field.placeholder).toBe('Add a skill');
  });

  it('should add the typed text with Enter and with a separator', () => {
    const onValueChange = vi.fn();
    const onAdded = vi.fn();
    const props = { onValueChange, onAdded };
    const { field, tags, status, type, key, update } = renderTags(props);
    type('  Angular ');
    expect(key('Enter')).toBe(false);
    expect(tags()).toEqual(['Angular']);
    expect(field.value).toBe('');
    expect(onValueChange).toHaveBeenLastCalledWith(['Angular']);
    expect(onAdded).toHaveBeenLastCalledWith('Angular');
    expect(status()).toBe('Tag added: Angular');
    type('Spring');
    expect(key(',')).toBe(false);
    expect(tags()).toEqual(['Angular', 'Spring']);
    expect(key(',')).toBe(false);
    expect(key('Enter')).toBe(true);
    expect(tags()).toHaveLength(2);
    update({ ...props, separators: [';', ' '] });
    type('Java');
    key(' ');
    expect(tags()).toEqual(['Angular', 'Spring', 'Java']);
  });

  it('should refuse a repeated tag and a tag beyond the limit', () => {
    const { query, field, tags, status, type, key, update } = renderTags({
      defaultValue: ['Java'],
      maxTags: 2,
    });
    const count = query('.ohmyui-tag-input__count');
    expect(count.firstChild?.textContent).toBe('1/2');
    expect(count.lastChild?.textContent).toBe('1 of 2 tags');
    expect(field.getAttribute('aria-describedby')).toBe(count.id);
    type('JAVA');
    key('Enter');
    expect(tags()).toEqual(['Java']);
    expect(field.value).toBe('JAVA');
    expect(status()).toBe('Tag already added: JAVA');
    type('Go');
    key('Enter');
    type('Rust');
    key('Enter');
    expect(tags()).toEqual(['Java', 'Go']);
    expect(status()).toBe('You can add up to 2 tags');
    expect(count.className).toContain('ohmyui-tag-input__count--full');
    update({ allowDuplicates: true });
    type('java');
    key('Enter');
    expect(tags()).toEqual(['Java', 'Go', 'java']);
  });

  it('should remove the last tag with Backspace in the empty field', () => {
    const onRemoved = vi.fn();
    const { tags, status, type, key } = renderTags({
      defaultValue: ['Java', 'Go'],
      onRemoved,
    });
    type('x');
    expect(key('Backspace')).toBe(true);
    type('');
    expect(key('Backspace')).toBe(false);
    expect(tags()).toEqual(['Java']);
    expect(onRemoved).toHaveBeenCalledExactlyOnceWith('Go');
    expect(status()).toBe('Tag removed: Go');
  });

  it('should move between the tags with the arrows and remove one', () => {
    const { field, tags, removeButtons, key } = renderTags({
      defaultValue: ['Java', 'Go', 'Rust'],
    });
    key('ArrowLeft');
    expect(document.activeElement).toBe(removeButtons()[2]);
    key('ArrowLeft', removeButtons()[2]);
    expect(document.activeElement).toBe(removeButtons()[1]);
    key('Home', removeButtons()[1]);
    expect(document.activeElement).toBe(removeButtons()[0]);
    key('End', removeButtons()[0]);
    expect(document.activeElement).toBe(removeButtons()[2]);
    key('ArrowRight', removeButtons()[2]);
    expect(document.activeElement).toBe(field);
    key('Delete', removeButtons()[1]);
    expect(tags()).toEqual(['Java', 'Rust']);
    expect(document.activeElement).toBe(removeButtons()[1]);
    key('Backspace', removeButtons()[1]);
    expect(tags()).toEqual(['Java']);
    expect(document.activeElement).toBe(removeButtons()[0]);
    key('Escape', removeButtons()[0]);
    expect(document.activeElement).toBe(field);
    key('Delete', removeButtons()[0]);
    expect(tags()).toEqual([]);
    expect(document.activeElement).toBe(field);
  });

  it('should remove a tag with its button', () => {
    const { field, tags, removeButtons } = renderTags({
      defaultValue: ['Java', 'Go', 'Rust'],
    });
    fireEvent.click(removeButtons()[0], { detail: 1 });
    expect(tags()).toEqual(['Go', 'Rust']);
    expect(document.activeElement).toBe(field);
    // Enter and Space click without a pointer.
    fireEvent.click(removeButtons()[0], { detail: 0 });
    expect(tags()).toEqual(['Rust']);
    expect(document.activeElement).toBe(removeButtons()[0]);
  });

  it('should split a pasted list into tags', () => {
    const onValueChange = vi.fn();
    const { field, tags, status, type } = renderTags({
      defaultValue: ['Go'],
      onValueChange,
    });
    const paste = (text: string) =>
      fireEvent.paste(field, { clipboardData: { getData: () => text } });
    expect(paste('Rust')).toBe(true);
    type('Ja');
    expect(paste('va, Kotlin\nGo\n, Scala')).toBe(false);
    expect(tags()).toEqual(['Go', 'Java', 'Kotlin', 'Scala']);
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(status()).toBe(
      'Tag added: Java, Kotlin, Scala. Tag already added: Go',
    );
    expect(field.value).toBe('');
  });

  it('should add the typed text when the user leaves the field', () => {
    const { query, field, tags, type, update } = renderTags();
    act(() => field.focus());
    type('Java');
    fireEvent.blur(field);
    expect(tags()).toEqual([]);
    act(() => query('.outside').focus());
    expect(tags()).toEqual(['Java']);
    type('Rust');
    fireEvent.click(document.body);
    expect(tags()).toEqual(['Java', 'Rust']);
    update({ addOnBlur: false });
    type('Go');
    fireEvent.click(document.body);
    expect(tags()).toEqual(['Java', 'Rust']);
    expect(field.value).toBe('Go');
  });

  it('should suggest the matching tags that are not added yet', () => {
    const { queryAll, field, tags, labels, status, type, key } = renderTags({
      suggestions,
      defaultValue: ['React'],
    });
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    type('v');
    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(labels()).toEqual(['Svelte', 'Vue']);
    expect(status()).toBe('Options found: 2');
    key('ArrowDown');
    const id = field.getAttribute('aria-activedescendant') as string;
    expect(document.getElementById(id)?.textContent).toBe('Vue');
    key('Enter');
    expect(tags()).toEqual(['React', 'Vue']);
    expect(field.getAttribute('aria-expanded')).toBe('false');
    type('angular');
    key(',');
    expect(tags()).toEqual(['React', 'Vue', 'Angular']);
    key('ArrowDown');
    expect(labels()).toEqual(['Spring Boot', 'Svelte']);
    fireEvent.click(queryAll('[role="option"]')[1]);
    expect(tags()).toEqual(['React', 'Vue', 'Angular', 'Svelte']);
    type('xyz');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(key('Escape')).toBe(false);
    expect(field.value).toBe('');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(key('Escape')).toBe(true);
  });

  it('should accept only the suggestions without allowCustom', () => {
    const { query, field, tags, type, key } = renderTags({
      suggestions,
      allowCustom: false,
    });
    type('Java');
    expect(query('.ohmyui-listbox__note').textContent).toBe('No options found');
    key('Enter');
    expect(tags()).toEqual([]);
    expect(field.value).toBe('Java');
    type('vue');
    key(',');
    expect(tags()).toEqual(['Vue']);
  });

  it('should pass the typed text for suggestions from a server', () => {
    vi.useFakeTimers();
    const onSearchChange = vi.fn();
    const props = { suggestions: [], debounce: 200, onSearchChange };
    const { query, labels, type, update } = renderTags(props);
    type('sp');
    vi.advanceTimersByTime(200);
    expect(onSearchChange).toHaveBeenCalledExactlyOnceWith('sp');
    update({ ...props, loading: true });
    expect(query('.ohmyui-listbox__note').textContent).toBe('Loading options…');
    expect(query('.ohmyui-tag-input__spinner')).not.toBeNull();
    update({ ...props, suggestions: ['Spring', 'Spark'] });
    expect(labels()).toEqual(['Spring', 'Spark']);
  });

  it('should remove all the tags with the clear button', () => {
    const onRemoved = vi.fn();
    const { query, field, tags } = renderTags({
      clearable: true,
      defaultValue: ['Java', 'Go'],
      onRemoved,
    });
    fireEvent.click(query('.ohmyui-tag-input__clear'));
    expect(tags()).toEqual([]);
    expect(onRemoved).toHaveBeenCalledTimes(2);
    expect(query('.ohmyui-tag-input__clear')).toBeNull();
    expect(document.activeElement).toBe(field);
  });

  it('should focus the field on a click in the field or on the label', () => {
    const { query, field } = renderTags({ defaultValue: ['Java'] });
    fireEvent.click(query('.ohmyui-tag-input__tag-text'));
    expect(document.activeElement).toBe(field);
    expect(query('.ohmyui-tag-input').className).toContain('--focused');
    act(() => field.blur());
    expect(query('.ohmyui-tag-input').className).not.toContain('--focused');
    fireEvent.click(query('label'));
    expect(document.activeElement).toBe(field);
  });

  it('should show the tags of the application', () => {
    const onValueChange = vi.fn();
    const { tags, type, key, update } = renderTags({
      value: ['Java'],
      onValueChange,
    });
    type('Go');
    key('Enter');
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['Java', 'Go']);
    expect(tags()).toEqual(['Java']);
    update({ value: ['Java', 'Go'] });
    expect(tags()).toEqual(['Java', 'Go']);
  });

  it('should send one entry for each tag and follow the reset of its form', () => {
    const { form, field, type, key, update } = renderTags({
      name: 'skill',
      defaultValue: ['Java'],
    });
    type('Go');
    key('Enter');
    expect(new FormData(form).getAll('skill')).toEqual(['Java', 'Go']);
    type('Ru');
    act(() => form.reset());
    expect(field.value).toBe('');
    expect(new FormData(form).getAll('skill')).toEqual(['Java']);
    update({ name: 'skill', disabled: true });
    expect(new FormData(form).has('skill')).toBe(false);
  });

  it('should stop its form while a required tag is missing', () => {
    const { query, form, field, type, key } = renderTags({ required: true });
    expect(field.getAttribute('aria-required')).toBe('true');
    type('Java');
    expect(form.checkValidity()).toBe(false);
    act(() => query('select').focus());
    expect(document.activeElement).toBe(field);
    key('Enter');
    expect(form.checkValidity()).toBe(true);
  });

  it('should link the messages and set the states', () => {
    const { query, field, removeButtons, update } = renderTags({
      hint: 'Up to five',
      maxTags: 5,
      value: ['Java'],
    });
    expect(field.getAttribute('aria-describedby')).toBe(
      `${query('.ohmyui-tag-input__hint').id} ${query('.ohmyui-tag-input__count').id}`,
    );
    update({ errorMessage: 'Add a skill' });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(query('.ohmyui-tag-input__hint').getAttribute('role')).toBe('alert');
    update({ successMessage: 'Saved' });
    expect(query('.ohmyui-tag-input__hint--success').textContent).toBe('Saved');
    update({ disabled: true, size: 'sm', appearance: 'filled' });
    expect(field.disabled).toBe(true);
    expect(removeButtons()).toHaveLength(0);
    expect(query('.ohmyui-tag-input').className).toBe(
      'ohmyui-tag-input ohmyui-tag-input--sm ohmyui-tag-input--primary ohmyui-tag-input--filled ohmyui-tag-input--empty ohmyui-tag-input--disabled',
    );
  });

  it('should give its native input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { field } = renderTags({ ref });
    expect(ref.current).toBe(field);
  });

  it('should use the texts of the current language', () => {
    const { query, removeButtons, status, type, key } = renderTags(
      { defaultValue: ['Java'], maxTags: 3, clearable: true },
      'it',
    );
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Rimuovi Java');
    expect(query('.ohmyui-tag-input__clear').getAttribute('aria-label')).toBe(
      'Rimuovi tutti i tag',
    );
    expect(query('.ohmyui-tag-input__count').lastChild?.textContent).toBe(
      '1 tag su 3',
    );
    type('Go');
    key('Enter');
    expect(status()).toBe('Tag aggiunto: Go');
  });
});
