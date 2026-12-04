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
 * @file file-upload.spec.ts
 * @description Unit tests of FileUploadComponent and of its helpers: the
 * drop area and the picker, the chosen and the dropped files, the checks of
 * type, size and number, the list with the state of the uploads, the remove
 * button and the focus, the disabled state, Angular forms and the texts in
 * Italian.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { FileUploadComponent } from './file-upload';
import type { FileUploadItem } from './file-upload';
import { acceptsFile, formatFileSize } from './files';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [FileUploadComponent, ReactiveFormsModule],
  template: `<ohmyui-file-upload
    label="Attachments"
    [multiple]="true"
    [formControl]="control"
  />`,
})
class FormHostComponent {
  readonly control = new FormControl<FileUploadItem[]>(
    [],
    [Validators.required],
  );
}

/** A file of a name, a type and a size in bytes. */
function file(name: string, type: string, size = 1500): File {
  return new File([new Uint8Array(size)], name, { type });
}

describe('file helpers', () => {
  it('should check a file against an accept list', () => {
    const photo = file('Photo.PNG', 'image/png');
    expect(acceptsFile(photo, '')).toBe(true);
    expect(acceptsFile(photo, '.png, .jpg')).toBe(true);
    expect(acceptsFile(photo, 'image/*')).toBe(true);
    expect(acceptsFile(photo, 'image/jpeg,.pdf')).toBe(false);
    expect(
      acceptsFile(file('a.pdf', 'application/pdf'), 'application/pdf'),
    ).toBe(true);
  });

  it('should format the size of a file in each language', () => {
    expect(formatFileSize(800, 'en')).toBe('800 B');
    expect(formatFileSize(2_500_000_000_000, 'en')).toBe('2,500 GB');
    expect(formatFileSize(1500, 'en')).toBe('1.5 kB');
    expect(formatFileSize(2_400_000, 'it')).toBe('2,4 MB');
  });
});

describe('FileUploadComponent', () => {
  let fixture: ComponentFixture<FileUploadComponent>;
  let component: FileUploadComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function picker(): HTMLInputElement {
    return query('.ohmyui-file-upload__input');
  }

  function pick(...files: File[]): void {
    Object.defineProperty(picker(), 'files', {
      value: files,
      configurable: true,
    });
    picker().dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  function drag(type: string, files: File[] = [], types = ['Files']): Event {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', {
      value: { types, files, dropEffect: 'none' },
    });
    query('.ohmyui-file-upload__zone').dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function names(): string[] {
    return queryAll('.ohmyui-file-upload__name').map(
      (name) => name.textContent?.trim() ?? '',
    );
  }

  function status(): string {
    return query('[role="status"]').textContent?.trim() ?? '';
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileUploadComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FileUploadComponent);
    component = fixture.componentInstance;
    set({ label: 'Attachment' });
  });

  it('should render a group with the drop area and the picker', () => {
    const group = query('[role="group"]');
    expect(group.getAttribute('aria-labelledby')).toBe(component.labelId);
    expect(
      document.getElementById(component.labelId)?.textContent?.trim(),
    ).toBe('Attachment');
    expect(query('.ohmyui-file-upload__drop-text').textContent?.trim()).toBe(
      'Drag and drop a file here',
    );
    expect(query('.ohmyui-file-upload__choose button').textContent).toContain(
      'Choose a file',
    );
    expect(picker().hidden).toBe(true);
    expect(picker().multiple).toBe(false);
    set({ multiple: true, accept: '.pdf' });
    expect(picker().multiple).toBe(true);
    expect(picker().accept).toBe('.pdf');
    expect(query('.ohmyui-file-upload__choose button').textContent).toContain(
      'Choose files',
    );
    expect(query('.ohmyui-file-upload__list').hidden).toBe(true);
  });

  it('should open the picker from the button and the drop area', () => {
    const click = vi
      .spyOn(picker(), 'click')
      .mockImplementation(() => undefined);
    query<HTMLButtonElement>('.ohmyui-file-upload__choose button').click();
    expect(click).toHaveBeenCalledTimes(1);
    query('.ohmyui-file-upload__drop-text').click();
    expect(click).toHaveBeenCalledTimes(2);
    set({ disabled: true });
    query('.ohmyui-file-upload__drop-text').click();
    expect(click).toHaveBeenCalledTimes(2);
  });

  it('should add a chosen file and replace it with the next one', () => {
    const changed = vi.fn();
    const added = vi.fn();
    const removed = vi.fn();
    component.valueChange.subscribe(changed);
    component.added.subscribe(added);
    component.removed.subscribe(removed);
    const report = file('report.pdf', 'application/pdf');
    pick(report);
    expect(added).toHaveBeenCalledWith([report]);
    expect(changed).toHaveBeenLastCalledWith([
      { file: report, status: 'ready' },
    ]);
    expect(names()).toEqual(['report.pdf']);
    expect(query('.ohmyui-file-upload__meta').textContent).toContain('1.5 kB');
    expect(status()).toBe('File added: report.pdf');
    expect(picker().value).toBe('');
    pick(file('notes.txt', 'text/plain'));
    expect(names()).toEqual(['notes.txt']);
    expect(removed).toHaveBeenCalledWith({ file: report, status: 'ready' });
  });

  it('should reject files by type, size and number', () => {
    const rejected = vi.fn();
    component.rejected.subscribe(rejected);
    set({ multiple: true, accept: '.png,.jpg', maxSize: 2000, maxFiles: 2 });
    const big = file('big.png', 'image/png', 5000);
    const gif = file('anim.gif', 'image/gif');
    const extra = file('three.png', 'image/png');
    drag('drop', [
      file('one.png', 'image/png'),
      gif,
      big,
      file('two.jpg', 'image/jpeg'),
      extra,
    ]);
    expect(names()).toEqual(['one.png', 'two.jpg']);
    expect(status()).toBe('2 files added');
    expect(rejected).toHaveBeenCalledWith([
      { file: gif, reason: 'type' },
      { file: big, reason: 'size' },
      { file: extra, reason: 'count' },
    ]);
    const messages = queryAll('.ohmyui-file-upload__rejection').map((item) =>
      item.textContent?.trim(),
    );
    expect(messages).toEqual([
      'anim.gif: this type of file is not accepted.',
      'big.png: the file is larger than 2 kB.',
      'three.png: you can add up to 2 files.',
    ]);
    expect(query('[role="alert"]').textContent).toContain('anim.gif');
    pick(file('four.png', 'image/png'));
    expect(names()).toHaveLength(2);
  });

  it('should mark the drop area while files are dragged over it', () => {
    const zone = query('.ohmyui-file-upload__zone');
    expect(drag('dragenter').defaultPrevented).toBe(true);
    expect(query('.ohmyui-file-upload').classList).toContain(
      'ohmyui-file-upload--dragging',
    );
    expect(zone.textContent).toContain('Release to add the files');
    expect(drag('dragover').defaultPrevented).toBe(true);
    drag('dragleave');
    expect(query('.ohmyui-file-upload').classList).not.toContain(
      'ohmyui-file-upload--dragging',
    );
    expect(drag('dragover', [], ['text/plain']).defaultPrevented).toBe(false);
    drag('drop', [file('a.txt', 'text/plain')], ['text/plain']);
    expect(names()).toEqual([]);
  });

  it('should remove a file and move the focus', () => {
    const removed = vi.fn();
    component.removed.subscribe(removed);
    const items: FileUploadItem[] = ['a.txt', 'b.txt', 'c.txt'].map((name) => ({
      file: file(name, 'text/plain'),
    }));
    set({ multiple: true, value: items });
    const buttons = queryAll('.ohmyui-file-upload__remove');
    expect(buttons[1].getAttribute('aria-label')).toBe('Remove b.txt');
    buttons[1].click();
    fixture.detectChanges();
    expect(removed).toHaveBeenCalledWith(items[1]);
    expect(names()).toEqual(['a.txt', 'c.txt']);
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Remove c.txt',
    );
    expect(status()).toBe('File removed: b.txt');
    (document.activeElement as HTMLElement).click();
    (document.activeElement as HTMLElement).click();
    fixture.detectChanges();
    expect(names()).toEqual([]);
    expect(document.activeElement).toBe(
      query('.ohmyui-file-upload__choose button'),
    );
  });

  it('should show the state of each upload', () => {
    const photo = file('a.png', 'image/png');
    set({
      multiple: true,
      value: [
        { file: photo, status: 'uploading', progress: 40 },
        { file: file('b.png', 'image/png'), status: 'done' },
        { file: file('c.png', 'image/png'), status: 'error', error: 'Busy.' },
        { file: file('d.png', 'image/png'), status: 'uploading' },
      ],
    });
    const items = queryAll('.ohmyui-file-upload__item');
    const bar = items[0].querySelector('[role="progressbar"]');
    expect(bar?.getAttribute('aria-valuenow')).toBe('40');
    expect(bar?.getAttribute('aria-label')).toBe('Upload of a.png');
    expect(items[0].textContent).toContain('40%');
    expect(items[1].classList).toContain('ohmyui-file-upload__item--done');
    expect(items[1].textContent).toContain('Uploaded');
    expect(items[2].classList).toContain('ohmyui-file-upload__item--error');
    expect(items[2].textContent).toContain('Busy.');
    expect(
      items[3]
        .querySelector('[role="progressbar"]')
        ?.hasAttribute('aria-valuenow'),
    ).toBe(false);
    set({ value: [{ file: photo, status: 'uploading', progress: 80 }] });
    expect(queryAll('.ohmyui-file-upload__item')[0]).toBe(items[0]);
    expect(items[0].textContent).toContain('80%');
  });

  it('should keep the files when it is disabled', () => {
    set({
      multiple: true,
      disabled: true,
      value: [{ file: file('a.txt', 'text/plain') }],
    });
    drag('drop', [file('b.txt', 'text/plain')]);
    expect(names()).toEqual(['a.txt']);
    expect(
      query<HTMLButtonElement>('.ohmyui-file-upload__remove').disabled,
    ).toBe(true);
    expect(picker().disabled).toBe(true);
    expect(query('[role="group"]').getAttribute('aria-disabled')).toBe('true');
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const control = host.componentInstance.control;
    expect(control.invalid).toBe(true);
    const field = element.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const photo = file('photo.jpg', 'image/jpeg');
    Object.defineProperty(field, 'files', { value: [photo] });
    field.dispatchEvent(new Event('change'));
    expect(control.value).toEqual([{ file: photo, status: 'ready' }]);
    expect(control.valid).toBe(true);
    expect(control.touched).toBe(true);
    control.setValue([]);
    host.detectChanges();
    expect(element.querySelectorAll('.ohmyui-file-upload__item')).toHaveLength(
      0,
    );
  });

  it('should use the language of the texts', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ multiple: true, value: [{ file: file('a.txt', 'text/plain') }] });
    expect(query('.ohmyui-file-upload__drop-text').textContent?.trim()).toBe(
      'Trascina qui i file',
    );
    expect(query('.ohmyui-file-upload__meta').textContent).toContain('1,5 kB');
    expect(
      query('.ohmyui-file-upload__remove').getAttribute('aria-label'),
    ).toBe('Rimuovi a.txt');
  });
});
