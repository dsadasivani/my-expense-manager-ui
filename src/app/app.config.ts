import {
  ApplicationConfig,
  importProvidersFrom,
  provideZoneChangeDetection,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { retryInterceptor } from './core/interceptors/retry.interceptor';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { provideEcharts } from 'ngx-echarts';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
    // Enable fetch() API for HttpClient and register interceptors
    provideHttpClient(
      withFetch(),
      withInterceptors([retryInterceptor, authInterceptor, errorInterceptor])
    ),
    // Ensure snackbar service is available even before the AppShell loads
    importProvidersFrom(MatSnackBarModule),
    provideEcharts(),
  ],
};
