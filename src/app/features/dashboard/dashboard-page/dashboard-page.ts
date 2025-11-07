// dashboard-page.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { NgxEchartsModule } from 'ngx-echarts';
import type { EChartsOption, PieSeriesOption, LineSeriesOption } from 'echarts';
import { ExpenseService } from '../../../core/services/expense';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, MatCardModule, NgxEchartsModule],
  template: `
    <div class="grid">
      <mat-card>
        <h3>Total Spend (This Month)</h3>
        <ng-container *ngIf="!loading; else dash">
          <div class="big">{{ total() ?? 0 | currency : 'INR' }}</div>
        </ng-container>
      </mat-card>

      <mat-card>
        <h3>Top Categories</h3>
        <ng-container *ngIf="!loading; else dash">
          <div echarts [options]="pieOptions()" class="chart"></div>
        </ng-container>
      </mat-card>

      <mat-card class="span2">
        <h3>Trend (Last 6 Months)</h3>
        <ng-container *ngIf="!loading; else dash">
          <div echarts [options]="lineOptions()" class="chart"></div>
        </ng-container>
      </mat-card>
      <ng-template #dash>Loading…</ng-template>
    </div>
  `,
  styles: [
    `
      .grid {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .span2 {
        grid-column: span 2;
      }
      .big {
        font-size: 28px;
        font-weight: 600;
      }
      .chart {
        width: 100%;
        height: 280px;
      }
      @media (max-width: 768px) {
        .grid {
          grid-template-columns: 1fr;
        }
        .span2 {
          grid-column: auto;
        }
      }
    `,
  ],
})
export class DashboardPageComponent {
  loading = true;
  private svc = inject(ExpenseService);
  total = signal<number | null>(null);
  tops = signal<{ category: string; amount: number }[]>([]);
  points = signal<{ month: string; total: number }[]>([]);

  constructor() {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    let done = 0;
    const mark = () => {
      if (++done === 3) this.loading = false;
    };

    this.svc.summary(from, to).subscribe((r) => {
      this.total.set(r.total);
      mark();
    });
    this.svc.topCategories(month).subscribe((r) => {
      this.tops.set(r.items);
      mark();
    });
    this.svc.trend(6).subscribe((r) => {
      this.points.set(r.points);
      mark();
    });
  }

  pieOptions(): EChartsOption {
    const series: PieSeriesOption = {
      type: 'pie',
      radius: ['40%', '70%'],
      data: this.tops().map((t) => ({ name: t.category, value: t.amount })),
    };
    return {
      tooltip: { trigger: 'item' },
      series: [series],
    };
  }

  lineOptions(): EChartsOption {
    const x = this.points().map((p) => p.month);
    const y = this.points().map((p) => p.total);
    const series: LineSeriesOption = {
      type: 'line',
      data: y,
      smooth: true,
    };
    return {
      xAxis: { type: 'category', data: x },
      yAxis: { type: 'value' },
      tooltip: { trigger: 'axis' },
      series: [series],
    };
  }
}
