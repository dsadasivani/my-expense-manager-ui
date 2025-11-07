import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { ExpenseService } from '../../../core/services/expense';
import { Expense } from '../../../models/expense.model';
import { NotifierService } from '../../../core/services/notifier';
import { CategoryService, Category } from '../../../core/services/category';
import { A11yModule } from '@angular/cdk/a11y';

@Component({
  selector: 'app-expense-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>{{ data ? 'Edit' : 'Add' }} Expense</h2>

    <div mat-dialog-content class="form">
      <mat-form-field appearance="outline">
        <mat-label>Date</mat-label>
        <input
          matInput
          type="date"
          [(ngModel)]="model.date"
          #dateCtrl="ngModel"
          required
          cdkFocusInitial
          aria-label="Expense date"
        />
        <mat-error *ngIf="dateCtrl.invalid && dateCtrl.touched">Date is required</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Category</mat-label>
        <mat-select [(ngModel)]="model.category" #catCtrl="ngModel" required>
          <mat-option *ngFor="let c of categories" [value]="c.name">
            <span class="dot" [style.background]="c.color || '#ccc'"></span>&nbsp;{{ c.name }}
          </mat-option>
        </mat-select>
        <mat-error *ngIf="catCtrl.invalid && catCtrl.touched">Category is required</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Description</mat-label>
        <input matInput [(ngModel)]="model.description" maxlength="120" />
        <mat-hint align="end">{{ (model.description || '').length }}/120</mat-hint>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Amount</mat-label>
        <input
          matInput
          type="number"
          step="0.01"
          min="0.01"
          [(ngModel)]="model.amount"
          #amtCtrl="ngModel"
          required
        />
        <mat-error *ngIf="amtCtrl.hasError('required') && amtCtrl.touched"
          >Amount is required</mat-error
        >
        <mat-error *ngIf="amtCtrl.hasError('min') && amtCtrl.touched"
          >Must be greater than 0</mat-error
        >
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Payment Method</mat-label>
        <mat-select [(ngModel)]="model.paymentMethod">
          <mat-option *ngFor="let m of methods" [value]="m">{{ m }}</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Tags (comma separated)</mat-label>
        <input matInput [(ngModel)]="tagsText" />
      </mat-form-field>

      <!-- Recurrence (optional, unchanged) -->
      <mat-form-field appearance="outline">
        <mat-label>Recurrence</mat-label>
        <mat-select [(ngModel)]="model.recurrence.frequency">
          <mat-option [value]="null">None</mat-option>
          <mat-option value="DAILY">Daily</mat-option>
          <mat-option value="WEEKLY">Weekly</mat-option>
          <mat-option value="MONTHLY">Monthly</mat-option>
        </mat-select>
      </mat-form-field>

      <mat-form-field *ngIf="model.recurrence?.frequency" appearance="outline">
        <mat-label>Interval</mat-label>
        <input matInput type="number" min="1" [(ngModel)]="model.recurrence!.interval" />
      </mat-form-field>

      <mat-form-field *ngIf="model.recurrence?.frequency" appearance="outline">
        <mat-label>Count</mat-label>
        <input matInput type="number" min="1" [(ngModel)]="model.recurrence!.count" />
      </mat-form-field>

      <mat-form-field *ngIf="model.recurrence?.frequency" appearance="outline">
        <mat-label>Until</mat-label>
        <input matInput type="date" [(ngModel)]="model.recurrence!.until" />
      </mat-form-field>
    </div>

    <div mat-dialog-actions align="end">
      <button mat-button (click)="close()" aria-label="Cancel dialog">Cancel</button>
      <button
        mat-flat-button
        color="primary"
        (click)="save()"
        [disabled]="!isValid()"
        aria-label="Save expense"
      >
        Save
      </button>
    </div>
  `,
  styles: [
    `
      .form {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      @media (max-width: 640px) {
        .form {
          grid-template-columns: 1fr;
        }
      }
      .dot {
        display: inline-block;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        vertical-align: middle;
      }
    `,
  ],
})
export class ExpenseDialogComponent implements OnInit {
  private ref = inject(MatDialogRef<ExpenseDialogComponent>);
  private svc = inject(ExpenseService);
  private notify = inject(NotifierService);
  private catSvc = inject(CategoryService);

  readonly data = inject<Expense | null>(MAT_DIALOG_DATA, { optional: true }) ?? null;

  categories: Category[] = [];
  methods = ['UPI', 'Card', 'Cash', 'NetBanking'];

  model: any = this.data
    ? { ...this.data }
    : {
        date: new Date().toISOString().slice(0, 10),
        category: '',
        amount: 0,
        recurrence: { frequency: null, interval: 1, count: null, until: null }, // 👈 Added
      };

  tagsText = (this.data?.tags || []).join(', ');

  ngOnInit() {
    this.catSvc.list().subscribe((list) => (this.categories = list));
  }

  isValid() {
    const amountOk = !!this.model.amount && (this.model.amount as number) > 0;
    return !!this.model.date && !!this.model.category && amountOk;
  }

  save() {
    const payload = {
      ...this.model,
      tags: this.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    if (this.data?.id) {
      this.svc.update(this.data.id, payload).subscribe(() => {
        this.notify.open('Expense updated');
        this.ref.close(true);
      });
    } else {
      this.svc.create(payload).subscribe(() => {
        this.notify.open('Expense created');
        this.ref.close(true);
      });
    }
  }

  close() {
    this.ref.close(false);
  }
}
