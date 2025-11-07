import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpenseDialogComponent } from './expense-dialog';

describe('ExpenseDialog', () => {
  let component: ExpenseDialogComponent;
  let fixture: ComponentFixture<ExpenseDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpenseDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
