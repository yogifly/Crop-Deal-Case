import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="card border-0 shadow-sm p-4 rounded-4 bg-white">
            <div class="text-center mb-4">
              <img 
                src="/loader.svg" 
                alt="CropDeal User Animation" 
                class="auth-animated-icon mb-2 mx-auto" />
              <h4 class="fw-bold text-dark mb-1">Create Account</h4>
              <p class="text-muted small mb-0">Join as a Farmer or Dealer</p>
            </div>

            @if (errorMessage()) {
              <div class="alert alert-danger small p-3 mb-4 rounded-3 d-flex align-items-center gap-2" role="alert">
                <i class="bi bi-exclamation-circle-fill flex-shrink-0"></i>
                <div>{{ errorMessage() }}</div>
              </div>
            }

            <form (ngSubmit)="onSubmit()" novalidate>
              <!-- Account Role (Farmer or Dealer only) -->
              <div class="mb-3">
                <label class="form-label">Account Role</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-person-badge"></i>
                  </span>
                  <select
                    class="form-select border-start-0"
                    #roleCtrl="ngModel"
                    [class.is-invalid]="roleCtrl.invalid && (roleCtrl.touched || submitted())"
                    [(ngModel)]="role"
                    name="role"
                    required>
                    <option value="FARMER">Farmer (Sell Produce)</option>
                    <option value="DEALER">Dealer (Buy Crops)</option>
                  </select>
                </div>
              </div>

              <!-- Full Name -->
              <div class="mb-3">
                <label for="name" class="form-label">Full Name</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-person"></i>
                  </span>
                  <input 
                    type="text" 
                    id="name" 
                    name="name" 
                    #nameCtrl="ngModel"
                    class="form-control border-start-0" 
                    [class.is-invalid]="(nameCtrl.invalid || !name.trim()) && (nameCtrl.touched || submitted())"
                    [(ngModel)]="name" 
                    required 
                    placeholder="e.g. Ramesh Kumar">
                </div>
                @if ((nameCtrl.invalid || !name.trim()) && (nameCtrl.touched || submitted())) {
                  <div class="field-error-text">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>Full name is required.</span>
                  </div>
                }
              </div>

              <!-- Email -->
              <div class="mb-3">
                <label for="email" class="form-label">Email Address</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-envelope"></i>
                  </span>
                  <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    #emailCtrl="ngModel"
                    class="form-control border-start-0" 
                    [class.is-invalid]="(emailCtrl.invalid || !email.trim()) && (emailCtrl.touched || submitted())"
                    [(ngModel)]="email" 
                    required 
                    email
                    placeholder="e.g. farmer@gmail.com">
                </div>
                @if ((emailCtrl.invalid || !email.trim()) && (emailCtrl.touched || submitted())) {
                  <div class="field-error-text">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>{{ !email.trim() ? 'Email address is required.' : 'Please enter a valid email address.' }}</span>
                  </div>
                }
              </div>

              <!-- Password -->
              <div class="mb-4">
                <label for="password" class="form-label">Password</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-lock"></i>
                  </span>
                  <input 
                    type="password" 
                    id="password" 
                    name="password" 
                    #passwordCtrl="ngModel"
                    class="form-control border-start-0" 
                    [class.is-invalid]="passwordCtrl.invalid && (passwordCtrl.touched || submitted())"
                    [(ngModel)]="password" 
                    required 
                    minlength="6"
                    placeholder="Create a strong password (min 6 chars)">
                </div>
                @if (passwordCtrl.invalid && (passwordCtrl.touched || submitted())) {
                  <div class="field-error-text">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>{{ !password ? 'Password is required.' : 'Password must be at least 6 characters.' }}</span>
                  </div>
                }
              </div>

              <button 
                type="submit" 
                class="btn btn-emerald w-100 py-2.5 fw-semibold shadow-sm"
                [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-1" role="status"></span>
                  Creating account...
                } @else {
                  <i class="bi bi-check2-circle me-1"></i>
                  Register
                }
              </button>
            </form>

            <div class="text-center mt-4 text-sm text-muted">
              Already have an account? 
              <a routerLink="/login" class="text-emerald fw-semibold text-decoration-none ms-1">
                Sign in here
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-animated-icon {
      width: 100px;
      height: 100px;
      object-fit: contain;
      display: block;
    }
  `]
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  role: 'FARMER' | 'DEALER' = 'FARMER';
  loading = signal(false);
  submitted = signal(false);
  errorMessage = signal<string | null>(null);

  onSubmit() {
    this.submitted.set(true);
    const trimmedEmail = this.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!this.name.trim() || !trimmedEmail || !emailPattern.test(trimmedEmail) || !this.password || this.password.length < 6) {
      this.errorMessage.set(null);
      return;
    }

    if (this.role !== 'FARMER' && this.role !== 'DEALER') {
      this.errorMessage.set('Invalid account role selected.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService.register({
      name: this.name.trim(),
      email: this.email.trim(),
      password: this.password,
      role: this.role
    }).subscribe({
      next: (user) => {
        this.loading.set(false);
        this.toastService.success(`Welcome to CropDeal, ${user.name}!`);
        if (user.role === 'FARMER') {
          this.router.navigate(['/farmer/crops']);
        } else {
          this.router.navigate(['/crops']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Registration failed. Please try again.');
      }
    });
  }
}
