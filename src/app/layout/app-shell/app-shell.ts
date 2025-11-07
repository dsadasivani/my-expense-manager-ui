import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatButtonModule,
    MatSnackBarModule,
  ],
  template: `
    <mat-sidenav-container class="root">
      <mat-sidenav #s mode="side" [opened]="true" class="side">
        <h3 class="logo">Expense Manager</h3>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" (click)="s.close()">Dashboard</a>
          <a mat-list-item routerLink="/expenses" (click)="s.close()">Expenses</a>
          <a mat-list-item routerLink="/categories" (click)="s.close()">Categories</a>
        </mat-nav-list>
        <div class="grow"></div>
        <button mat-button (click)="toggleTheme()">
          <mat-icon>brightness_6</mat-icon>&nbsp;Toggle theme
        </button>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar color="primary" class="toolbar">
          <button mat-icon-button (click)="s.toggle()" class="hide-desktop">
            <mat-icon>menu</mat-icon>
          </button>
          <span class="title">Expense Manager</span>
          <span class="spacer"></span>
          <a mat-button routerLink="/login"><mat-icon>person</mat-icon>&nbsp;Login</a>
        </mat-toolbar>

        <main class="content">
          <router-outlet />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .root {
        height: 100vh;
      }
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 10;
      }
      .title {
        font-weight: 600;
      }
      .content {
        padding: 16px;
      }
      .side {
        width: 240px;
        display: flex;
        flex-direction: column;
      }
      .grow {
        flex: 1;
      }
      .hide-desktop {
        display: none;
      }
      @media (max-width: 900px) {
        .hide-desktop {
          display: inline-flex;
        }
      }
      .logo {
        margin: 12px 16px;
      }
    `,
  ],
})
export class AppShellComponent {
  private mode = signal<'light' | 'dark'>('light');
  toggleTheme() {
    const next = this.mode() === 'light' ? 'dark' : 'light';
    document.body.classList.toggle('dark-theme', next === 'dark');
    this.mode.set(next);
  }
}
