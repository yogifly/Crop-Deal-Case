import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mat-snackbar-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="mat-snackbar mat-snackbar-{{ toast.type }}" role="alert">
          <div class="d-flex align-items-center gap-2">
            @if (toast.type === 'success') {
              <i class="bi bi-check-circle-fill text-emerald fs-5"></i>
            } @else if (toast.type === 'danger') {
              <i class="bi bi-exclamation-octagon-fill text-danger fs-5"></i>
            } @else if (toast.type === 'warning') {
              <i class="bi bi-exclamation-triangle-fill text-amber fs-5"></i>
            } @else {
              <i class="bi bi-info-circle-fill text-primary fs-5"></i>
            }
            <span class="mat-snackbar-text">{{ toast.text }}</span>
          </div>
          <button 
            type="button" 
            class="btn-close btn-close-sm ms-2" 
            aria-label="Close" 
            (click)="toastService.remove(toast.id)">
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .mat-snackbar-container {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: 1090;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 400px;
      width: 100%;
      pointer-events: none;
    }
    .mat-snackbar {
      background: #ffffff;
      color: #1e293b;
      padding: 0.75rem 1rem;
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12), 0 4px 10px rgba(0, 0, 0, 0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid #e2e8f0;
      pointer-events: auto;
      animation: slideUp 0.25s ease-out;
    }
    .mat-snackbar-success {
      border-left: 4px solid #15803d;
    }
    .mat-snackbar-danger {
      border-left: 4px solid #dc2626;
    }
    .mat-snackbar-warning {
      border-left: 4px solid #d97706;
    }
    .mat-snackbar-info {
      border-left: 4px solid #2563eb;
    }
    .mat-snackbar-text {
      font-size: 0.875rem;
      font-weight: 500;
    }
    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(12px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class ToastComponent {
  toastService = inject(ToastService);
}
