import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TransactionService } from '../../core/services/transaction.service';
import { ReportingService } from '../../core/services/reporting.service';
import { ToastService } from '../../core/services/toast.service';
import { Receipt } from '../../core/models/reporting.model';

@Component({
  selector: 'app-farmer-sales',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">Sales &amp; Payout Receipts</h3>
          <p class="text-muted small mb-0">Monitor completed crop sales and view official payment settlement receipts</p>
        </div>

        <a routerLink="/farmer/crops" class="btn btn-outline-emerald px-4 py-2">
          <i class="bi bi-flower2"></i> My Crops
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading sales receipts...</p>
        </div>
      } @else if (receipts().length === 0) {
        <div class="card border-0 shadow-sm p-5 text-center bg-white rounded-4">
          <div class="mb-3">
            <i class="bi bi-wallet2 fs-1 text-emerald"></i>
          </div>
          <h5 class="fw-bold text-dark mb-1">No completed sales recorded yet</h5>
          <p class="text-muted small mb-0">
            Receipts are generated only for successfully completed transactions. When dealers purchase your crops, your payment settlement receipts will appear here.
          </p>
        </div>
      } @else {
        <!-- Search & Control Header -->
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
          <div class="card-header bg-white py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div class="d-flex align-items-center gap-2">
              <span class="badge badge-emerald py-2 px-3 fs-6">
                <i class="bi bi-check-circle-fill me-1"></i> Completed Sales: {{ receipts().length }}
              </span>
            </div>

            <div style="min-width: 280px;">
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light border-end-0 text-muted">
                  <i class="bi bi-search"></i>
                </span>
                <input
                  type="text"
                  class="form-control border-start-0"
                  [ngModel]="searchTerm()"
                  (ngModelChange)="onSearchChange($event)"
                  placeholder="Search crop, dealer, or receipt ID...">
              </div>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Receipt ID</th>
                  <th>Txn ID</th>
                  <th>Crop Item</th>
                  <th>Buyer (Dealer)</th>
                  <th>Amount (₹)</th>
                  <th>Settlement Date</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @if (filteredReceipts().length === 0) {
                  <tr>
                    <td colspan="8" class="text-center text-muted py-5">
                      No receipts matched your search query.
                    </td>
                  </tr>
                }
                @for (rcp of paginatedReceipts(); track rcp.receiptId) {
                  <tr>
                    <td><span class="badge bg-secondary">#{{ rcp.receiptId }}</span></td>
                    <td><span class="badge bg-light text-dark border">#{{ rcp.transactionId }}</span></td>
                    <td>
                      <div class="d-inline-flex align-items-center gap-2">
                        <span class="fw-bold text-dark">{{ rcp.cropName || 'Crop #' + rcp.cropId }}</span>
                        @if (rcp.cropType) {
                          <span class="crop-type-chip">{{ rcp.cropType }}</span>
                        }
                      </div>
                    </td>
                    <td>
                      <span class="fw-semibold text-dark">{{ rcp.dealerName || 'Dealer #' + (rcp.dealerId || '-') }}</span>
                    </td>
                    <td class="fw-bold text-amber fs-6">₹{{ rcp.amount }}</td>
                    <td class="text-muted small">{{ formatDate(rcp.date) }}</td>
                    <td>
                      <span class="badge badge-emerald">
                        <i class="bi bi-check2-circle me-1"></i> SETTLED
                      </span>
                    </td>
                    <td class="text-end">
                      <button class="btn btn-outline-emerald btn-sm px-3" (click)="viewReceipt(rcp)">
                        <i class="bi bi-receipt-cutoff"></i> View Receipt
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination Footer -->
          @if (filteredReceipts().length > 0) {
            <div class="card-footer bg-white border-top py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div class="text-muted small">
                Showing <span class="fw-semibold text-dark">{{ startIndex() + 1 }}</span>
                to <span class="fw-semibold text-dark">{{ endIndex() }}</span>
                of <span class="fw-semibold text-dark">{{ filteredReceipts().length }}</span> receipts
              </div>

              <div class="d-flex align-items-center gap-2">
                <label class="text-muted small mb-0 d-none d-sm-inline">Rows:</label>
                <select class="form-select form-select-sm page-size-select" [value]="pageSize()" (change)="onPageSizeChange($event)">
                  <option [value]="5">5</option>
                  <option [value]="10">10</option>
                  <option [value]="20">20</option>
                </select>

                <div class="btn-group btn-group-sm">
                  <button class="btn btn-outline-secondary" [disabled]="currentPage() === 1" (click)="prevPage()">
                    <i class="bi bi-chevron-left"></i>
                  </button>

                  @for (p of pageNumbers(); track p) {
                    <button
                      class="btn"
                      [class.btn-emerald]="currentPage() === p"
                      [class.btn-outline-secondary]="currentPage() !== p"
                      (click)="goToPage(p)">
                      {{ p }}
                    </button>
                  }

                  <button class="btn btn-outline-secondary" [disabled]="currentPage() === totalPages()" (click)="nextPage()">
                    <i class="bi bi-chevron-right"></i>
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Material Receipt Modal -->
      @if (selectedReceipt()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-receipt me-1"></i> Payment Settlement Receipt
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="selectedReceipt.set(null)"></button>
              </div>

              <div class="modal-body p-4">
                <div class="card p-3 bg-light border rounded-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <div>
                      <h6 class="fw-bold text-emerald mb-0">CropDeal Settlement</h6>
                      <span class="text-muted small">Receipt #{{ selectedReceipt()?.receiptId }}</span>
                    </div>
                    <span class="badge badge-emerald">SETTLED</span>
                  </div>

                  <div class="row g-3 small">
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Farmer (Beneficiary)</div>
                      <div class="fw-semibold text-dark">{{ selectedReceipt()?.farmerName || 'Farmer #' + selectedReceipt()?.farmerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Dealer (Purchaser)</div>
                      <div class="fw-semibold text-dark">{{ selectedReceipt()?.dealerName || 'Dealer #' + selectedReceipt()?.dealerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Crop Sold</div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="fw-semibold text-dark">{{ selectedReceipt()?.cropName || 'Crop #' + selectedReceipt()?.cropId }}</span>
                        @if (selectedReceipt()?.cropType) {
                          <span class="crop-type-chip">{{ selectedReceipt()?.cropType }}</span>
                        }
                      </div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Settlement Date</div>
                      <div class="text-dark">{{ formatDate(selectedReceipt()?.date) }}</div>
                    </div>
                  </div>

                  <div class="border-top pt-3 mt-3 d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-dark">Payout Credited:</span>
                    <span class="fw-bold text-amber fs-5">₹{{ selectedReceipt()?.amount }}</span>
                  </div>
                </div>
              </div>

              <div class="modal-footer px-4 py-3 bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="selectedReceipt.set(null)">Close</button>
                <button type="button" class="btn btn-outline-dark btn-sm px-3" (click)="printReceipt()">
                  <i class="bi bi-printer me-1"></i> Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .bg-forest-emerald {
      background: linear-gradient(135deg, #14532d 0%, #15803d 100%);
    }
  `]
})
export class FarmerSalesComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private reportingService = inject(ReportingService);
  private toastService = inject(ToastService);

  receipts = signal<Receipt[]>([]);
  loading = signal(true);
  selectedReceipt = signal<Receipt | null>(null);

  // Pagination & Filtering Signals
  searchTerm = signal('');
  pageSize = signal(5);
  currentPage = signal(1);

  private parseTimestamp(dateVal: any): number {
    if (!dateVal) return 0;
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour = 0, minute = 0, second = 0] = dateVal;
      return new Date(year, month - 1, day, hour, minute, second).getTime();
    }
    try {
      const dt = new Date(dateVal);
      return isNaN(dt.getTime()) ? 0 : dt.getTime();
    } catch {
      return 0;
    }
  }

  filteredReceipts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    let list = [...this.receipts()];

    // Reverse order: new ones to the first page, oldest to the end
    list.sort((a, b) => {
      const timeDiff = this.parseTimestamp(b.date) - this.parseTimestamp(a.date);
      if (timeDiff !== 0) return timeDiff;
      const idB = Number(b.receiptId ?? b.transactionId ?? 0);
      const idA = Number(a.receiptId ?? a.transactionId ?? 0);
      return idB - idA;
    });

    if (!term) return list;
    return list.filter(r =>
      (r.cropName && r.cropName.toLowerCase().includes(term)) ||
      (r.dealerName && r.dealerName.toLowerCase().includes(term)) ||
      (r.receiptId != null && String(r.receiptId).includes(term)) ||
      (r.transactionId != null && String(r.transactionId).includes(term))
    );
  });

  totalPages = computed(() => {
    const total = Math.ceil(this.filteredReceipts().length / this.pageSize());
    return total > 0 ? total : 1;
  });

  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize());

  endIndex = computed(() => {
    return Math.min(this.startIndex() + this.pageSize(), this.filteredReceipts().length);
  });

  paginatedReceipts = computed(() => {
    return this.filteredReceipts().slice(this.startIndex(), this.endIndex());
  });

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const maxPages = 5;
    let start = Math.max(1, current - 2);
    let end = Math.min(total, start + maxPages - 1);
    if (end - start < maxPages - 1) {
      start = Math.max(1, end - maxPages + 1);
    }
    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  });

  ngOnInit() {
    this.loadSalesReceipts();
  }

  loadSalesReceipts() {
    this.loading.set(true);
    // 1. First fetch directly from reportingService receipts endpoint
    this.reportingService.getFarmerReceipts().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.receipts.set(data);
          this.loading.set(false);
        } else {
          // Fallback to successful transactions only
          this.loadFromSuccessfulTransactions();
        }
      },
      error: () => {
        // Fallback to successful transactions only
        this.loadFromSuccessfulTransactions();
      }
    });
  }

  private loadFromSuccessfulTransactions() {
    this.transactionService.getFarmerTransactions().subscribe({
      next: (txns) => {
        // Exclude failed or initiated transactions; receipts exist only for SUCCESS
        const successTxns = (txns || []).filter(t => t.status === 'SUCCESS');
        const mapped: Receipt[] = successTxns.map(t => ({
          receiptId: t.transactionId,
          transactionId: t.transactionId,
          cropId: t.cropId,
          dealerId: t.dealerId,
          farmerId: t.farmerId,
          amount: t.amount,
          date: new Date().toISOString()
        }));
        this.receipts.set(mapped);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load farmer transactions', err);
        this.receipts.set([]);
        this.loading.set(false);
      }
    });
  }

  onSearchChange(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
  }

  onPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.pageSize.set(Number(select.value));
    this.currentPage.set(1);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
    }
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
    }
  }

  viewReceipt(rcp: Receipt) {
    // If the rcp already has full metadata, display it
    if (rcp.cropName || rcp.dealerName) {
      this.selectedReceipt.set(rcp);
      return;
    }

    // Otherwise fetch fresh detail by transaction ID
    this.reportingService.getReceiptByTransactionId(rcp.transactionId).subscribe({
      next: (fullReceipt) => {
        this.selectedReceipt.set(fullReceipt);
      },
      error: () => {
        this.selectedReceipt.set(rcp);
      }
    });
  }

  formatDate(dateVal: any): string {
    if (!dateVal) return '-';
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour = 0, minute = 0] = dateVal;
      return new Date(year, month - 1, day, hour, minute).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
    try {
      const dt = new Date(dateVal);
      return isNaN(dt.getTime()) ? String(dateVal) : dt.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return String(dateVal);
    }
  }

  printReceipt() {
    window.print();
  }
}
