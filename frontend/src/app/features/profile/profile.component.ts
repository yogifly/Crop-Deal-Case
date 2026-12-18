import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { ToastService } from '../../core/services/toast.service';
import { BankDetailsDto, UserProfileDto } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="mb-4">
        <h3 class="fw-bold text-dark mb-1">User Profile</h3>
        <p class="text-muted small mb-0">Manage account information and registered bank details for transactions</p>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading profile details...</p>
        </div>
      } @else {
        <div class="row g-4">
          <!-- Account Details Card (Forest Emerald Theme) -->
          <div class="col-lg-5 col-md-6">
            <div class="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
              <div class="d-flex align-items-center gap-3 border-bottom pb-3 mb-4">
                <div class="profile-avatar bg-emerald-subtle text-emerald">
                  <i class="bi bi-person-fill fs-3"></i>
                </div>
                <div>
                  <h5 class="fw-bold text-dark mb-0">Account Details</h5>
                  <span class="text-muted small">Registered Profile Data</span>
                </div>
              </div>

              <div class="mb-3">
                <div class="text-muted small fw-bold text-uppercase mb-1">User ID</div>
                <div class="fw-semibold text-dark fs-6">#{{ profile()?.userId || profile()?.id || authService.userId() }}</div>
              </div>

              <div class="mb-3">
                <div class="text-muted small fw-bold text-uppercase mb-1">Email Address</div>
                <div class="fw-semibold text-dark fs-6">{{ profile()?.email }}</div>
              </div>

              <div class="mb-3">
                <div class="text-muted small fw-bold text-uppercase mb-1">Role</div>
                <div>
                  <span class="badge bg-secondary px-3 py-2 text-uppercase">
                    {{ profile()?.role }}
                  </span>
                </div>
              </div>

              <div class="mb-4">
                <div class="text-muted small fw-bold text-uppercase mb-1">Account Status</div>
                <div>
                  <span class="badge px-3 py-2" [ngClass]="profile()?.active ? 'badge-emerald' : 'bg-danger'">
                    {{ profile()?.active ? 'Active' : 'Suspended' }}
                  </span>
                </div>
              </div>

              <!-- Update Name Section -->
              <form (ngSubmit)="onUpdateName()" class="border-top pt-4 mt-auto" novalidate>
                <label class="form-label text-muted small fw-bold text-uppercase mb-2">Update Full Name</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-person"></i>
                  </span>
                  <input 
                    type="text" 
                    #editNameCtrl="ngModel"
                    class="form-control border-start-0" 
                    [class.is-invalid]="(editNameCtrl.invalid || !editName.trim()) && (editNameCtrl.touched || nameSubmitted())"
                    [(ngModel)]="editName" 
                    name="editName" 
                    required 
                    placeholder="Enter your name">
                  <button type="submit" class="btn btn-outline-emerald px-4" [disabled]="savingName()">
                    {{ savingName() ? 'Saving...' : 'Save' }}
                  </button>
                </div>
                @if ((editNameCtrl.invalid || !editName.trim()) && (editNameCtrl.touched || nameSubmitted())) {
                  <div class="field-error-text">
                    <i class="bi bi-exclamation-circle-fill"></i>
                    <span>Full name cannot be empty.</span>
                  </div>
                }
              </form>
            </div>
          </div>

          <!-- Bank Account Details Card (Warm Amber Accent) -->
          <div class="col-lg-7 col-md-6">
            <div class="card border-0 shadow-sm rounded-4 p-4 h-100 bg-white">
              <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
                <div class="d-flex align-items-center gap-3">
                  <div class="profile-avatar bg-amber-subtle text-amber">
                    <i class="bi bi-bank fs-4"></i>
                  </div>
                  <div>
                    <h5 class="fw-bold text-dark mb-0">Bank Account Details</h5>
                    <p class="text-muted small mb-0 mt-0.5">Required for payouts and payment settlements</p>
                  </div>
                </div>
                @if (hasBankDetails()) {
                  <span class="badge badge-emerald px-3 py-2">Saved</span>
                } @else {
                  <span class="badge badge-amber px-3 py-2">Missing</span>
                }
              </div>

              @if (!hasBankDetails()) {
                <div class="alert alert-warning small p-3 mb-4 rounded-3 d-flex align-items-center gap-2">
                  <i class="bi bi-exclamation-triangle-fill flex-shrink-0 fs-5 text-amber"></i>
                  <div>Please provide your bank details to enable buying and selling on CropDeal.</div>
                </div>
              }

              <form (ngSubmit)="onSaveBankDetails()" novalidate>
                <!-- Bank Account Number -->
                <div class="mb-4">
                  <label class="form-label fw-semibold text-dark small mb-1">
                    Bank Account Number <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text bg-light border-end-0 text-muted">
                      <i class="bi bi-credit-card-2-front"></i>
                    </span>
                    <input 
                      type="text" 
                      #bankAccCtrl="ngModel"
                      class="form-control border-start-0" 
                      [class.is-invalid]="(bankAccCtrl.invalid || !bankDetails.bankAccountNo.trim()) && (bankAccCtrl.touched || bankSubmitted())"
                      [(ngModel)]="bankDetails.bankAccountNo" 
                      name="bankAccountNo" 
                      required 
                      placeholder="e.g. 123456789012">
                  </div>
                  @if ((bankAccCtrl.invalid || !bankDetails.bankAccountNo.trim()) && (bankAccCtrl.touched || bankSubmitted())) {
                    <div class="field-error-text">
                      <i class="bi bi-exclamation-circle-fill"></i>
                      <span>Bank account number is required.</span>
                    </div>
                  }
                  <div class="form-text text-muted small">Your unique bank savings or current account number.</div>
                </div>

                <!-- Bank Name -->
                <div class="mb-4">
                  <label class="form-label fw-semibold text-dark small mb-1">
                    Bank Name <span class="text-danger">*</span>
                  </label>
                  <div class="input-group">
                    <span class="input-group-text bg-light border-end-0 text-muted">
                      <i class="bi bi-building"></i>
                    </span>
                    <input 
                      type="text" 
                      #bankNameCtrl="ngModel"
                      class="form-control border-start-0" 
                      [class.is-invalid]="(bankNameCtrl.invalid || !bankDetails.bankName.trim()) && (bankNameCtrl.touched || bankSubmitted())"
                      [(ngModel)]="bankDetails.bankName" 
                      name="bankName" 
                      required 
                      placeholder="e.g. State Bank of India, HDFC Bank">
                  </div>
                  @if ((bankNameCtrl.invalid || !bankDetails.bankName.trim()) && (bankNameCtrl.touched || bankSubmitted())) {
                    <div class="field-error-text">
                      <i class="bi bi-exclamation-circle-fill"></i>
                      <span>Bank name is required.</span>
                    </div>
                  }
                  <div class="form-text text-muted small">Name of the financial institution holding the account.</div>
                </div>

                <div class="pt-2">
                  <button 
                    type="submit" 
                    class="btn btn-emerald px-4 py-2.5 fw-semibold shadow-sm"
                    [disabled]="savingBank()">
                    <i class="bi bi-check2-circle me-1"></i>
                    {{ savingBank() ? 'Saving...' : 'Save Bank Details' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .profile-avatar {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .bg-amber-subtle {
      background-color: #fef3c7 !important;
    }
  `]
})
export class ProfileComponent implements OnInit {
  authService = inject(AuthService);
  private userService = inject(UserService);
  private toastService = inject(ToastService);

  profile = signal<UserProfileDto | null>(null);
  loading = signal(true);
  savingName = signal(false);
  savingBank = signal(false);
  nameSubmitted = signal(false);
  bankSubmitted = signal(false);

  editName = '';
  bankDetails: BankDetailsDto = {
    bankAccountNo: '',
    bankName: ''
  };

  ngOnInit() {
    this.loadProfile();
  }

  loadProfile() {
    const userId = this.authService.userId();
    if (!userId) return;

    this.loading.set(true);
    this.userService.getUserProfile(userId).subscribe({
      next: (data) => {
        this.profile.set(data);
        this.editName = data.name;
        this.bankDetails = {
          bankAccountNo: data.bankAccountNo || '',
          bankName: data.bankName || ''
        };
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load profile', err);
        this.loading.set(false);
      }
    });
  }

  hasBankDetails(): boolean {
    const p = this.profile();
    return !!(p && p.bankAccountNo && p.bankAccountNo.trim().length > 0 && p.bankName && p.bankName.trim().length > 0);
  }

  onUpdateName() {
    this.nameSubmitted.set(true);
    const userId = this.authService.userId();
    if (!userId || !this.editName.trim()) {
      this.toastService.error('Please enter your full name.');
      return;
    }

    this.savingName.set(true);
    this.userService.updateUserName(userId, this.editName.trim()).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.savingName.set(false);
        this.toastService.success('Name updated successfully!');
      },
      error: (err) => {
        this.savingName.set(false);
        this.toastService.error(err.error?.message || 'Failed to update name.');
      }
    });
  }

  onSaveBankDetails() {
    this.bankSubmitted.set(true);
    const userId = this.authService.userId();
    if (!userId) return;

    if (!this.bankDetails.bankAccountNo?.trim() || !this.bankDetails.bankName?.trim()) {
      this.toastService.error('Please enter both Bank Account Number and Bank Name.');
      return;
    }

    this.savingBank.set(true);
    this.userService.updateBankDetails(userId, {
      bankAccountNo: this.bankDetails.bankAccountNo.trim(),
      bankName: this.bankDetails.bankName.trim()
    }).subscribe({
      next: (updated) => {
        this.profile.set(updated);
        this.savingBank.set(false);
        this.toastService.success('Bank details saved successfully!');
      },
      error: (err) => {
        this.savingBank.set(false);
        this.toastService.error(err.error?.message || 'Failed to update bank details.');
      }
    });
  }
}
