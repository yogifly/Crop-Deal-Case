import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TransactionService } from '../../core/services/transaction.service';
import { ReportingService } from '../../core/services/reporting.service';
import { ToastService } from '../../core/services/toast.service';
import { Invoice } from '../../core/models/reporting.model';

@Component({
  selector: 'app-dealer-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">My Orders &amp; Invoices</h3>
          <p class="text-muted small mb-0">Track completed crop purchases and access official purchase invoices</p>
        </div>

        <a routerLink="/crops" class="btn btn-outline-emerald px-4 py-2">
          <i class="bi bi-cart"></i> Browse Marketplace
        </a>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading your invoices...</p>
        </div>
      } @else if (invoices().length === 0) {
        <div class="card border-0 shadow-sm p-5 text-center bg-white rounded-4">
          <div class="mb-3">
            <i class="bi bi-receipt fs-1 text-emerald"></i>
          </div>
          <h5 class="fw-bold text-dark mb-1">No completed invoices yet</h5>
          <p class="text-muted small mb-3">
            Invoices are generated only for successfully completed purchases. Explore available harvests on the marketplace to start purchasing.
          </p>
          <div>
            <a routerLink="/crops" class="btn btn-emerald px-4">
              Explore Available Crops
            </a>
          </div>
        </div>
      } @else {
        <!-- Search & Control Header -->
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white mb-4">
          <div class="card-header bg-white py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div class="d-flex align-items-center gap-2">
              <span class="badge badge-emerald py-2 px-3 fs-6">
                <i class="bi bi-check-circle-fill me-1"></i> Completed Invoices: {{ invoices().length }}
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
                  placeholder="Search crop, farmer, or invoice ID...">
              </div>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th>Invoice ID</th>
                  <th>Txn ID</th>
                  <th>Crop Item</th>
                  <th>Seller (Farmer)</th>
                  <th>Amount (₹)</th>
                  <th>Purchase Date</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @if (filteredInvoices().length === 0) {
                  <tr>
                    <td colspan="8" class="text-center text-muted py-5">
                      No invoices matched your search query.
                    </td>
                  </tr>
                }
                @for (inv of paginatedInvoices(); track inv.invoiceId) {
                  <tr>
                    <td><span class="badge bg-secondary">#{{ inv.invoiceId }}</span></td>
                    <td><span class="badge bg-light text-dark border">#{{ inv.transactionId }}</span></td>
                    <td>
                      <div class="d-inline-flex align-items-center gap-2">
                        <span class="fw-bold text-dark">{{ inv.cropName || 'Crop #' + inv.cropId }}</span>
                        @if (inv.cropType) {
                          <span class="crop-type-chip">{{ inv.cropType }}</span>
                        }
                      </div>
                    </td>
                    <td>
                      <span class="fw-semibold text-dark">{{ inv.farmerName || 'Farmer #' + (inv.farmerId || '-') }}</span>
                    </td>
                    <td class="fw-bold text-amber fs-6">₹{{ inv.amount }}</td>
                    <td class="text-muted small">{{ formatDate(inv.date) }}</td>
                    <td>
                      <span class="badge badge-emerald">
                        <i class="bi bi-check2-circle me-1"></i> PAID
                      </span>
                    </td>
                    <td class="text-end">
                      <button class="btn btn-outline-emerald btn-sm px-3" (click)="viewInvoice(inv)">
                        <i class="bi bi-file-earmark-text"></i> View Invoice
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination Footer -->
          @if (filteredInvoices().length > 0) {
            <div class="card-footer bg-white border-top py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div class="text-muted small">
                Showing <span class="fw-semibold text-dark">{{ startIndex() + 1 }}</span>
                to <span class="fw-semibold text-dark">{{ endIndex() }}</span>
                of <span class="fw-semibold text-dark">{{ filteredInvoices().length }}</span> invoices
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

      <!-- Material Invoice Modal -->
      @if (selectedInvoice()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-receipt-cutoff me-1"></i> Official Purchase Invoice
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="selectedInvoice.set(null)"></button>
              </div>

              <div class="modal-body p-4">
                <div class="card p-3 bg-light border rounded-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <div>
                      <h6 class="fw-bold text-emerald mb-0">CropDeal Agro Invoice</h6>
                      <span class="text-muted small">Invoice #{{ selectedInvoice()?.invoiceId }}</span>
                    </div>
                    <span class="badge badge-emerald">PAID</span>
                  </div>

                  <div class="row g-3 small">
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Dealer (Buyer)</div>
                      <div class="fw-semibold text-dark">{{ selectedInvoice()?.dealerName || 'Dealer #' + selectedInvoice()?.dealerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Farmer (Seller)</div>
                      <div class="fw-semibold text-dark">{{ selectedInvoice()?.farmerName || 'Farmer #' + selectedInvoice()?.farmerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Crop Item</div>
                      <div class="d-flex align-items-center gap-2">
                        <span class="fw-semibold text-dark">{{ selectedInvoice()?.cropName || 'Crop #' + selectedInvoice()?.cropId }}</span>
                        @if (selectedInvoice()?.cropType) {
                          <span class="crop-type-chip">{{ selectedInvoice()?.cropType }}</span>
                        }
                      </div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Date</div>
                      <div class="text-dark">{{ formatDate(selectedInvoice()?.date) }}</div>
                    </div>
                  </div>

                  <div class="border-top pt-3 mt-3 d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-dark">Total Amount Paid:</span>
                    <span class="fw-bold text-amber fs-5">₹{{ selectedInvoice()?.amount }}</span>
                  </div>
                </div>
              </div>

              <div class="modal-footer px-4 py-3 bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="selectedInvoice.set(null)">Close</button>
                <button type="button" class="btn btn-outline-dark btn-sm px-3" (click)="printInvoice()">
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
export class DealerOrdersComponent implements OnInit {
  private transactionService = inject(TransactionService);
  private reportingService = inject(ReportingService);
  private toastService = inject(ToastService);

  invoices = signal<Invoice[]>([]);
  loading = signal(true);
  selectedInvoice = signal<Invoice | null>(null);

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

  filteredInvoices = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    let list = [...this.invoices()];

    // Reverse order: new ones to the first page, oldest to the end
    list.sort((a, b) => {
      const timeDiff = this.parseTimestamp(b.date) - this.parseTimestamp(a.date);
      if (timeDiff !== 0) return timeDiff;
      const idB = Number(b.invoiceId ?? b.transactionId ?? 0);
      const idA = Number(a.invoiceId ?? a.transactionId ?? 0);
      return idB - idA;
    });

    if (!term) return list;
    return list.filter(inv =>
      (inv.cropName && inv.cropName.toLowerCase().includes(term)) ||
      (inv.farmerName && inv.farmerName.toLowerCase().includes(term)) ||
      (inv.invoiceId != null && String(inv.invoiceId).includes(term)) ||
      (inv.transactionId != null && String(inv.transactionId).includes(term))
    );
  });

  totalPages = computed(() => {
    const total = Math.ceil(this.filteredInvoices().length / this.pageSize());
    return total > 0 ? total : 1;
  });

  startIndex = computed(() => (this.currentPage() - 1) * this.pageSize());

  endIndex = computed(() => {
    return Math.min(this.startIndex() + this.pageSize(), this.filteredInvoices().length);
  });

  paginatedInvoices = computed(() => {
    return this.filteredInvoices().slice(this.startIndex(), this.endIndex());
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
    this.loadOrders();
  }

  loadOrders() {
    this.loading.set(true);
    // 1. First fetch directly from reportingService invoices endpoint
    this.reportingService.getDealerInvoices().subscribe({
      next: (data) => {
        if (data && data.length > 0) {
          this.invoices.set(data);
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
    this.transactionService.getDealerTransactions().subscribe({
      next: (txns) => {
        // Exclude failed or initiated transactions; invoices exist only for SUCCESS
        const successTxns = (txns || []).filter(t => t.status === 'SUCCESS');
        const mapped: Invoice[] = successTxns.map(t => ({
          invoiceId: t.transactionId,
          transactionId: t.transactionId,
          cropId: t.cropId,
          dealerId: t.dealerId,
          farmerId: t.farmerId,
          amount: t.amount,
          date: new Date().toISOString()
        }));
        this.invoices.set(mapped);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load dealer transactions', err);
        this.invoices.set([]);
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

  viewInvoice(inv: Invoice) {
    // If invoice already has details, display immediately
    if (inv.cropName || inv.farmerName) {
      this.selectedInvoice.set(inv);
      return;
    }

    // Otherwise fetch fresh detail by transaction ID
    this.reportingService.getInvoiceByTransactionId(inv.transactionId).subscribe({
      next: (fullInvoice) => {
        this.selectedInvoice.set(fullInvoice);
      },
      error: () => {
        this.selectedInvoice.set(inv);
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

  printInvoice() {
    window.print();
  }
}
