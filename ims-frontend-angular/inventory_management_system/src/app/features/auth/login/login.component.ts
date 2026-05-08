import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card animate-fade-in">
        <div class="auth-header">
          <div class="logo-circle">IMS</div>
          <h1>Welcome Back</h1>
          <p>Enter your credentials to access your account</p>
        </div>
        
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" formControlName="email" placeholder="name@company.com" 
                   [class.error]="isFieldInvalid('email')">
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" formControlName="password" placeholder="••••••••"
                   [class.error]="isFieldInvalid('password')">
          </div>
          
          <button type="submit" class="btn btn-primary w-full" [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
          
          <div class="auth-footer">
            <span>Don't have an account?</span>
            <a routerLink="/register">Register</a>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrapper {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
      padding: 1.5rem;
    }

    .auth-card {
      background: white;
      padding: 3rem;
      border-radius: 24px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      width: 100%;
      max-width: 450px;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2.5rem;
    }

    .logo-circle {
      width: 60px;
      height: 60px;
      background: var(--primary-color);
      color: white;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.25rem;
      margin: 0 auto 1.5rem;
      box-shadow: 0 10px 15px rgba(99, 102, 241, 0.3);
    }

    h1 {
      font-size: 1.875rem;
      margin-bottom: 0.5rem;
      color: var(--text-main);
    }

    .auth-header p {
      color: var(--text-muted);
      font-size: 0.95rem;
    }

    .w-full { width: 100%; }

    .auth-footer {
      margin-top: 2rem;
      text-align: center;
      font-size: 0.875rem;
      color: var(--text-muted);
    }

    .auth-footer a {
      color: var(--primary-color);
      font-weight: 600;
      text-decoration: none;
      margin-left: 0.5rem;
    }

    .error { border-color: var(--danger) !important; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = false;

  onSubmit() {
    if (this.loginForm.valid) {
      this.loading = true;
      this.authService.login(this.loginForm.value).subscribe({
        next: (res) => {
          if (res.success && res.token) {
            this.router.navigate(['/dashboard']);
          } else {
            this.loading = false;
            this.notificationService.showError(res.message || 'Login failed');
          }
        },
        error: (err) => {
          this.loading = false;
          this.notificationService.showError('Login failed: ' + (err.error?.message || 'Check your credentials'));
        }
      });
    }
  }

  isFieldInvalid(field: string) {
    const control = this.loginForm.get(field);
    return control ? control.invalid && control.touched : false;
  }
}
