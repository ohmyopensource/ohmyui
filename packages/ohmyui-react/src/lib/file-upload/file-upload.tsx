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
 * @file file-upload.tsx
 * @description FileUpload (`ohmyui-file-upload`): an area to drop files, with
 * a button that opens the file picker, and the list of the chosen files with
 * their size, upload progress, state and a remove button. It checks the type,
 * the size and the number of the files, in seven colors and three sizes,
 * controlled or keeping its own files. It renders the same HTML as
 * FileUploadComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  CircleCheck,
  CircleExclamationPoint,
  CloudUpload,
  Upload,
  X,
} from 'lucide-react';
import {
  checkFiles,
  fileRejectionText,
  fileStatusText,
  formatFileSize,
  interpolate,
  type FileUploadItem,
  type FileUploadRejection,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiButton, type OhmyuiButtonSize } from '../button/button.js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiProgress } from '../progress/progress.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { FileTypeIcon } from './file-type-icon.js';

export type {
  FileUploadItem as OhmyuiFileUploadItem,
  FileUploadRejection as OhmyuiFileUploadRejection,
  FileUploadRejectReason as OhmyuiFileUploadRejectReason,
  FileUploadStatus as OhmyuiFileUploadStatus,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the drop area while a file is dragged over it. */
export type OhmyuiFileUploadVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Size of the drop area and of the list. */
export type OhmyuiFileUploadSize = 'sm' | 'md' | 'lg';
/** Validation state, set by the messages. */
export type OhmyuiFileUploadStatusMessage = 'default' | 'success' | 'error';

/** Props of FileUpload. */
export interface OhmyuiFileUploadProps {
  /**
   * Chosen files and the state of their upload, set by the application
   * together with `onValueChange`. Leave them out to let the component keep
   * the files; the progress of an upload needs them.
   */
  value?: FileUploadItem[];
  /**
   * Files at the start when `value` is left out. The reset of the form brings
   * the component back to them.
   */
  defaultValue?: FileUploadItem[];
  /**
   * Types that the picker shows and the component accepts: extensions
   * (`.pdf`), MIME types (`image/png`) and groups (`image/*`), separated by
   * commas. Empty for every type.
   */
  accept?: string;
  /** Whether more than one file can be chosen. */
  multiple?: boolean;
  /** Largest size of a file in bytes; no limit when left out. */
  maxSize?: number | null;
  /** Largest number of files with `multiple`; no limit when left out. */
  maxFiles?: number | null;
  /** Label above the drop area. */
  label?: string;
  /** Accessible name of the component when it has no label. */
  ariaLabel?: string;
  /** Help text below the drop area, such as the accepted types and sizes. */
  hint?: string;
  /** Error message below the drop area; it sets the error state. */
  errorMessage?: string;
  /** Success message below the drop area; it sets the success state. */
  successMessage?: string;
  /** Color of the drop area while a file is dragged over it. */
  variant?: OhmyuiFileUploadVariant;
  /** Size of the drop area and of the list. */
  size?: OhmyuiFileUploadSize;
  /** Whether no file can be added or removed. */
  disabled?: boolean;
  /** Whether a file is required; it adds a mark to the label. */
  required?: boolean;
  /** Id of the native file input. When empty, a unique one is used. */
  inputId?: string;
  /** Key of the files in the form data, with one entry for each file. */
  name?: string;
  /** Called with the list when the user adds or removes a file. */
  onValueChange?: (value: FileUploadItem[]) => void;
  /** Called with the files that were added, to upload them. */
  onAdded?: (files: File[]) => void;
  /**
   * Called with an item that the user removed, or that a new file replaced
   * without `multiple`, to stop or undo its upload.
   */
  onRemoved?: (item: FileUploadItem) => void;
  /** Called with the files that were not added, and why. */
  onRejected?: (rejections: FileUploadRejection[]) => void;
  /** Native file input. */
  ref?: Ref<HTMLInputElement>;
}

/** Files of an empty component, the same array at every render. */
const NO_FILES: FileUploadItem[] = [];

/** Size of the choose button for each size of the component. */
const BUTTON_SIZES: Record<OhmyuiFileUploadSize, OhmyuiButtonSize> = {
  sm: 'xs',
  md: 'sm',
  lg: 'md',
};

/** Keys of the files in the list: a file has no id, and two can be equal. */
const fileKeys = new WeakMap<File, number>();
let lastFileKey = 0;

/** Key of a file, always the same one. */
function keyOf(file: File): number {
  const known = fileKeys.get(file);
  if (known !== undefined) return known;
  lastFileKey += 1;
  fileKeys.set(file, lastFileKey);
  return lastFileKey;
}

/** Whether a drag carries files, and not text or a link. */
function isFileDrag(event: DragEvent<HTMLElement>): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

/** Moves the focus to the choose button. */
function focusChoose(container: Element | null): void {
  container
    ?.querySelector<HTMLElement>('.ohmyui-file-upload__choose button')
    ?.focus();
}

/**
 * Area to drop files, or to choose them with the file picker, with the list of
 * the chosen files. A file of a type that `accept` does not list, larger than
 * `maxSize` or over `maxFiles` is not added: `onRejected` receives it and the
 * component shows why. The component does not upload: the application uploads
 * the files that `onAdded` receives and shows the progress, the end or the
 * error of each upload through `status`, `progress` and `error` of the items
 * of `value`; or, with `name`, the form sends the files.
 */
export function OhmyuiFileUpload({
  value,
  defaultValue = NO_FILES,
  accept = '',
  multiple = false,
  maxSize = null,
  maxFiles = null,
  label = '',
  ariaLabel = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  size = 'md',
  disabled = false,
  required = false,
  inputId = '',
  name = '',
  onValueChange,
  onAdded,
  onRemoved,
  onRejected,
  ref,
}: OhmyuiFileUploadProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.fileUpload;
  const generatedId = `ohmyui-file-upload-${useId()}`;
  const id = inputId || generatedId;
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);
  const rules = { accept, multiple, maxSize, maxFiles };

  const [items, setOwnItems] = useFieldValue(value, defaultValue);
  /** Files of the last choice that were not added. */
  const [rejections, setRejections] = useState<FileUploadRejection[]>([]);
  useFormReset(input, () => {
    setOwnItems(defaultValue);
    setRejections([]);
  });

  // The picker is cleared after each choice, so the files join the data of the
  // form when the browser or React collects it.
  const addToForm = useLatest((data: FormData) => {
    if (!name || disabled) return;
    for (const item of items) data.append(name, item.file);
  });
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return undefined;
    const listener = (event: FormDataEvent) =>
      addToForm.current(event.formData);
    form.addEventListener('formdata', listener);
    return () => form.removeEventListener('formdata', listener);
  }, [addToForm]);

  /** Whether files are dragged over the drop area. */
  const [isDragging, setDragging] = useState(false);
  /** Number of elements of the drop area that the drag is inside. */
  const dragDepth = useRef(0);
  /** Text read by screen readers after a change of the list. */
  const [announcement, setAnnouncement] = useState('');

  /** Place of the last removed file, whose button had the focus. */
  const [removed, setRemoved] = useState<{ index: number } | null>(null);
  useLayoutEffect(() => {
    if (!removed) return;
    const buttons = Array.from(
      root.current?.querySelectorAll<HTMLElement>(
        '.ohmyui-file-upload__remove',
      ) ?? [],
    );
    const next = buttons[Math.min(removed.index, buttons.length - 1)];
    if (next) next.focus();
    else focusChoose(root.current);
  }, [removed]);

  /** Sets the files and passes them to the application. */
  function commit(next: FileUploadItem[]): void {
    setOwnItems(next);
    onValueChange?.(next);
  }

  /** Opens the file picker. */
  function choose(): void {
    if (!disabled) input.current?.click();
  }

  /** Adds the files that follow the rules and shows why the others do not. */
  function addFiles(files: File[]): void {
    if (disabled || files.length === 0) return;
    const { accepted, rejected } = checkFiles(files, items.length, rules);
    setRejections(rejected);
    if (rejected.length > 0) onRejected?.(rejected);
    if (accepted.length === 0) return;
    const added = accepted.map((file): FileUploadItem => ({
      file,
      status: 'ready',
    }));
    commit(multiple ? [...items, ...added] : added);
    if (!multiple) items.forEach((item) => onRemoved?.(item));
    onAdded?.(accepted);
    setAnnouncement(
      accepted.length === 1
        ? interpolate(texts.addedOne, { name: accepted[0].name })
        : interpolate(texts.added, { count: accepted.length }),
    );
  }

  /**
   * Removes a file and moves the focus to the next remove button, or to the
   * choose button.
   */
  function remove(index: number): void {
    const item = items[index];
    commit(items.filter((other) => other !== item));
    onRemoved?.(item);
    setAnnouncement(interpolate(texts.removedOne, { name: item.file.name }));
    setRemoved({ index });
  }

  /** Adds the files chosen in the picker. */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    addFiles(Array.from(event.target.files ?? []));
    // Clear the picker, so that choosing the same file again adds it.
    event.target.value = '';
  }

  /** Opens the picker with a click anywhere on the drop area. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (!(target instanceof Element) || target === input.current) return;
    if (!target.closest('.ohmyui-file-upload__zone')) return;
    if (!target.closest('.ohmyui-file-upload__choose')) choose();
  }

  /** Marks the drop area while files are dragged over it. */
  function handleDragEnter(event: DragEvent<HTMLElement>): void {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    if (disabled) return;
    dragDepth.current += 1;
    setDragging(true);
  }

  /** Allows dropping files on the drop area. */
  function handleDragOver(event: DragEvent<HTMLElement>): void {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy';
  }

  /** Clears the mark when the files leave the drop area. */
  function handleDragLeave(event: DragEvent<HTMLElement>): void {
    if (!isFileDrag(event)) return;
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  }

  /** Adds the dropped files. */
  function handleDrop(event: DragEvent<HTMLElement>): void {
    if (!isFileDrag(event)) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  let status: OhmyuiFileUploadStatusMessage = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const classes = classNames({
    'ohmyui-file-upload': true,
    [`ohmyui-file-upload--${size}`]: true,
    [`ohmyui-file-upload--${variant}`]: true,
    'ohmyui-file-upload--dragging': isDragging,
    'ohmyui-file-upload--invalid': status === 'error',
    'ohmyui-file-upload--valid': status === 'success',
    'ohmyui-file-upload--disabled': disabled,
  });

  let dropText = multiple ? texts.dropMultiple : texts.dropSingle;
  if (isDragging) dropText = texts.dropping;
  const rejectionTexts = rejections.map((rejection) =>
    fileRejectionText(rejection, rules, texts, locale),
  );

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-file-upload__hint ohmyui-file-upload__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-file-upload__hint ohmyui-file-upload__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-file-upload__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  /** A file of the list, with its state and its remove button. */
  const renderItem = (item: FileUploadItem, index: number) => {
    const { file, status: state = 'ready', progress = null } = item;
    const stateText = fileStatusText(item, texts);
    let icon: ReactNode = <FileTypeIcon type={file.type} />;
    if (state === 'error') icon = <CircleExclamationPoint />;
    if (state === 'done') icon = <CircleCheck />;
    return (
      <li
        key={keyOf(file)}
        className={classNames({
          'ohmyui-file-upload__item': true,
          'ohmyui-file-upload__item--error': state === 'error',
          'ohmyui-file-upload__item--done': state === 'done',
        })}
      >
        <span className="ohmyui-file-upload__file-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="ohmyui-file-upload__body">
          <span className="ohmyui-file-upload__name">{file.name}</span>
          <span className="ohmyui-file-upload__meta">
            <span>{formatFileSize(file.size, locale)}</span>
            <span className="ohmyui-file-upload__state" hidden={!stateText}>
              {stateText}
            </span>
          </span>
          {state === 'uploading' ? (
            <OhmyuiProgress
              size="xs"
              value={progress}
              variant={variant}
              ariaLabel={interpolate(texts.progress, { name: file.name })}
            />
          ) : null}
        </span>
        <button
          className="ohmyui-file-upload__remove"
          type="button"
          disabled={disabled}
          aria-label={interpolate(texts.remove, { name: file.name })}
          onClick={() => remove(index)}
        >
          <X aria-hidden="true" />
        </button>
      </li>
    );
  };

  return createElement(
    'ohmyui-file-upload',
    {
      onClick: handleClick,
      onDragEnter: handleDragEnter,
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
    },
    <div
      ref={root}
      className={classes}
      role="group"
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : ariaLabel || undefined}
      aria-describedby={message ? hintId : undefined}
      aria-disabled={disabled || undefined}
    >
      {label ? (
        <span
          className={classNames({
            'ohmyui-file-upload__label': true,
            'ohmyui-file-upload__label--required': required,
          })}
          id={labelId}
        >
          {label}
        </span>
      ) : null}
      <div className="ohmyui-file-upload__zone">
        <span className="ohmyui-file-upload__zone-icon" aria-hidden="true">
          <CloudUpload />
        </span>
        <span className="ohmyui-file-upload__drop-text">{dropText}</span>
        <span className="ohmyui-file-upload__or">{texts.or}</span>
        <span className="ohmyui-file-upload__choose">
          <OhmyuiButton
            variant="outline"
            size={BUTTON_SIZES[size]}
            label={multiple ? texts.chooseMultiple : texts.chooseSingle}
            icon={<Upload />}
            disabled={disabled}
            onClicked={choose}
          />
        </span>
        <input
          ref={inputRef}
          className="ohmyui-file-upload__input"
          type="file"
          hidden
          id={id}
          accept={accept || undefined}
          multiple={multiple}
          disabled={disabled}
          onChange={handleChange}
        />
      </div>
      {required && !disabled && items.length === 0 ? (
        // While there are no files, an empty native select stops the form with
        // the message of the browser: the file input is hidden.
        <select
          className="ohmyui-file-upload__hidden"
          required
          tabIndex={-1}
          aria-hidden="true"
          onFocus={() => focusChoose(root.current)}
        >
          <option value="" />
        </select>
      ) : null}
      <ul
        className="ohmyui-file-upload__rejections"
        hidden={rejectionTexts.length === 0}
      >
        {rejectionTexts.map((text, index) => (
          <li key={index} className="ohmyui-file-upload__rejection">
            <CircleExclamationPoint aria-hidden="true" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <ul
        className="ohmyui-file-upload__list"
        aria-label={texts.list}
        hidden={items.length === 0}
      >
        {items.map((item, index) => renderItem(item, index))}
      </ul>
      {message}
      <span className="ohmyui-file-upload__hidden" role="status">
        {announcement}
      </span>
      <span className="ohmyui-file-upload__hidden" role="alert">
        {rejectionTexts.join(' ')}
      </span>
    </div>,
  );
}
