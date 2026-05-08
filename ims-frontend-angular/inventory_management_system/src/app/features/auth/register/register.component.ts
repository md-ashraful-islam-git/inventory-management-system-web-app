import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrapper">
      <div class="auth-card animate-fade-in">
        <div class="auth-header">
          <div class="logo-circle">IMS</div>
          <h1>Create Account</h1>
          <p>Join us to start managing your inventory</p>
        </div>
        
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="name">Full Name</label>
            <input type="text" id="name" formControlName="name" placeholder="John Doe">
          </div>

          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" formControlName="email" placeholder="name@company.com">
          </div>

          <div class="form-group">
            <label for="phoneNumber">Phone Number</label>
            <input type="text" id="phoneNumber" formControlName="phoneNumber" placeholder="+1 (555) 000-0000">
          </div>
          
          <div class="form-group">
            <label for="password">Password</label>
            <input type="password" id="password" formControlName="password" placeholder="••••••••">
          </div>
          
          <button type="submit" class="btn btn-primary w-full" [disabled]="loading">
            {{ loading ? 'Creating account...' : 'Register' }}
          </button>
          
          <div class="auth-footer">
            <span>Already have an account?</span>
            <a routerLink="/login">Sign In</a>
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
      background: linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%);
      padding: 1.5rem;
    }

    .auth-card {
      background: white;
      padding: 3rem;
      border-radius: 24px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      width: 100%;
      max-width: 480px;
    }

    .auth-header {
      text-align: center;
      margin-bottom: 2.5rem;
    }

    .logo-circle {
      width: 60px;
      height: 60px;
      background: var(--secondary-color);
      color: white;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1.25rem;
      margin: 0 auto 1.5rem;
    }

    h1 { font-size: 1.875rem; margin-bottom: 0.5rem; }
    .w-full { width: 100%; }
    .auth-footer { margin-top: 2rem; text-align: center; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--secondary-color); font-weight: 600; text-decoration: none; margin-left: 0.5rem; }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notificationService = inject(NotificationService);

  registerForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phoneNumber: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  loading = false;

  onSubmit() {
    if (this.registerForm.valid) {
      this.loading = true;
      this.authService.register(this.registerForm.value).subscribe({
        next: (res) => {
          if (res.success) {
            this.notificationService.showSuccess('Registration successful! Please login.');
            this.router.navigate(['/login']);
          } else {
            this.loading = false;
            this.notificationService.showError(res.message || 'Registration failed');
          }
        },
        error: (err) => {
          this.loading = false;
          this.notificationService.showError('Registration failed: ' + (err.error?.message || 'Email might be already in use'));
        }
      });
    }
  }
}
