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
 * @file table-cell.ts
 * @description TableCellDirective (`ng-template[ohmyuiTableCell]`): the
 * template of the cells of a column of TableComponent or
 * DataTableComponent, with the row, the value and the index of the row.
 */

import { Directive, Input, TemplateRef, inject } from '@angular/core';

/** Context of the template of a cell. */
export interface TableCellContext<T = Record<string, unknown>> {
  /** Row of the cell. */
  $implicit: T;
  /** Value of the column in the row. */
  value: unknown;
  /** Position of the row among the rows shown, from 0. */
  index: number;
}

/**
 * Template of the cells of a column, chosen by the key of the column:
 * `<ng-template ohmyuiTableCell="status" let-row let-value="value">`.
 */
@Directive({
  selector: 'ng-template[ohmyuiTableCell]',
  standalone: true,
})
export class TableCellDirective {
  /** Key of the column. */
  @Input({ alias: 'ohmyuiTableCell', required: true }) key = '';

  /** Template of the cells. */
  readonly template = inject<TemplateRef<TableCellContext>>(TemplateRef);
}
