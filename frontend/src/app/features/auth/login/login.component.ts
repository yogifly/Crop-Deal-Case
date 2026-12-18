import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-6 col-lg-4">
          <div class="card border-0 shadow-sm p-4 rounded-4 bg-white">
            <div class="text-center mb-4">
              <img 
                src="/loader.svg" 
                alt="CropDeal User Animation" 
                class="auth-animated-icon mb-2 mx-auto" />
              <h4 class="fw-bold text-dark mb-1">User Login</h4>
              <p class="text-muted small mb-0">Farmer, Dealer, or Platform Admin</p>
            </div>

            @if (errorMessage()) {
              <div class="alert alert-danger small p-3 mb-4 rounded-3 d-flex align-items-center gap-2" role="alert">
                <i class="bi bi-exclamation-circle-fill flex-shrink-0"></i>
                <div>{{ errorMessage() }}</div>
              </div>
            }

            <form (ngSubmit)="onSubmit()" novalidate>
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
                    placeholder="e.g. farmer1@gmail.com">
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
                    placeholder="Enter your password">
                </div>
                @if (passwordCtrl.invalid && (passwordCtrl.touched || submitted())) {
                  <div class="field-error-text">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>Password is required.</span>
                  </div>
                }
              </div>

              <button 
                type="submit" 
                class="btn btn-emerald w-100 py-2.5 fw-semibold shadow-sm"
                [disabled]="loading()">
                @if (loading()) {
                  <span class="spinner-border spinner-border-sm me-1" role="status"></span>
                  Signing in...
                } @else {
                  <i class="bi bi-box-arrow-in-right me-1"></i>
                  Sign In
                }
              </button>
            </form>

            <div class="text-center mt-4 text-sm text-muted">
              Don't have an account? 
              <a routerLink="/register" class="text-emerald fw-semibold text-decoration-none ms-1">
                Register here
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
export class LoginComponent {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  loading = signal(false);
  submitted = signal(false);
  errorMessage = signal<string | null>(null);

  onSubmit() {
    this.submitted.set(true);
    const trimmedEmail = this.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailPattern.test(trimmedEmail) || !this.password) {
      this.errorMessage.set(null);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (user) => {
        this.loading.set(false);
        this.toastService.success(`Welcome, ${user.name}!`);

        const returnUrl = this.route.snapshot.queryParams['returnUrl'];
        if (returnUrl) {
          this.router.navigateByUrl(returnUrl);
        } else if (user.role === 'ADMIN') {
          this.router.navigate(['/admin/users']);
        } else if (user.role === 'FARMER') {
          this.router.navigate(['/farmer/crops']);
        } else {
          this.router.navigate(['/crops']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err.error?.message || 'Login failed. Please check your credentials.');
      }
    });
  }
}
