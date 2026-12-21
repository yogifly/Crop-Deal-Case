import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CropService } from '../../../core/services/crop.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { CropResponse } from '../../../core/models/crop.model';
import { PaymentMethod, TransactionResponse } from '../../../core/models/transaction.model';
import { RazorpayModalComponent } from '../../../shared/components/razorpay-modal/razorpay-modal.component';

@Component({
  selector: 'app-crop-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, RazorpayModalComponent],
  template: `
    <div class="container py-4">
      <!-- Header -->
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">Crop Marketplace</h3>
          <p class="text-muted small mb-0">Browse fresh agricultural harvests listed directly by farmers</p>
        </div>

        @if (authService.hasRole(['FARMER'])) {
          <a routerLink="/farmer/crops" class="btn btn-emerald px-4 py-2 shadow-sm">
            <i class="bi bi-plus-circle"></i> Add My Crop
          </a>
        }
      </div>

      <!-- AI Smart Search + Filter Card -->
      <div class="card border-0 shadow-sm p-3 mb-4 bg-white rounded-3">
        <!-- Natural-Language AI Search Bar -->
        <div class="mb-3 pb-3 border-bottom">
          <div class="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-2">
            <span class="badge bg-emerald-subtle text-emerald fw-semibold px-2 py-1">
              <i class="bi bi-stars me-1"></i> AI Smart Search
            </span>
            <div class="d-flex flex-wrap gap-1 align-items-center">
              <span class="text-muted text-xxs me-1">Try:</span>
              @for (sample of aiSampleQueries; track sample) {
                <button
                  type="button"
                  class="btn btn-light btn-xxs border rounded-pill text-muted"
                  (click)="runSampleAiQuery(sample)">
                  {{ sample }}
                </button>
              }
            </div>
          </div>
          <div class="input-group">
            <span class="input-group-text bg-light border-end-0 text-emerald">
              <i class="bi bi-magic"></i>
            </span>
            <input
              type="text"
              class="form-control border-start-0"
              [(ngModel)]="aiQuery"
              (keyup.enter)="runAiSearch()"
              placeholder='Ask in plain English, e.g. "fresh grains under ₹5000 near Punjab"'>
            <button
              type="button"
              class="btn btn-emerald px-4"
              [disabled]="aiSearching() || !aiQuery.trim()"
              (click)="runAiSearch()">
              @if (aiSearching()) {
                <span class="spinner-border spinner-border-sm me-1" role="status"></span>
                Thinking...
              } @else {
                <i class="bi bi-stars me-1"></i> AI Search
              }
            </button>
          </div>
          @if (aiInterpretation()) {
            <div class="mt-2 d-flex align-items-center justify-content-between flex-wrap gap-2 bg-light rounded-2 px-3 py-2 border">
              <div class="small text-dark">
                <i class="bi bi-cpu text-emerald me-1"></i>
                <strong>{{ aiUsedLlm() ? 'Spring AI:' : 'Smart Filter:' }}</strong>
                <span class="text-muted ms-1">{{ aiInterpretation() }}</span>
              </div>
              <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none text-muted" (click)="resetFilter()">
                Clear AI filter
              </button>
            </div>
          }
        </div>

        <!-- Classic Search by Crop Name -->
        <div class="row g-2 align-items-center">
          <div class="col-md-9">
            <div class="input-group">
              <span class="input-group-text bg-light border-end-0 text-muted">
                <i class="bi bi-search"></i>
              </span>
              <input 
                type="text" 
                class="form-control border-start-0" 
                [(ngModel)]="searchName" 
                (ngModelChange)="onSearchInputChange()"
                (keyup.enter)="applyFilter()"
                placeholder="Search crop name (Wheat, Rice, Tomato)...">
            </div>
          </div>
          <div class="col-md-3 d-flex gap-2">
            <button class="btn btn-emerald flex-grow-1" (click)="applyFilter()">
              <i class="bi bi-funnel"></i> Search
            </button>
            <button class="btn btn-outline-secondary px-3" (click)="resetFilter()">
              Reset
            </button>
          </div>
        </div>
      </div>

      <!-- Dynamic Crop List -->
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading marketplace listings...</p>
        </div>
      } @else if (crops().length === 0) {
        <div class="card border-0 shadow-sm p-5 text-center bg-white rounded-4">
          <div class="mb-3 text-muted">
            <i class="bi bi-basket3 fs-1 text-emerald"></i>
          </div>
          <h5 class="fw-bold text-dark mb-1">No crops currently found</h5>
          <p class="text-muted small mb-3">Try adjusting your filters or check back shortly.</p>
          @if (authService.hasRole(['FARMER'])) {
            <div>
              <a routerLink="/farmer/crops" class="btn btn-emerald px-4">
                Publish a Crop Listing
              </a>
            </div>
          }
        </div>
      } @else {
        <div class="row g-4">
          @for (crop of crops(); track crop.cropId) {
            <div class="col-md-6 col-lg-4">
              <div class="card h-100 border-0 shadow-sm rounded-4 mat-elevated-hover p-4 d-flex flex-column justify-content-between bg-white">
                <div>
                  <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <span class="badge bg-light text-dark border mb-1">{{ crop.cropType }}</span>
                      <h5 class="fw-bold text-dark mb-0 fs-5">{{ crop.cropName }}</h5>
                    </div>
                    <!-- Status Chip: Forest Emerald for Available, Warm Amber for Reserved -->
                    <span class="badge"
                      [ngClass]="{
                        'badge-emerald': crop.status === 'AVAILABLE',
                        'badge-amber': crop.status === 'RESERVED',
                        'bg-secondary': crop.status === 'SOLD'
                      }">
                      {{ crop.status }}
                    </span>
                  </div>

                  <div class="mat-details-box p-3 rounded-3 mb-3">
                    <div class="d-flex justify-content-between small text-muted mb-1">
                      <span>Quantity Available:</span>
                      <strong class="text-dark">{{ crop.quantity }} units</strong>
                    </div>
                    <div class="d-flex justify-content-between small text-muted mb-1">
                      <span>Location:</span>
                      <strong class="text-dark"><i class="bi bi-geo-alt-fill text-danger me-1"></i>{{ crop.location }}</strong>
                    </div>
                    <div class="d-flex justify-content-between small text-muted">
                      <span>Farmer ID:</span>
                      <span class="badge bg-secondary">#{{ crop.farmerId }}</span>
                    </div>
                  </div>
                </div>

                <div class="border-top pt-3">
                  <div class="d-flex justify-content-between align-items-center">
                    <span class="text-muted text-xs text-uppercase fw-bold">Deal Price</span>
                    <!-- Warm Harvest Gold Deal Price -->
                    <span class="fw-bold text-amber fs-4">₹{{ crop.price }}</span>
                  </div>

                  <!-- Buy Button for Dealer -->
                  @if (crop.status === 'AVAILABLE' && authService.hasRole(['DEALER'])) {
                    <button class="btn btn-amber w-100 py-2 shadow-sm mt-3" (click)="openBuyModal(crop)">
                      <i class="bi bi-cart-check"></i> Buy Now
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Purchase Checkout Modal for Dealer -->
      @if (selectedCrop() && !showRazorpayGateway()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-cart4 me-1"></i> Purchase Checkout
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="closeBuyModal()"></button>
              </div>

              <div class="modal-body p-4">
                <!-- Order Summary -->
                <div class="card bg-light p-3 mb-3 border-0 rounded-3">
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted small">Crop Name:</span>
                    <strong class="text-dark">{{ selectedCrop()?.cropName }}</strong>
                  </div>
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted small">Quantity:</span>
                    <strong class="text-dark">{{ selectedCrop()?.quantity }} units</strong>
                  </div>
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted small">Farmer / Seller:</span>
                    <span class="badge bg-secondary">Farmer #{{ selectedCrop()?.farmerId }}</span>
                  </div>
                  <div class="d-flex justify-content-between border-top pt-2 mt-1">
                    <span class="text-dark fw-bold">Total Deal Amount:</span>
                    <span class="text-amber fw-bold fs-5">₹{{ selectedCrop()?.price }}</span>
                  </div>
                </div>

                <div class="mb-3">
                  <label class="form-label text-sm fw-semibold">Select Preferred Payment Gateway Method</label>
                  <select class="form-select" [(ngModel)]="paymentMethod">
                    <option value="UPI">UPI (Google Pay, PhonePe, Paytm, QR)</option>
                    <option value="CREDIT_CARD">Credit / Debit Card (Visa, MasterCard, RuPay)</option>
                    <option value="NET_BANKING">Net Banking (SBI, HDFC, ICICI, Axis)</option>
                  </select>
                </div>

                <div class="p-3 bg-light border rounded-3 mb-3 small text-muted">
                  <div class="d-flex align-items-center gap-2 text-dark fw-semibold mb-1">
                    <i class="bi bi-shield-check text-emerald"></i> Razorpay Payment Gateway Protected
                  </div>
                  Clicking proceed will securely launch the interactive Razorpay Payment Gateway with real-time bank simulation, automated dealer invoice generation, and farmer payout receipts.
                </div>

                @if (purchaseError()) {
                  <div class="alert alert-danger small p-3 mb-2 rounded-3">
                    <i class="bi bi-exclamation-triangle-fill me-1"></i>
                    {{ purchaseError() }}
                  </div>
                }
              </div>

              <div class="modal-footer px-4 py-3 bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="closeBuyModal()">Cancel</button>
                <button type="button" class="btn btn-amber btn-sm px-4 fw-semibold" (click)="confirmPurchase()" [disabled]="initiating()">
                  @if (initiating()) {
                    <span class="spinner-border spinner-border-sm me-1" role="status"></span> Opening Gateway...
                  } @else {
                    <i class="bi bi-lock-fill me-1"></i> Proceed to Pay ₹{{ selectedCrop()?.price }}
                  }
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Interactive Razorpay Checkout Gateway Modal -->
      @if (showRazorpayGateway() && initiatedTxn() && selectedCrop()) {
        <app-razorpay-modal
          [transaction]="initiatedTxn()!"
          [crop]="selectedCrop()!"
          (paymentSuccess)="onPaymentSuccess($event)"
          (paymentFailed)="onPaymentFailed($event)"
          (modalClosed)="onRazorpayClosed()">
        </app-razorpay-modal>
      }
    </div>
  `,
  styles: [`
    .bg-forest-emerald {
      background: linear-gradient(135deg, #14532d 0%, #15803d 100%);
    }
    .mat-details-box {
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .text-xxs {
      font-size: 0.72rem;
    }
    .btn-xxs {
      padding: 0.15rem 0.55rem;
      font-size: 0.72rem;
    }
  `]
})
export class CropListComponent implements OnInit {
  authService = inject(AuthService);
  private cropService = inject(CropService);
  private transactionService = inject(TransactionService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  crops = signal<CropResponse[]>([]);
  allCrops = signal<CropResponse[]>([]);
  loading = signal(true);
  searchName = '';

  // AI Smart Search state
  aiQuery = '';
  aiSearching = signal(false);
  aiInterpretation = signal<string | null>(null);
  aiUsedLlm = signal(false);
  aiSampleQueries = [
    'fresh grains under ₹5000 near Punjab',
    'cheapest available rice',
    'pulses under ₹2000'
  ];

  // Purchase modal state
  selectedCrop = signal<CropResponse | null>(null);
  paymentMethod: PaymentMethod = 'UPI';
  initiating = signal(false);
  purchaseError = signal<string | null>(null);
  initiatedTxn = signal<TransactionResponse | null>(null);
  showRazorpayGateway = signal(false);

  ngOnInit() {
    this.loadCrops();
  }

  private sortByAvailability(list: CropResponse[]): CropResponse[] {
    const rank = (status?: string): number => {
      if (status === 'AVAILABLE') return 0;
      if (status === 'RESERVED') return 1;
      if (status === 'SOLD') return 2;
      return 3;
    };
    return [...list].sort((a, b) => rank(a.status) - rank(b.status));
  }

  loadCrops() {
    this.loading.set(true);
    this.cropService.getAllCrops().subscribe({
      next: (data) => {
        const sorted = this.sortByAvailability(data || []);
        this.allCrops.set(sorted);
        this.crops.set(sorted);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load crops', err);
        this.loading.set(false);
      }
    });
  }

  onSearchInputChange() {
    this.filterLocal();
  }

  filterLocal() {
    const nameTerm = (this.searchName || '').trim().toLowerCase();

    if (!nameTerm) {
      this.crops.set(this.allCrops());
      return;
    }

    const filtered = this.allCrops().filter(crop =>
      (crop.cropName && crop.cropName.toLowerCase().includes(nameTerm)) ||
      (crop.cropType && crop.cropType.toLowerCase().includes(nameTerm))
    );

    this.crops.set(this.sortByAvailability(filtered));
  }

  applyFilter() {
    this.filterLocal();
    this.cropService.searchCrops(this.searchName).subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.crops.set(this.sortByAvailability(data));
        } else {
          this.filterLocal();
        }
      },
      error: () => {
        this.filterLocal();
      }
    });
  }

  resetFilter() {
    this.searchName = '';
    this.aiQuery = '';
    this.aiInterpretation.set(null);
    this.aiUsedLlm.set(false);
    this.crops.set(this.allCrops());
    this.loadCrops();
  }

  runSampleAiQuery(sample: string) {
    this.aiQuery = sample;
    this.runAiSearch();
  }

  runAiSearch() {
    const q = this.aiQuery.trim();
    if (!q) return;

    this.aiSearching.set(true);
    this.cropService.aiSearchCrops(q).subscribe({
      next: (res) => {
        this.aiSearching.set(false);
        this.aiInterpretation.set(res.interpretation);
        this.aiUsedLlm.set(res.aiUsed);
        this.crops.set(this.sortByAvailability(res.crops || []));
      },
      error: (err) => {
        this.aiSearching.set(false);
        this.toastService.error(err.error?.message || 'AI search service is temporarily unavailable.');
      }
    });
  }

  openBuyModal(crop: CropResponse) {
    this.selectedCrop.set(crop);
    this.paymentMethod = 'UPI';
    this.purchaseError.set(null);
    this.initiatedTxn.set(null);
    this.showRazorpayGateway.set(false);
  }

  closeBuyModal() {
    this.selectedCrop.set(null);
    this.initiatedTxn.set(null);
    this.purchaseError.set(null);
    this.showRazorpayGateway.set(false);
  }

  confirmPurchase() {
    const crop = this.selectedCrop();
    if (!crop) return;

    this.initiating.set(true);
    this.purchaseError.set(null);

    this.transactionService.initiateTransaction({
      cropId: crop.cropId,
      paymentMethod: this.paymentMethod
    }).subscribe({
      next: (txn) => {
        this.initiating.set(false);
        if (txn.status === 'FAILED') {
          this.purchaseError.set(txn.failureReason || 'Transaction initiation failed. Ensure both dealer and farmer have bank details added in their profiles.');
        } else {
          this.initiatedTxn.set(txn);
          this.showRazorpayGateway.set(true);
          this.toastService.info('Opening Razorpay Payment Gateway...');
        }
      },
      error: (err) => {
        this.initiating.set(false);
        this.purchaseError.set(err.error?.message || 'Failed to initiate transaction.');
      }
    });
  }

  onPaymentSuccess(updatedTxn: TransactionResponse) {
    this.loadCrops();
  }

  onPaymentFailed(updatedTxn: TransactionResponse) {
    this.loadCrops();
  }

  onRazorpayClosed() {
    this.showRazorpayGateway.set(false);
    this.selectedCrop.set(null);
    this.initiatedTxn.set(null);
    this.loadCrops();
  }
}
