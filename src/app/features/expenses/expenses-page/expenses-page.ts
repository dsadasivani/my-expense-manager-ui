import { Component, OnInit, ViewChild, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../../core/services/expense';
import { Expense } from '../../../models/expense.model';
import { MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatCardModule } from '@angular/material/card';
import { ExpenseDialogComponent } from '../expense-dialog/expense-dialog';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog';
import { FormsModule } from '@angular/forms';
import { NotifierService } from '../../../core/services/notifier';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Subject, takeUntil, debounceTime } from 'rxjs';
import { TableToolbarComponent } from '../../../shared/components/table-toolbar/table-toolbar';

@Component({
  selector: 'app-expenses-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatCardModule,
    MatProgressBarModule,
    TableToolbarComponent,
  ],
  template: `
    <mat-card>
      <!-- <div class="toolbar">
        <mat-form-field appearance="outline" class="search">
          <mat-label>Search</mat-label>
          <input
            matInput
            [(ngModel)]="searchText"
            (input)="onSearchChange()"
            placeholder="Category, description, tag..."
          />
        </mat-form-field>
        <span class="spacer"></span>
        <button mat-stroked-button (click)="exportCsv()">Export CSV</button>
        <button mat-stroked-button (click)="file.click()">Import CSV</button>
        <input #file type="file" accept=".csv" hidden (change)="importCsv($event)" />
        <button mat-flat-button color="primary" (click)="openCreate()">
          <mat-icon>add</mat-icon> Add Expense
        </button>
      </div> -->
      <app-table-toolbar
        placeholder="Search expenses"
        (searchChange)="onSearchChange()"
        (importChange)="importCsv($event)"
        (exportClick)="exportCsv()"
      >
        <button mat-flat-button color="primary" (click)="openCreate()" aria-label="Add expense">
          <mat-icon>add</mat-icon>&nbsp;Add Expense
        </button>
      </app-table-toolbar>

      <mat-progress-bar *ngIf="isLoading" mode="indeterminate"></mat-progress-bar>

      <ng-container *ngIf="!isLoading && rows.length; else noData">
        <table mat-table [dataSource]="rows" matSort (matSortChange)="onSort($event)">
          <!-- columns unchanged -->
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Date</th>
            <td mat-cell *matCellDef="let e">{{ e.date | date : 'mediumDate' }}</td>
          </ng-container>

          <ng-container matColumnDef="category">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Category</th>
            <td mat-cell *matCellDef="let e">{{ e.category }}</td>
          </ng-container>

          <ng-container matColumnDef="description">
            <th mat-header-cell *matHeaderCellDef>Description</th>
            <td mat-cell *matCellDef="let e">{{ e.description }}</td>
          </ng-container>

          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Amount</th>
            <td mat-cell *matCellDef="let e">{{ e.amount | currency : 'INR' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="right">Actions</th>
            <td mat-cell *matCellDef="let e" class="right">
              <button mat-icon-button (click)="openEdit(e)"><mat-icon>edit</mat-icon></button>
              <button mat-icon-button color="warn" (click)="confirmDelete(e)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayed"></tr>
          <tr mat-row *matRowDef="let row; columns: displayed"></tr>
        </table>

        <mat-paginator
          [length]="total()"
          [pageSize]="pageSize()"
          (page)="onPage($event)"
        ></mat-paginator>
      </ng-container>

      <ng-template #noData>
        <div class="empty">
          <mat-icon>receipt_long</mat-icon>
          <p>No expenses found. Try adding one or adjusting your search.</p>
        </div>
      </ng-template>
    </mat-card>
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
      .right {
        text-align: right;
      }
      table {
        width: 100%;
      }
      .empty {
        display: grid;
        place-items: center;
        color: #777;
        padding: 32px 0;
      }
      .empty mat-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        margin-bottom: 8px;
      }
    `,
  ],
})
export class ExpensesPageComponent implements OnInit {
  private svc = inject(ExpenseService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifierService);
  private destroy$ = new Subject<void>();
  private search$ = new Subject<string>();
  fromISO?: string;
  toISO?: string;

  isLoading = false;
  sortActive = 'date';
  sortDir: 'asc' | 'desc' = 'desc';

  displayed = ['date', 'category', 'description', 'amount', 'actions'];
  rows: Expense[] = [];

  private searchDebounce: any;

  // simple paging state via signals
  pageIndex = signal(0);
  pageSize = signal(10);
  total = signal(0);
  searchText = '';

  ngOnInit() {
    this.search$.pipe(debounceTime(300), takeUntil(this.destroy$)).subscribe(() => {
      this.pageIndex.set(0);
      this.reload();
    });
    this.reload();
  }

  reload() {
    this.isLoading = true;
    const sort = `${this.sortActive},${this.sortDir}`;
    this.svc.list(this.pageIndex(), this.pageSize(), this.searchText, sort).subscribe({
      next: (res) => {
        this.rows = res.data;
        this.total.set(res.total);
      },
      complete: () => (this.isLoading = false),
      error: () => (this.isLoading = false),
    });
  }

  onSort(e: any) {
    this.sortActive = e.active;
    this.sortDir = e.direction || 'asc';
    this.reload();
  }

  onPage(e: any) {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
    this.reload();
  }

  openCreate() {
    const ref = this.dialog.open(ExpenseDialogComponent, { width: '520px', data: null });
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.reload();
    });
  }

  openEdit(e: Expense) {
    const ref = this.dialog.open(ExpenseDialogComponent, { width: '520px', data: e });
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.reload();
    });
  }

  confirmDelete(e: Expense) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Expense', message: `Delete "${e.description || e.category}"?` },
    });
    ref.afterClosed().subscribe((go) => {
      if (go) {
        this.svc.delete(e.id).subscribe(() => {
          this.notify.open('Expense deleted');
          this.reload();
        });
      }
    });
  }
  exportCsv() {
    const header = ['date', 'category', 'description', 'amount', 'paymentMethod', 'tags'];
    const lines = [header.join(',')].concat(
      this.rows.map((e) =>
        [
          e.date,
          e.category,
          (e.description || '').replace(/,/g, ' '),
          e.amount,
          e.paymentMethod || '',
          (e.tags || []).join('|'),
        ].join(',')
      )
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expenses.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  importCsv(ev: any) {
    const file = ev.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '').trim();
      const [head, ...rows] = text.split(/\r?\n/);
      const idx = head.split(',').map((h) => h.trim());
      const objs = rows.map((r) => {
        const cols = r.split(',');
        const o: any = {};
        idx.forEach((k, i) => (o[k] = cols[i]));
        o.amount = parseFloat(o.amount || '0');
        if (o.tags) o.tags = String(o.tags).split('|').filter(Boolean);
        return o;
      });
      let done = 0;
      objs.forEach((p: any) =>
        this.svc.create(p).subscribe(() => {
          if (++done === objs.length) {
            this.notify.open('CSV imported');
            this.reload();
          }
        })
      );
    };
    reader.readAsText(file);
  }
  onSearchChange() {
    this.search$.next(this.searchText);
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
