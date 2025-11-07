import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { CategoryService, Category } from '../../../core/services/category';
import { A11yModule } from '@angular/cdk/a11y';

@Component({
  standalone: true,
  selector: 'app-category-dialog',
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: ` <h2 mat-dialog-title>{{ data ? 'Edit' : 'Add' }} Category</h2>
    <div mat-dialog-content class="form">
      <mat-form-field appearance="outline">
        <mat-label>Name</mat-label>
        <input
          matInput
          [(ngModel)]="model.name"
          #nameCtrl="ngModel"
          required
          maxlength="40"
          cdkFocusInitial
          aria-label="Category name"
        />
        <mat-hint align="end">{{ (model.name || '').length }}/40</mat-hint>
        <mat-error *ngIf="nameCtrl.invalid && nameCtrl.touched">Name is required</mat-error>
      </mat-form-field>

      <mat-form-field appearance="outline">
        <mat-label>Color (hex)</mat-label>
        <input
          matInput
          [(ngModel)]="model.color"
          #colorCtrl="ngModel"
          pattern="^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$"
          placeholder="#2196F3"
        />
        <mat-error *ngIf="colorCtrl.invalid && colorCtrl.touched">Use #RGB or #RRGGBB</mat-error>
      </mat-form-field>
    </div>
    <div mat-dialog-actions align="end">
      <button mat-button (click)="close()" aria-label="Cancel dialog">Cancel</button>
      <button
        mat-flat-button
        color="primary"
        (click)="save()"
        [disabled]="!model.name"
        aria-label="Save category"
      >
        Save
      </button>
    </div>`,
  styles: [
    `
      .form {
        display: grid;
        gap: 12px;
      }
    `,
  ],
})
export class CategoryDialogComponent {
  private ref = inject(MatDialogRef<CategoryDialogComponent>);
  private svc = inject(CategoryService);
  readonly data = inject<Category | null>(MAT_DIALOG_DATA, { optional: true }) ?? null;
  model: Partial<Category> = this.data ? { ...this.data } : { name: '', color: '#2196F3' };
  save() {
    if (this.data?.id)
      this.svc.update(this.data.id, this.model).subscribe(() => this.ref.close(true));
    else this.svc.create(this.model as any).subscribe(() => this.ref.close(true));
  }
  close() {
    this.ref.close(false);
  }
}
