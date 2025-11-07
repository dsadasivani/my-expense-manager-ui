// src/app/features/categories/categories-page/categories-page.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { CategoryService, Category } from '../../../core/services/category';
import { CategoryDialogComponent } from '../category-dialog/category-dialog';
import { NotifierService } from '../../../core/services/notifier';

@Component({
  standalone: true,
  selector: 'app-categories-page',
  imports: [CommonModule, MatCardModule, MatTableModule, MatButtonModule, MatDialogModule],
  template: ` <mat-card>
    <div class="toolbar">
      <h3>Categories</h3>
      <button mat-flat-button color="primary" (click)="open()">Add</button>
    </div>
    <table mat-table [dataSource]="rows" *ngIf="rows.length; else empty">
      <ng-container matColumnDef="color"
        ><th mat-header-cell *matHeaderCellDef>Color</th>
        <td mat-cell *matCellDef="let c"><span class="dot" [style.background]="c.color"></span></td
      ></ng-container>
      <ng-container matColumnDef="name"
        ><th mat-header-cell *matHeaderCellDef>Name</th>
        <td mat-cell *matCellDef="let c">{{ c.name }}</td></ng-container
      >
      <ng-container matColumnDef="actions"
        ><th mat-header-cell *matHeaderCellDef></th>
        <td mat-cell *matCellDef="let c">
          <button mat-button (click)="open(c)">Edit</button>
          <button mat-button color="warn" (click)="del(c)">Delete</button>
        </td></ng-container
      >
      <tr mat-header-row *matHeaderRowDef="cols"></tr>
      <tr mat-row *matRowDef="let r; columns: cols"></tr>
    </table>
    <ng-template #empty>
      <div class="empty">
        <p>No categories yet. Create your first category.</p>
      </div>
    </ng-template>
  </mat-card>`,
  styles: [
    `
      .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
      }
      .dot {
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
      }
    `,
  ],
})
export class CategoriesPageComponent {
  private svc = inject(CategoryService);
  private dialog = inject(MatDialog);
  private notify = inject(NotifierService);
  rows: Category[] = [];
  cols = ['color', 'name', 'actions'];
  constructor() {
    this.load();
  }
  load() {
    this.svc.list().subscribe((r) => (this.rows = r));
  }
  open(c?: Category) {
    this.dialog
      .open(CategoryDialogComponent, { data: c || null, width: '420px' })
      .afterClosed()
      .subscribe((ok) => ok && this.load());
  }
  del(c: Category) {
    this.svc.delete(c.id).subscribe(() => {
      this.notify.open('Category deleted');
      this.load();
    });
  }
}
