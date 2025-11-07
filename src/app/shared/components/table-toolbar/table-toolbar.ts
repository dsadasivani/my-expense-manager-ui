import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-table-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  template: `
    <div class="toolbar" role="group" aria-label="Table toolbar">
      <mat-form-field appearance="outline" class="search">
        <mat-label>{{ placeholder }}</mat-label>
        <input
          matInput
          [(ngModel)]="searchText"
          (input)="searchChange.emit(searchText)"
          [attr.aria-label]="placeholder"
        />
      </mat-form-field>

      <span class="spacer"></span>

      <button
        *ngIf="showExport"
        mat-stroked-button
        (click)="exportClick.emit()"
        aria-label="Export CSV"
      >
        <mat-icon>download</mat-icon>&nbsp;Export
      </button>

      <button *ngIf="showImport" mat-stroked-button (click)="file.click()" aria-label="Import CSV">
        <mat-icon>upload</mat-icon>&nbsp;Import
      </button>
      <input #file type="file" accept=".csv" hidden (change)="importChange.emit($event)" />
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      .toolbar {
        display: flex;
        gap: 12px;
        align-items: center;
        margin-bottom: 12px;
      }
      .search {
        min-width: 260px;
        flex: 1;
      }
      .spacer {
        flex: 1;
      }
    `,
  ],
})
export class TableToolbarComponent {
  @Input() placeholder = 'Search';
  @Input() showImport = true;
  @Input() showExport = true;
  @Output() searchChange = new EventEmitter<string>();
  @Output() importChange = new EventEmitter<Event>();
  @Output() exportClick = new EventEmitter<void>();
  searchText = '';
}
