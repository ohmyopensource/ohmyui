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
 * @file file-upload.spec.tsx
 * @description Unit tests of FileUpload: the drop area and the picker, the
 * chosen and the dropped files, the checks of type, size and number, the list
 * with the state of the uploads, the remove button and the focus, the
 * controlled files, the form data, the reset and the required state of the
 * form, the messages, the classes, the ref and the texts in Italian.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiFileUpload,
  type OhmyuiFileUploadItem,
  type OhmyuiFileUploadProps,
} from './file-upload.js';

/** A file of a name, a type and a size in bytes. */
function file(name: string, type = 'text/plain', size = 1500): File {
  return new File([new Uint8Array(size)], name, { type });
}

/** Renders a file upload in a form and returns its parts. */
function renderUpload(
  props: OhmyuiFileUploadProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiFileUploadProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <form>
        <OhmyuiFileUpload label="Attachment" {...next} />
      </form>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
    Array.from(container.querySelectorAll<T>(selector));
  const picker = query<HTMLInputElement>('.ohmyui-file-upload__input');
  const zone = query('.ohmyui-file-upload__zone');
  const form = query<HTMLFormElement>('form');
  return {
    query,
    queryAll,
    picker,
    zone,
    form,
    choose: query<HTMLButtonElement>('.ohmyui-file-upload__choose button'),
    pick: (...files: File[]) => fireEvent.change(picker, { target: { files } }),
    /** Tells whether the browser still handles a drag over the area. */
    drag: (
      name: 'dragEnter' | 'dragOver' | 'dragLeave' | 'drop',
      files: File[] = [],
      types = ['Files'],
    ) =>
      fireEvent[name](zone, {
        dataTransfer: { files, types, dropEffect: 'none' },
      }),
    names: () =>
      queryAll('.ohmyui-file-upload__name').map((name) => name.textContent),
    items: () => queryAll('.ohmyui-file-upload__item'),
    removeButtons: () =>
      queryAll<HTMLButtonElement>('.ohmyui-file-upload__remove'),
    status: () => query('[role="status"]').textContent,
    isDragging: () =>
      query('.ohmyui-file-upload').classList.contains(
        'ohmyui-file-upload--dragging',
      ),
    /** Data of the form: jsdom does not fire `formdata` by itself. */
    formData: () => {
      const formData = new FormData(form);
      fireEvent(form, Object.assign(new Event('formdata'), { formData }));
      return formData;
    },
    update: (next: OhmyuiFileUploadProps) => rerender(ui(next)),
  };
}

describe('FileUpload', () => {
  afterEach(() => {
    cleanup();
  });

  it('should render a group with the drop area and the picker', () => {
    const { query, picker, choose, update } = renderUpload();
    const group = query('[role="group"]');
    const label = query('.ohmyui-file-upload__label');
    expect(group.getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent).toBe('Attachment');
    expect(query('.ohmyui-file-upload__drop-text').textContent).toBe(
      'Drag and drop a file here',
    );
    expect(choose.textContent).toContain('Choose a file');
    expect(picker.hidden).toBe(true);
    expect(picker.multiple).toBe(false);
    expect(query('.ohmyui-file-upload__list').hidden).toBe(true);
    update({ multiple: true, accept: '.pdf' });
    expect(picker.multiple).toBe(true);
    expect(picker.accept).toBe('.pdf');
    expect(choose.textContent).toContain('Choose files');
  });

  it('should open the picker from the button and the drop area', () => {
    const { query, picker, choose, update } = renderUpload();
    const click = vi.spyOn(picker, 'click').mockReturnValue(undefined);
    fireEvent.click(choose);
    expect(click).toHaveBeenCalledTimes(1);
    fireEvent.click(query('.ohmyui-file-upload__drop-text'));
    expect(click).toHaveBeenCalledTimes(2);
    // The click of the picker itself does not open it again.
    fireEvent.click(picker);
    expect(click).toHaveBeenCalledTimes(2);
    update({ disabled: true });
    fireEvent.click(query('.ohmyui-file-upload__drop-text'));
    expect(click).toHaveBeenCalledTimes(2);
  });

  it('should add a chosen file and replace it with the next one', () => {
    const onValueChange = vi.fn();
    const onAdded = vi.fn();
    const onRemoved = vi.fn();
    const { query, picker, pick, names, status } = renderUpload({
      onValueChange,
      onAdded,
      onRemoved,
    });
    const report = file('report.pdf', 'application/pdf');
    pick(report);
    expect(onAdded).toHaveBeenCalledExactlyOnceWith([report]);
    expect(onValueChange).toHaveBeenLastCalledWith([
      { file: report, status: 'ready' },
    ]);
    expect(names()).toEqual(['report.pdf']);
    expect(query('.ohmyui-file-upload__meta').textContent).toBe('1.5 kB');
    expect(status()).toBe('File added: report.pdf');
    expect(picker.value).toBe('');
    expect(onRemoved).not.toHaveBeenCalled();
    pick(file('notes.txt'));
    expect(names()).toEqual(['notes.txt']);
    expect(onRemoved).toHaveBeenCalledExactlyOnceWith({
      file: report,
      status: 'ready',
    });
  });

  it('should reject files by type, size and number', () => {
    const onRejected = vi.fn();
    const { query, queryAll, pick, drag, names, status } = renderUpload({
      multiple: true,
      accept: '.png,.jpg',
      maxSize: 2000,
      maxFiles: 2,
      onRejected,
    });
    const big = file('big.png', 'image/png', 5000);
    const gif = file('anim.gif', 'image/gif');
    const extra = file('three.png', 'image/png');
    const one = file('one.png', 'image/png');
    const two = file('two.jpg', 'image/jpeg');
    expect(drag('drop', [one, gif, big, two, extra])).toBe(false);
    expect(names()).toEqual(['one.png', 'two.jpg']);
    expect(status()).toBe('2 files added');
    expect(onRejected).toHaveBeenCalledExactlyOnceWith([
      { file: gif, reason: 'type' },
      { file: big, reason: 'size' },
      { file: extra, reason: 'count' },
    ]);
    const messages = () =>
      queryAll('.ohmyui-file-upload__rejection').map((el) => el.textContent);
    expect(messages()).toEqual([
      'anim.gif: this type of file is not accepted.',
      'big.png: the file is larger than 2 kB.',
      'three.png: you can add up to 2 files.',
    ]);
    expect(query('[role="alert"]').textContent).toContain('anim.gif');
    pick(file('four.png', 'image/png'));
    expect(names()).toHaveLength(2);
    expect(messages()).toEqual(['four.png: you can add up to 2 files.']);
  });

  it('should mark the drop area while files are dragged over it', () => {
    const { query, zone, drag, isDragging, names } = renderUpload();
    expect(drag('dragEnter')).toBe(false);
    expect(isDragging()).toBe(true);
    expect(zone.textContent).toContain('Release to add the files');
    // The drag goes to an element inside the area before it leaves the area.
    fireEvent.dragEnter(query('.ohmyui-file-upload__drop-text'), {
      dataTransfer: { files: [], types: ['Files'] },
    });
    drag('dragLeave');
    expect(isDragging()).toBe(true);
    expect(drag('dragOver')).toBe(false);
    drag('dragLeave');
    expect(isDragging()).toBe(false);
    expect(drag('dragOver', [], ['text/plain'])).toBe(true);
    drag('drop', [file('a.txt')], ['text/plain']);
    expect(names()).toEqual([]);
  });

  it('should remove a file and move the focus', () => {
    const onRemoved = vi.fn();
    const items = ['a.txt', 'b.txt', 'c.txt'].map((name) => ({
      file: file(name),
    }));
    const { choose, names, removeButtons, status } = renderUpload({
      multiple: true,
      defaultValue: items,
      onRemoved,
    });
    expect(removeButtons()[1].getAttribute('aria-label')).toBe('Remove b.txt');
    fireEvent.click(removeButtons()[1]);
    expect(onRemoved).toHaveBeenCalledExactlyOnceWith(items[1]);
    expect(names()).toEqual(['a.txt', 'c.txt']);
    expect(document.activeElement).toBe(removeButtons()[1]);
    expect(status()).toBe('File removed: b.txt');
    fireEvent.click(removeButtons()[1]);
    expect(document.activeElement).toBe(removeButtons()[0]);
    fireEvent.click(removeButtons()[0]);
    expect(names()).toEqual([]);
    expect(document.activeElement).toBe(choose);
  });

  it('should show the state of each upload', () => {
    const photo = file('a.png', 'image/png');
    const value: OhmyuiFileUploadItem[] = [
      { file: photo, status: 'uploading', progress: 40 },
      { file: file('b.png', 'image/png'), status: 'done' },
      { file: file('c.png', 'image/png'), status: 'error', error: 'Busy.' },
      { file: file('d.zip', 'application/zip'), status: 'uploading' },
      { file: file('e.zip', 'application/zip') },
    ];
    const { items, update } = renderUpload({ multiple: true, value });
    const [first, done, failed, waiting, ready] = items();
    const bar = first.querySelector('[role="progressbar"]');
    expect(bar?.getAttribute('aria-valuenow')).toBe('40');
    expect(bar?.getAttribute('aria-label')).toBe('Upload of a.png');
    expect(first.textContent).toContain('40%');
    expect(first.querySelector('.lucide-file-image')).not.toBeNull();
    expect(done.className).toContain('ohmyui-file-upload__item--done');
    expect(done.textContent).toContain('Uploaded');
    expect(done.querySelector('.lucide-circle-check')).not.toBeNull();
    expect(failed.className).toContain('ohmyui-file-upload__item--error');
    expect(failed.textContent).toContain('Busy.');
    expect(
      waiting
        .querySelector('[role="progressbar"]')
        ?.hasAttribute('aria-valuenow'),
    ).toBe(false);
    expect(ready.querySelector('[role="progressbar"]')).toBeNull();
    expect(ready.querySelector('.lucide-file-archive')).not.toBeNull();
    update({ value: [{ file: photo, status: 'uploading', progress: 80 }] });
    expect(items()).toHaveLength(1);
    expect(items()[0]).toBe(first);
    expect(first.textContent).toContain('80%');
  });

  it('should show the files of the application', () => {
    const onValueChange = vi.fn();
    const { pick, names, update } = renderUpload({ value: [], onValueChange });
    const notes = file('notes.txt');
    pick(notes);
    const added = [{ file: notes, status: 'ready' as const }];
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(added);
    expect(names()).toEqual([]);
    update({ value: added, onValueChange });
    expect(names()).toEqual(['notes.txt']);
  });

  it('should keep the files when it is disabled', () => {
    const { query, picker, drag, isDragging, names, removeButtons } =
      renderUpload({
        multiple: true,
        disabled: true,
        defaultValue: [{ file: file('a.txt') }],
      });
    drag('dragEnter');
    expect(isDragging()).toBe(false);
    drag('drop', [file('b.txt')]);
    expect(names()).toEqual(['a.txt']);
    expect(removeButtons()[0].disabled).toBe(true);
    expect(picker.disabled).toBe(true);
    expect(query('[role="group"]').getAttribute('aria-disabled')).toBe('true');
  });

  it('should send its files with the form and follow its reset', () => {
    const { form, pick, names, formData, queryAll, update } = renderUpload({
      name: 'documents',
      multiple: true,
      accept: '.txt',
    });
    pick(file('a.txt'), file('b.txt'), file('c.png', 'image/png'));
    const files = formData().getAll('documents') as File[];
    expect(files.map((sent) => sent.name)).toEqual(['a.txt', 'b.txt']);
    expect(queryAll('.ohmyui-file-upload__rejection')).toHaveLength(1);
    act(() => form.reset());
    expect(names()).toEqual([]);
    expect(queryAll('.ohmyui-file-upload__rejection')).toHaveLength(0);
    expect(formData().has('documents')).toBe(false);
    const value = [{ file: file('d.txt') }];
    update({ name: 'documents', value });
    expect(formData().getAll('documents')).toHaveLength(1);
    update({ name: 'documents', value, disabled: true });
    expect(formData().has('documents')).toBe(false);
  });

  it('should stop its form while a required file is missing', () => {
    const { query, form, choose, pick } = renderUpload({ required: true });
    expect(form.checkValidity()).toBe(false);
    act(() => query('select').focus());
    expect(document.activeElement).toBe(choose);
    pick(file('a.txt'));
    expect(form.checkValidity()).toBe(true);
  });

  it('should show the messages and set the classes', () => {
    const { query, update } = renderUpload({ hint: 'Up to 2 MB.' });
    const group = query('[role="group"]');
    expect(group.getAttribute('aria-describedby')).toBe(
      query('.ohmyui-file-upload__hint').id,
    );
    update({ errorMessage: 'Add a file.' });
    expect(query('.ohmyui-file-upload__hint').getAttribute('role')).toBe(
      'alert',
    );
    expect(group.className).toBe(
      'ohmyui-file-upload ohmyui-file-upload--md ohmyui-file-upload--primary ohmyui-file-upload--invalid',
    );
    update({ successMessage: 'Uploaded.', size: 'sm', variant: 'info' });
    expect(group.className).toBe(
      'ohmyui-file-upload ohmyui-file-upload--sm ohmyui-file-upload--info ohmyui-file-upload--valid',
    );
    update({ label: '', ariaLabel: 'Profile picture' });
    expect(group.getAttribute('aria-label')).toBe('Profile picture');
  });

  it('should give its file input through the ref', () => {
    const ref = createRef<HTMLInputElement>();
    const { picker } = renderUpload({ ref });
    expect(ref.current).toBe(picker);
  });

  it('should use the texts of the current language', () => {
    const { query, removeButtons } = renderUpload(
      { multiple: true, defaultValue: [{ file: file('a.txt') }] },
      'it',
    );
    expect(query('.ohmyui-file-upload__drop-text').textContent).toBe(
      'Trascina qui i file',
    );
    expect(query('.ohmyui-file-upload__meta').textContent).toBe('1,5 kB');
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Rimuovi a.txt');
  });
});
