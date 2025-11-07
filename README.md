# Expense Manager – Frontend (Angular)

A responsive Angular + Material UI application for tracking personal expenses with rich dashboards (ECharts) and seamless integration with the Spring Boot API.

---

## ✨ Features

- Add, edit, delete expenses with categories, tags, notes, and attachments (optional)
- Dashboard with totals, trends, and category breakdowns (ECharts)
- Smart filters (date range, category, min/max)
- Client-side form validation and async API validation
- Environment-based API configuration

---

## 🧱 Tech Stack

- **Angular** 18+ (standalone components)
- **Angular Material**
- **ngx-echarts** (Apache ECharts)
- **RxJS**, **Zod** (optional) for runtime validation
- **Vite**/**Angular CLI** dev server

---

## 📦 Prerequisites

- Node.js 20+ (LTS recommended)
- PNPM 9+ (or NPM/Yarn)

---

## 🚀 Getting Started

```bash
# from /frontend
pnpm install           # or: npm ci
pnpm start             # or: npm run start
```

By default the app expects the API at `http://localhost:8080`. You can change this in the environment files.

---

## 🔧 Configuration

### Environment files

`src/environments/environment.ts`
`src/environments/environment.prod.ts`

Example:

```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api',
};
```

### CORS

Ensure the backend allows the frontend origin (see backend README CORS section).

---

## 📊 ECharts Setup (ngx-echarts)

If you see the Angular DI error `NG0201: No provider found for InjectionToken NGX_ECHARTS_CONFIG`, register the provider once at the app bootstrap:

```ts
// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideEcharts } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes), provideHttpClient(), provideEcharts(echarts)],
});
```

Then use the directive:

```html
<div echarts [options]="chartOptions" class="h-72 w-full"></div>
```

---

## 🧪 Scripts

```json
{
  "scripts": {
    "start": "ng serve --port 4200",
    "build": "ng build",
    "preview": "ng serve --configuration production",
    "lint": "ng lint",
    "test": "ng test --watch=false",
    "format": "prettier --write \"src/**/*.{ts,html,scss}\""
  }
}
```

---

## 🧩 API Models (client-side)

```ts
export interface ExpenseDto {
  id?: string;
  description: string;
  amount: number;
  currency: 'INR' | 'USD' | 'EUR';
  occurredOn: string; // ISO date (YYYY-MM-DD)
  category?: string;
  tags?: string[];
  notes?: string;
}
```

---

## 🧭 Project Structure

```
src/
  app/
    core/
    features/
      dashboard/
      expenses/
    shared/
  assets/
  environments/
```

---

## 🐞 Troubleshooting

- Blank dashboard / DI error for ngx-echarts: ensure `provideEcharts(echarts)` is added exactly once in `main.ts`.
- CORS errors: update backend CORS to allow `http://localhost:4200`.
- Stuck loading: check `authMatchGuard` if present.

---

## 🧱 Build & Deploy

```bash
pnpm build
# Output in dist/
```

Set `environment.prod.ts` `apiBaseUrl` to your backend URL.
