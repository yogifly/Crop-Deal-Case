import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-forest-emerald shadow-sm sticky-top">
      <div class="container">
        <!-- Brand -->
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold text-white fs-5" routerLink="/">
          <img src="/agriculture.png" alt="CropDeal Logo" class="brand-icon rounded-circle" style="width: 32px; height: 32px; object-fit: contain; background: rgba(255, 255, 255, 0.2); padding: 2px;" />
          <span>CropDeal</span>
        </a>

        <!-- Material Navigation Links -->
        <div class="collapse navbar-collapse show" id="navContent">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-1 ms-lg-3">
            <li class="nav-item">
              <a class="nav-link mat-nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
                Home
              </a>
            </li>

            <li class="nav-item">
              <a class="nav-link mat-nav-link" routerLink="/crops" routerLinkActive="active">
                Marketplace
              </a>
            </li>

            @if (authService.isLoggedIn()) {
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/assistant" routerLinkActive="active">
                  <i class="bi bi-stars me-1"></i>Policy AI
                </a>
              </li>
            }

            <!-- Farmer Menu -->
            @if (authService.hasRole(['FARMER'])) {
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/farmer/crops" routerLinkActive="active">
                  My Crops
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/farmer/sales" routerLinkActive="active">
                  Sales Receipts
                </a>
              </li>
            }

            <!-- Dealer Menu -->
            @if (authService.hasRole(['DEALER'])) {
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/dealer/orders" routerLinkActive="active">
                  My Orders &amp; Invoices
                </a>
              </li>
            }

            <!-- Admin Menu -->
            @if (authService.hasRole(['ADMIN'])) {
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/admin/users" routerLinkActive="active">
                  Users
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link mat-nav-link" routerLink="/admin/reports" routerLinkActive="active">
                  Platform Reports
                </a>
              </li>
            }
          </ul>

          <!-- User Action Area -->
          <div class="d-flex align-items-center gap-2">
            @if (authService.isLoggedIn()) {
              <!-- User Profile Chip with Warm Amber Role Badge -->
              <a routerLink="/profile" class="mat-user-chip text-decoration-none">
                <i class="bi bi-person-circle"></i>
                <span class="user-name">{{ authService.userName() }}</span>
                <span class="role-badge">{{ authService.userRole() }}</span>
              </a>

              <button class="btn btn-outline-light btn-sm px-3" (click)="authService.logout()" title="Sign out">
                <i class="bi bi-box-arrow-right"></i>
                Logout
              </button>
            } @else {
              <a class="btn btn-outline-light btn-sm px-3" routerLink="/login">
                Sign In
              </a>
              <!-- Combination Warm Harvest Gold Register Button -->
              <a class="btn btn-amber btn-sm px-3 fw-semibold shadow-sm" routerLink="/register">
                Register
              </a>
            }
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .bg-forest-emerald {
      background: linear-gradient(135deg, #14532d 0%, #15803d 60%, #166534 100%);
      box-shadow: 0 2px 8px rgba(20, 83, 45, 0.25);
    }
    .brand-icon {
      width: 32px;
      height: 32px;
      background: rgba(255, 255, 255, 0.15);
      border-radius: 50%;
      font-size: 1.1rem;
    }
    .mat-nav-link {
      color: rgba(255, 255, 255, 0.88) !important;
      font-weight: 500;
      font-size: 0.875rem;
      padding: 0.45rem 0.95rem !important;
      border-radius: 9999px;
      transition: all 0.2s ease;
    }
    .mat-nav-link:hover {
      color: #ffffff !important;
      background: rgba(255, 255, 255, 0.15);
    }
    .mat-nav-link.active {
      color: #14532d !important;
      background: #ffffff !important;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
    }
    .mat-user-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(255, 255, 255, 0.15);
      color: #ffffff;
      padding: 0.35rem 0.85rem;
      border-radius: 9999px;
      font-size: 0.8125rem;
      transition: background 0.2s ease;
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    .mat-user-chip:hover {
      background: rgba(255, 255, 255, 0.25);
      color: #ffffff;
    }
    .role-badge {
      font-size: 0.675rem;
      font-weight: 700;
      background: #d97706;
      color: #ffffff;
      padding: 0.15rem 0.45rem;
      border-radius: 9999px;
      letter-spacing: 0.5px;
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
}
