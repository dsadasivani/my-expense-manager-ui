import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <div class="center">
      <mat-card class="card">
        <h2>Login</h2>
        <mat-form-field appearance="outline" class="full">
          <mat-label>Token (demo)</mat-label>
          <input matInput [(ngModel)]="token" placeholder="paste JWT or any string" />
        </mat-form-field>
        <button mat-flat-button color="primary" (click)="login()" [disabled]="!token">
          Continue
        </button>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .center {
        display: grid;
        place-items: center;
        height: calc(100vh - 64px);
      }
      .card {
        width: 360px;
      }
      .full {
        width: 100%;
      }
    `,
  ],
})
export class LoginPageComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  token = '';
  login() {
    this.auth.setToken(this.token);
    this.router.navigateByUrl('/dashboard');
  }
}
