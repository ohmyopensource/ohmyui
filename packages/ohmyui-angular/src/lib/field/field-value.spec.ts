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
 * @file field-value.spec.ts
 * @description Unit tests of FieldValueDirective: the value written in an
 * input and in a textarea, null as an empty field, and no write when the
 * field already has the text.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldValueDirective } from './field-value';

@Component({
  standalone: true,
  imports: [FieldValueDirective],
  template: `
    <input [ohmyuiFieldValue]="text()" />
    <textarea [ohmyuiFieldValue]="text()"></textarea>
  `,
})
class HostComponent {
  readonly text = signal<string | number | null>('Rome');
}

describe('FieldValueDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let input: HTMLInputElement;
  let textarea: HTMLTextAreaElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
    textarea = fixture.nativeElement.querySelector('textarea');
  });

  it('should write the value in an input and in a textarea', () => {
    expect(input.value).toBe('Rome');
    expect(textarea.value).toBe('Rome');
    fixture.componentInstance.text.set(42);
    fixture.detectChanges();
    expect(input.value).toBe('42');
    fixture.componentInstance.text.set(null);
    fixture.detectChanges();
    expect(input.value).toBe('');
    expect(textarea.value).toBe('');
  });

  it('should not write a value that the field already has', () => {
    input.value = 'Roma';
    textarea.value = 'Roma';
    const setter = vi.spyOn(input, 'value', 'set');
    fixture.componentInstance.text.set('Roma');
    fixture.detectChanges();
    expect(setter).not.toHaveBeenCalled();
    expect(textarea.value).toBe('Roma');
  });
});
