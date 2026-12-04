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
 * @file file-upload.ts
 * @description FileUploadComponent (`ohmyui-file-upload`): an area to drop
 * files, with a button that opens the file picker, and the list of the
 * chosen files with their size, upload progress, state and a remove
 * button. It checks the type, the size and the number of the files. Seven
 * colors and three sizes; it works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideCloudUpload,
  LucideDynamicIcon,
  LucideFile,
  LucideFileArchive,
  LucideFileHeadphone,
  LucideFileImage,
  LucideFilePlay,
  LucideFileText,
  LucideIconData,
  LucideUpload,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '../i18n/messages';
import { ButtonComponent } from '../button/button';
import type { ButtonSize } from '../button/button';
import { ProgressComponent } from '../progress/progress';
import { acceptsFile, formatFileSize } from './files';

/** State of a file: chosen, uploading, uploaded or failed. */
export type FileUploadStatus = 'ready' | 'uploading' | 'done' | 'error';

/** A chosen file and the state of its upload. */
export interface FileUploadItem {
  /** The file. */
  file: File;
  /** State of the upload; `ready` when missing. */
  status?: FileUploadStatus;
  /**
   * Share of the upload done, from 0 to 100, while `status` is
   * `uploading`; null when unknown.
   */
  progress?: number | null;
  /** Message shown when `status` is `error`, in place of the default one. */
  error?: string;
}

/** Why a file was not added. */
export type FileUploadRejectReason = 'type' | 'size' | 'count';

/** A file that was not added, and why. */
export interface FileUploadRejection {
  file: File;
  reason: FileUploadRejectReason;
}

/** Color of the drop area while a file is dragged over it. */
export type FileUploadVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Size of the drop area and of the list. */
export type FileUploadSize = 'sm' | 'md' | 'lg';

/** Validation state, set by the messages. */
export type FileUploadStatusMessage = 'default' | 'success' | 'error';

/** Size of the choose button for each size of the component. */
const BUTTON_SIZES: Record<FileUploadSize, ButtonSize> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

/** Icons of the file types, by the first part of the MIME type. */
const TYPE_ICONS: Record<string, LucideIconData> = {
  image: LucideFileImage.icon,
  video: LucideFilePlay.icon,
  audio: LucideFileHeadphone.icon,
  text: LucideFileText.icon,
};

/** Archive types, which have their own icon. */
const ARCHIVE = /zip|compressed|tar|gzip|7z|rar/;

let nextFileUploadId = 0;

/**
 * Area to drop files, or to choose them with the file picker, with the list
 * of the chosen files. A file of a type that `accept` does not list, larger
 * than `maxSize` or over `maxFiles` is not added: `rejected` emits it and
 * the component shows why. The component does not upload: the page uploads
 * the files that `added` emits and shows the progress, the end or the error
 * of each upload through `status`, `progress` and `error` of the items of
 * `value`. It works with Angular forms (`ngModel`, `formControl`) and with
 * `[(value)]`; the value is a list of `FileUploadItem`.
 */
@Component({
  selector: 'ohmyui-file-upload',
  standalone: true,
  imports: [LucideDynamicIcon, ButtonComponent, ProgressComponent],
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
  host: {
    '(click)': 'onClick($event)',
    '(dragenter)': 'onDragEnter($event)',
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'onDragLeave($event)',
    '(drop)': 'onDrop($event)',
  },
})
export class FileUploadComponent implements ControlValueAccessor {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the drop area. */
  readonly zoneIcon: LucideIconData = LucideCloudUpload.icon;
  /** Icon of the choose button. */
  readonly uploadIcon: LucideIconData = LucideUpload.icon;
  /** Icon of the remove buttons. */
  readonly removeIcon: LucideIconData = LucideX.icon;
  /** Icon of a failed upload and of the rejected files. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of a finished upload. */
  readonly doneIcon: LucideIconData = LucideCircleCheck.icon;

  /** The chosen files and the state of their upload. */
  @Input()
  set value(value: FileUploadItem[] | null | undefined) {
    this.items.set(value ?? []);
  }
  get value(): FileUploadItem[] {
    return this.items();
  }

  /**
   * Types that the picker shows and the component accepts: extensions
   * (`.pdf`), MIME types (`image/png`) and groups (`image/*`), separated by
   * commas. Empty for every type.
   */
  @Input() accept = '';
  /** Whether more than one file can be chosen. */
  @Input() multiple = false;
  /** Largest size of a file in bytes; null for no limit. */
  @Input() maxSize: number | null = null;
  /** Largest number of files with `multiple`; null for no limit. */
  @Input() maxFiles: number | null = null;
  /** Label above the drop area. */
  @Input() label = '';
  /** Accessible name of the component when it has no label. */
  @Input() ariaLabel = '';
  /** Help text below the drop area, such as the accepted types and sizes. */
  @Input() hint = '';
  /** Error message below the drop area; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the drop area; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the drop area while a file is dragged over it. */
  @Input() variant: FileUploadVariant = 'primary';
  /** Size of the drop area and of the list. */
  @Input() size: FileUploadSize = 'md';
  /** Whether no file can be added or removed. */
  @Input() disabled = false;
  /** Whether a file is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the native file input. */
  @Input() inputId = `ohmyui-file-upload-${++nextFileUploadId}`;

  /** Emits the list when the user adds or removes a file. */
  @Output() valueChange = new EventEmitter<FileUploadItem[]>();
  /** Emits the files that were added, to upload them. */
  @Output() added = new EventEmitter<File[]>();
  /**
   * Emits an item that the user removed, or that a new file replaced
   * without `multiple`, to stop or undo its upload.
   */
  @Output() removed = new EventEmitter<FileUploadItem>();
  /** Emits the files that were not added, and why. */
  @Output() rejected = new EventEmitter<FileUploadRejection[]>();

  @ViewChild('fileInput', { static: true })
  private fileInput?: ElementRef<HTMLInputElement>;

  /** Whether files are dragged over the drop area. */
  readonly isDragging = signal(false);
  /** Messages about the files that were not added. */
  readonly rejections = signal<string[]>([]);
  /** Text read by screen readers after a change of the list. */
  readonly announcement = signal('');

  private readonly items = signal<FileUploadItem[]>([]);
  private dragDepth = 0;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: FileUploadItem[]) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['fileUpload'] {
    return this.i18n.messages().fileUpload;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): FileUploadStatusMessage {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Text of the drop area. */
  get dropText(): string {
    if (this.isDragging()) return this.texts.dropping;
    return this.multiple ? this.texts.dropMultiple : this.texts.dropSingle;
  }

  /** Text of the choose button. */
  get chooseText(): string {
    return this.multiple ? this.texts.chooseMultiple : this.texts.chooseSingle;
  }

  /** Size of the choose button. */
  get buttonSize(): ButtonSize {
    return BUTTON_SIZES[this.size] ?? 'sm';
  }

  /** Id of the label, which names the group. */
  get labelId(): string {
    return `${this.inputId}-label`;
  }

  /** Id of the message below the drop area. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-file-upload--${this.size}`]: true,
      [`ohmyui-file-upload--${this.variant}`]: true,
      'ohmyui-file-upload--dragging': this.isDragging(),
      'ohmyui-file-upload--invalid': this.status === 'error',
      'ohmyui-file-upload--valid': this.status === 'success',
      'ohmyui-file-upload--disabled': this.disabled,
    };
  }

  /** Opens the file picker. */
  choose(): void {
    if (this.disabled) return;
    this.fileInput?.nativeElement.click();
  }

  /**
   * Adds files as if the user had chosen them: the files that do not meet
   * `accept`, `maxSize` or `maxFiles` are rejected.
   *
   * @param files The files.
   */
  addFiles(files: File[]): void {
    if (this.disabled || !files.length) return;
    const accepted: File[] = [];
    const rejected: FileUploadRejection[] = [];
    const room = this.multiple
      ? this.maxFiles === null
        ? Infinity
        : Math.max(0, this.maxFiles - this.items().length)
      : 1;
    for (const file of files) {
      if (!acceptsFile(file, this.accept)) {
        rejected.push({ file, reason: 'type' });
      } else if (this.maxSize !== null && file.size > this.maxSize) {
        rejected.push({ file, reason: 'size' });
      } else if (accepted.length >= room) {
        rejected.push({ file, reason: 'count' });
      } else {
        accepted.push(file);
      }
    }
    this.rejections.set(rejected.map((rejection) => this.reason(rejection)));
    if (rejected.length) this.rejected.emit(rejected);
    if (!accepted.length) return;
    const added = accepted.map<FileUploadItem>((file) => ({
      file,
      status: 'ready',
    }));
    const replaced = this.multiple ? [] : this.items();
    this.setItems(this.multiple ? [...this.items(), ...added] : added);
    replaced.forEach((item) => this.removed.emit(item));
    this.added.emit(accepted);
    this.announcement.set(
      accepted.length === 1
        ? interpolate(this.texts.addedOne, { name: accepted[0].name })
        : interpolate(this.texts.added, { count: accepted.length }),
    );
  }

  /**
   * Removes a file from the list and moves the focus to the next remove
   * button, or to the choose button.
   *
   * @param item The file.
   */
  remove(item: FileUploadItem): void {
    if (this.disabled) return;
    const index = this.items().indexOf(item);
    if (index === -1) return;
    this.setItems(this.items().filter((other) => other !== item));
    this.removed.emit(item);
    this.onTouched();
    this.announcement.set(
      interpolate(this.texts.removedOne, { name: item.file.name }),
    );
    this.cdr.detectChanges();
    const buttons = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.ohmyui-file-upload__remove',
    );
    const next =
      buttons[Math.min(index, buttons.length - 1)] ??
      this.host.nativeElement.querySelector<HTMLElement>(
        '.ohmyui-file-upload__choose button',
      );
    next?.focus();
  }

  /** Name of the remove button of a file. */
  removeLabel(item: FileUploadItem): string {
    return interpolate(this.texts.remove, { name: item.file.name });
  }

  /** Name of the progress bar of a file. */
  progressLabel(item: FileUploadItem): string {
    return interpolate(this.texts.progress, { name: item.file.name });
  }

  /** Size of a file in the current language. */
  sizeText(item: FileUploadItem): string {
    return formatFileSize(item.file.size, this.i18n.locale());
  }

  /** State of an item, `ready` when missing. */
  statusOf(item: FileUploadItem): FileUploadStatus {
    return item.status ?? 'ready';
  }

  /** Text of the state of an item, after its size. */
  statusText(item: FileUploadItem): string {
    switch (this.statusOf(item)) {
      case 'uploading':
        return typeof item.progress === 'number'
          ? `${Math.round(Math.min(100, Math.max(0, item.progress)))}%`
          : '';
      case 'done':
        return this.texts.done;
      case 'error':
        return item.error || this.texts.failed;
      default:
        return '';
    }
  }

  /** Icon of a file: its type, or the end of its upload. */
  fileIcon(item: FileUploadItem): LucideIconData {
    if (this.statusOf(item) === 'error') return this.errorIcon;
    if (this.statusOf(item) === 'done') return this.doneIcon;
    const type = item.file.type.toLowerCase();
    if (ARCHIVE.test(type)) return LucideFileArchive.icon;
    if (type === 'application/pdf') return LucideFileText.icon;
    return TYPE_ICONS[type.split('/')[0]] ?? LucideFile.icon;
  }

  /** Adds the files chosen in the picker. */
  onFilesChosen(event: Event): void {
    const field = event.target as HTMLInputElement;
    this.addFiles(Array.from(field.files ?? []));
    this.onTouched();
    // Clear the picker, so that choosing the same file again adds it.
    field.value = '';
  }

  /** Opens the picker with a click anywhere on the drop area. */
  onClick(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (!target?.closest('.ohmyui-file-upload__zone')) return;
    if (target.closest('.ohmyui-file-upload__choose')) return;
    this.choose();
  }

  /** Marks the drop area while files are dragged over it. */
  onDragEnter(event: DragEvent): void {
    if (!this.isFileDrag(event)) return;
    event.preventDefault();
    if (this.disabled) return;
    this.dragDepth++;
    this.isDragging.set(true);
  }

  /** Allows dropping files on the drop area. */
  onDragOver(event: DragEvent): void {
    if (!this.isFileDrag(event)) return;
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = this.disabled ? 'none' : 'copy';
    }
  }

  /** Clears the mark when the files leave the drop area. */
  onDragLeave(event: DragEvent): void {
    if (!this.isFileDrag(event)) return;
    this.dragDepth = Math.max(0, this.dragDepth - 1);
    if (this.dragDepth === 0) this.isDragging.set(false);
  }

  /** Adds the dropped files. */
  onDrop(event: DragEvent): void {
    if (!this.isFileDrag(event)) return;
    event.preventDefault();
    this.dragDepth = 0;
    this.isDragging.set(false);
    this.addFiles(Array.from(event.dataTransfer?.files ?? []));
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: FileUploadItem[] | null): void {
    this.items.set(value ?? []);
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: FileUploadItem[]) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.cdr.markForCheck();
  }

  /** Sets the list and emits it. */
  private setItems(items: FileUploadItem[]): void {
    this.items.set(items);
    this.onChange(items);
    this.valueChange.emit(items);
  }

  /** Message that tells why a file was not added. */
  private reason(rejection: FileUploadRejection): string {
    const name = rejection.file.name;
    switch (rejection.reason) {
      case 'type':
        return interpolate(this.texts.rejectedType, { name });
      case 'size':
        return interpolate(this.texts.rejectedSize, {
          name,
          size: formatFileSize(this.maxSize ?? 0, this.i18n.locale()),
        });
      default:
        return this.multiple
          ? interpolate(this.texts.rejectedCount, {
              name,
              count: this.maxFiles ?? 0,
            })
          : interpolate(this.texts.rejectedSingle, { name });
    }
  }

  /** Whether a drag carries files, and not text or a link. */
  private isFileDrag(event: DragEvent): boolean {
    return Array.from(event.dataTransfer?.types ?? []).includes('Files');
  }
}
