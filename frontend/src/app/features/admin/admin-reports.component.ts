import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportingService } from '../../core/services/reporting.service';
import { TransactionService } from '../../core/services/transaction.service';
import { ToastService } from '../../core/services/toast.service';
import { AdminReportResponse, Invoice, Receipt } from '../../core/models/reporting.model';
import { TransactionResponse, TransactionStatus } from '../../core/models/transaction.model';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">Platform Analytics &amp; Records</h3>
          <p class="text-muted small mb-0">Platform Admin View &bull; Monitor all transactions, trade invoices, payment receipts, and metrics</p>
        </div>

        <button class="btn btn-outline-dark px-3 py-2 shadow-sm" (click)="downloadCsv()" [disabled]="downloading()">
          <i class="bi bi-file-earmark-spreadsheet me-1"></i>
          {{ downloading() ? 'Generating CSV...' : 'Export Platform CSV' }}
        </button>
      </div>

      <!-- 4 Material Metric Stat Cards -->
      <div class="row g-3 mb-4">
        <!-- Card 1: Warm Amber for Trading Volume -->
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-muted text-xs text-uppercase fw-bold">Total Trading Volume</span>
              <div class="stat-icon bg-amber-subtle text-amber">
                <i class="bi bi-cash-stack"></i>
              </div>
            </div>
            <h3 class="fw-bold text-amber mb-1">₹{{ report()?.totalTradingVolume || 0 }}</h3>
            <span class="text-muted text-xs">Avg deal: ₹{{ report()?.averageTransactionAmount || 0 }}</span>
          </div>
        </div>

        <!-- Card 2: Emerald for All Transactions -->
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 cursor-pointer mat-elevated-hover" (click)="switchTab('transactions')">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-muted text-xs text-uppercase fw-bold">All Transactions</span>
              <div class="stat-icon bg-emerald-subtle text-emerald">
                <i class="bi bi-arrow-left-right"></i>
              </div>
            </div>
            <h3 class="fw-bold text-dark mb-1">{{ allTransactions().length }}</h3>
            <div class="d-flex flex-wrap gap-1 text-xs">
              <span class="text-success fw-semibold">{{ successTxnCount() }} success</span> &bull;
              <span class="text-danger fw-semibold">{{ failedTxnCount() }} failed</span> &bull;
              <span class="text-amber fw-semibold">{{ initiatedTxnCount() }} init</span>
            </div>
          </div>
        </div>

        <!-- Card 3: Amber for Invoices -->
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 cursor-pointer mat-elevated-hover" (click)="switchTab('invoices')">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-muted text-xs text-uppercase fw-bold">Dealer Invoices</span>
              <div class="stat-icon bg-amber-subtle text-amber">
                <i class="bi bi-receipt"></i>
              </div>
            </div>
            <h3 class="fw-bold text-amber mb-1">{{ allInvoices().length }}</h3>
            <span class="text-muted text-xs">Completed purchase records</span>
          </div>
        </div>

        <!-- Card 4: Emerald for Receipts -->
        <div class="col-6 col-lg-3">
          <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 cursor-pointer mat-elevated-hover" (click)="switchTab('receipts')">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="text-muted text-xs text-uppercase fw-bold">Farmer Receipts</span>
              <div class="stat-icon bg-emerald-subtle text-emerald">
                <i class="bi bi-receipt-cutoff"></i>
              </div>
            </div>
            <h3 class="fw-bold text-emerald mb-1">{{ allReceipts().length }}</h3>
            <span class="text-muted text-xs">Settled farmer payouts</span>
          </div>
        </div>
      </div>

      <!-- Material Tab Switcher -->
      <div class="d-flex align-items-center mb-4">
        <ul class="nav nav-pills gap-2 p-1 bg-white rounded-pill shadow-sm border">
          <li class="nav-item">
            <button
              class="nav-link"
              [class.active]="activeTab() === 'transactions'"
              (click)="switchTab('transactions')">
              <i class="bi bi-arrow-left-right me-1"></i> All Transactions
              <span class="badge bg-secondary ms-1">{{ allTransactions().length }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              class="nav-link"
              [class.active]="activeTab() === 'invoices'"
              (click)="switchTab('invoices')">
              <i class="bi bi-receipt me-1"></i> Dealer Invoices
              <span class="badge bg-secondary ms-1">{{ allInvoices().length }}</span>
            </button>
          </li>
          <li class="nav-item">
            <button
              class="nav-link"
              [class.active]="activeTab() === 'receipts'"
              (click)="switchTab('receipts')">
              <i class="bi bi-receipt-cutoff me-1"></i> Farmer Receipts
              <span class="badge bg-secondary ms-1">{{ allReceipts().length }}</span>
            </button>
          </li>
        </ul>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading platform financial records...</p>
        </div>
      } @else {
        <!-- TAB 1: ALL TRANSACTIONS (COMPLETED, FAILED, INITIATED) -->
        @if (activeTab() === 'transactions') {
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
            <div class="card-header bg-white py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div class="d-flex flex-wrap align-items-center gap-2">
                <h6 class="fw-bold text-dark mb-0">Platform Transactions</h6>
                <div class="btn-group btn-group-sm ms-2">
                  <button
                    type="button"
                    class="btn"
                    [class.btn-emerald]="txnStatusFilter() === 'ALL'"
                    [class.btn-outline-secondary]="txnStatusFilter() !== 'ALL'"
                    (click)="setTxnStatusFilter('ALL')">
                    All ({{ allTransactions().length }})
                  </button>
                  <button
                    type="button"
                    class="btn"
                    [class.btn-emerald]="txnStatusFilter() === 'SUCCESS'"
                    [class.btn-outline-secondary]="txnStatusFilter() !== 'SUCCESS'"
                    (click)="setTxnStatusFilter('SUCCESS')">
                    Success ({{ successTxnCount() }})
                  </button>
                  <button
                    type="button"
                    class="btn"
                    [class.btn-emerald]="txnStatusFilter() === 'INITIATED'"
                    [class.btn-outline-secondary]="txnStatusFilter() !== 'INITIATED'"
                    (click)="setTxnStatusFilter('INITIATED')">
                    Initiated ({{ initiatedTxnCount() }})
                  </button>
                  <button
                    type="button"
                    class="btn"
                    [class.btn-emerald]="txnStatusFilter() === 'FAILED'"
                    [class.btn-outline-secondary]="txnStatusFilter() !== 'FAILED'"
                    (click)="setTxnStatusFilter('FAILED')">
                    Failed ({{ failedTxnCount() }})
                  </button>
                </div>
              </div>

              <div style="min-width: 260px;">
                <div class="input-group input-group-sm">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control border-start-0"
                    [ngModel]="txnSearch()"
                    (ngModelChange)="onTxnSearchChange($event)"
                    placeholder="Search txn, crop, dealer or farmer ID...">
                </div>
              </div>
            </div>

            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th>Txn ID</th>
                    <th>Crop ID</th>
                    <th>Buyer (Dealer)</th>
                    <th>Seller (Farmer)</th>
                    <th>Amount (₹)</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Failure / Status Details</th>
                  </tr>
                </thead>
                <tbody>
                  @if (filteredTransactions().length === 0) {
                    <tr>
                      <td colspan="8" class="text-center text-muted py-5">
                        No transactions found matching your criteria.
                      </td>
                    </tr>
                  }
                  @for (txn of paginatedTransactions(); track txn.transactionId) {
                    <tr>
                      <td><span class="badge bg-secondary">#{{ txn.transactionId }}</span></td>
                      <td><span class="badge bg-light text-dark border">#{{ txn.cropId }}</span></td>
                      <td><span class="badge bg-light text-dark border">Dealer #{{ txn.dealerId }}</span></td>
                      <td><span class="badge bg-light text-dark border">Farmer #{{ txn.farmerId }}</span></td>
                      <td class="fw-bold text-amber fs-6">₹{{ txn.amount }}</td>
                      <td>
                        <span class="badge bg-light text-dark border text-xs">
                          {{ txn.paymentMethod }}
                        </span>
                      </td>
                      <td>
                        <span class="badge"
                          [ngClass]="{
                            'badge-emerald': txn.status === 'SUCCESS',
                            'badge-amber': txn.status === 'INITIATED',
                            'bg-danger': txn.status === 'FAILED'
                          }">
                          {{ txn.status }}
                        </span>
                      </td>
                      <td>
                        @if (txn.status === 'FAILED') {
                          <span class="text-danger small">
                            <i class="bi bi-exclamation-triangle-fill me-1"></i>
                            {{ txn.failureReason || 'Declined / Validation failure' }}
                          </span>
                        } @else if (txn.status === 'SUCCESS') {
                          <span class="text-success small">
                            <i class="bi bi-check-circle-fill me-1"></i>
                            Completed &bull; Payment Settled
                          </span>
                        } @else {
                          <span class="text-amber small">
                            <i class="bi bi-clock-history me-1"></i>
                            Payment link active / pending
                          </span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Transactions Pagination Footer -->
            @if (filteredTransactions().length > 0) {
              <div class="card-footer bg-white border-top py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div class="text-muted small">
                  Showing <span class="fw-semibold text-dark">{{ txnStartIndex() + 1 }}</span>
                  to <span class="fw-semibold text-dark">{{ txnEndIndex() }}</span>
                  of <span class="fw-semibold text-dark">{{ filteredTransactions().length }}</span> transactions
                </div>

                <div class="d-flex align-items-center gap-2">
                  <label class="text-muted small mb-0 d-none d-sm-inline">Rows:</label>
                  <select class="form-select form-select-sm page-size-select" [value]="txnPageSize()" (change)="onTxnPageSizeChange($event)">
                    <option [value]="5">5</option>
                    <option [value]="10">10</option>
                    <option [value]="25">25</option>
                  </select>

                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" [disabled]="txnPage() === 1" (click)="prevTxnPage()">
                      <i class="bi bi-chevron-left"></i>
                    </button>

                    @for (p of txnPageNumbers(); track p) {
                      <button
                        class="btn"
                        [class.btn-emerald]="txnPage() === p"
                        [class.btn-outline-secondary]="txnPage() !== p"
                        (click)="goToTxnPage(p)">
                        {{ p }}
                      </button>
                    }

                    <button class="btn btn-outline-secondary" [disabled]="txnPage() === txnTotalPages()" (click)="nextTxnPage()">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <!-- TAB 2: DEALER INVOICES -->
        @if (activeTab() === 'invoices') {
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
            <div class="card-header bg-white py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <h6 class="fw-bold text-dark mb-0">All Dealer Purchase Invoices</h6>
              <div style="min-width: 260px;">
                <div class="input-group input-group-sm">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control border-start-0"
                    [ngModel]="invSearch()"
                    (ngModelChange)="onInvSearchChange($event)"
                    placeholder="Search dealer, farmer or crop...">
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
                    <th>Buyer (Dealer)</th>
                    <th>Seller (Farmer)</th>
                    <th>Amount (₹)</th>
                    <th>Date</th>
                    <th class="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  @if (filteredInvoices().length === 0) {
                    <tr>
                      <td colspan="8" class="text-center text-muted py-5">
                        No purchase invoices recorded yet.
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
                      <td><span class="fw-semibold">{{ inv.dealerName || 'Dealer #' + inv.dealerId }}</span></td>
                      <td><span class="fw-semibold">{{ inv.farmerName || 'Farmer #' + inv.farmerId }}</span></td>
                      <td class="fw-bold text-amber fs-6">₹{{ inv.amount }}</td>
                      <td class="text-muted small">{{ formatDate(inv.date) }}</td>
                      <td class="text-end">
                        <button class="btn btn-outline-emerald btn-sm px-3" (click)="selectedInvoice.set(inv)">
                          <i class="bi bi-eye"></i> View
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Invoices Pagination Footer -->
            @if (filteredInvoices().length > 0) {
              <div class="card-footer bg-white border-top py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div class="text-muted small">
                  Showing <span class="fw-semibold text-dark">{{ invStartIndex() + 1 }}</span>
                  to <span class="fw-semibold text-dark">{{ invEndIndex() }}</span>
                  of <span class="fw-semibold text-dark">{{ filteredInvoices().length }}</span> invoices
                </div>

                <div class="d-flex align-items-center gap-2">
                  <label class="text-muted small mb-0 d-none d-sm-inline">Rows:</label>
                  <select class="form-select form-select-sm page-size-select" [value]="invPageSize()" (change)="onInvPageSizeChange($event)">
                    <option [value]="5">5</option>
                    <option [value]="10">10</option>
                    <option [value]="25">25</option>
                  </select>

                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" [disabled]="invPage() === 1" (click)="prevInvPage()">
                      <i class="bi bi-chevron-left"></i>
                    </button>

                    @for (p of invPageNumbers(); track p) {
                      <button
                        class="btn"
                        [class.btn-emerald]="invPage() === p"
                        [class.btn-outline-secondary]="invPage() !== p"
                        (click)="goToInvPage(p)">
                        {{ p }}
                      </button>
                    }

                    <button class="btn btn-outline-secondary" [disabled]="invPage() === invTotalPages()" (click)="nextInvPage()">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <!-- TAB 3: FARMER RECEIPTS -->
        @if (activeTab() === 'receipts') {
          <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
            <div class="card-header bg-white py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <h6 class="fw-bold text-dark mb-0">All Farmer Sales Receipts</h6>
              <div style="min-width: 260px;">
                <div class="input-group input-group-sm">
                  <span class="input-group-text bg-light border-end-0 text-muted">
                    <i class="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    class="form-control border-start-0"
                    [ngModel]="rcpSearch()"
                    (ngModelChange)="onRcpSearchChange($event)"
                    placeholder="Search farmer, dealer or crop...">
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
                    <th>Beneficiary (Farmer)</th>
                    <th>Payer (Dealer)</th>
                    <th>Amount (₹)</th>
                    <th>Date</th>
                    <th class="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  @if (filteredReceipts().length === 0) {
                    <tr>
                      <td colspan="8" class="text-center text-muted py-5">
                        No payment settlement receipts recorded yet.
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
                      <td><span class="fw-semibold">{{ rcp.farmerName || 'Farmer #' + rcp.farmerId }}</span></td>
                      <td><span class="fw-semibold">{{ rcp.dealerName || 'Dealer #' + rcp.dealerId }}</span></td>
                      <td class="fw-bold text-amber fs-6">₹{{ rcp.amount }}</td>
                      <td class="text-muted small">{{ formatDate(rcp.date) }}</td>
                      <td class="text-end">
                        <button class="btn btn-outline-emerald btn-sm px-3" (click)="selectedReceipt.set(rcp)">
                          <i class="bi bi-eye"></i> View
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Receipts Pagination Footer -->
            @if (filteredReceipts().length > 0) {
              <div class="card-footer bg-white border-top py-3 px-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div class="text-muted small">
                  Showing <span class="fw-semibold text-dark">{{ rcpStartIndex() + 1 }}</span>
                  to <span class="fw-semibold text-dark">{{ rcpEndIndex() }}</span>
                  of <span class="fw-semibold text-dark">{{ filteredReceipts().length }}</span> receipts
                </div>

                <div class="d-flex align-items-center gap-2">
                  <label class="text-muted small mb-0 d-none d-sm-inline">Rows:</label>
                  <select class="form-select form-select-sm page-size-select" [value]="rcpPageSize()" (change)="onRcpPageSizeChange($event)">
                    <option [value]="5">5</option>
                    <option [value]="10">10</option>
                    <option [value]="25">25</option>
                  </select>

                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-secondary" [disabled]="rcpPage() === 1" (click)="prevRcpPage()">
                      <i class="bi bi-chevron-left"></i>
                    </button>

                    @for (p of rcpPageNumbers(); track p) {
                      <button
                        class="btn"
                        [class.btn-emerald]="rcpPage() === p"
                        [class.btn-outline-secondary]="rcpPage() !== p"
                        (click)="goToRcpPage(p)">
                        {{ p }}
                      </button>
                    }

                    <button class="btn btn-outline-secondary" [disabled]="rcpPage() === rcpTotalPages()" (click)="nextRcpPage()">
                      <i class="bi bi-chevron-right"></i>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }

      <!-- Material Invoice Modal -->
      @if (selectedInvoice()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-receipt me-1"></i> Purchase Invoice #{{ selectedInvoice()?.invoiceId }}
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="selectedInvoice.set(null)"></button>
              </div>

              <div class="modal-body p-4">
                <div class="card p-3 bg-light border rounded-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <div>
                      <h6 class="fw-bold text-emerald mb-0">CropDeal Purchase Invoice</h6>
                      <span class="text-muted small">Transaction Ref: #{{ selectedInvoice()?.transactionId }}</span>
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
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Crop</div>
                      <div class="fw-semibold text-dark">{{ selectedInvoice()?.cropName }} {{ selectedInvoice()?.cropType ? '(' + selectedInvoice()?.cropType + ')' : '' }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Date</div>
                      <div class="text-dark">{{ formatDate(selectedInvoice()?.date) }}</div>
                    </div>
                  </div>

                  <div class="border-top pt-3 mt-3 d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-dark">Total Amount:</span>
                    <span class="fw-bold text-amber fs-5">₹{{ selectedInvoice()?.amount }}</span>
                  </div>
                </div>
              </div>

              <div class="modal-footer px-4 py-3 bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="selectedInvoice.set(null)">Close</button>
                <button type="button" class="btn btn-outline-dark btn-sm px-3" (click)="printDocument()">
                  <i class="bi bi-printer me-1"></i> Print / Save PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- Material Receipt Modal -->
      @if (selectedReceipt()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-receipt-cutoff me-1"></i> Settlement Receipt #{{ selectedReceipt()?.receiptId }}
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="selectedReceipt.set(null)"></button>
              </div>

              <div class="modal-body p-4">
                <div class="card p-3 bg-light border rounded-3 mb-3">
                  <div class="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
                    <div>
                      <h6 class="fw-bold text-emerald mb-0">CropDeal Settlement Receipt</h6>
                      <span class="text-muted small">Transaction Ref: #{{ selectedReceipt()?.transactionId }}</span>
                    </div>
                    <span class="badge badge-emerald">SETTLED</span>
                  </div>

                  <div class="row g-3 small">
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Farmer (Beneficiary)</div>
                      <div class="fw-semibold text-dark">{{ selectedReceipt()?.farmerName || 'Farmer #' + selectedReceipt()?.farmerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Dealer (Payer)</div>
                      <div class="fw-semibold text-dark">{{ selectedReceipt()?.dealerName || 'Dealer #' + selectedReceipt()?.dealerId }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Crop</div>
                      <div class="fw-semibold text-dark">{{ selectedReceipt()?.cropName }} {{ selectedReceipt()?.cropType ? '(' + selectedReceipt()?.cropType + ')' : '' }}</div>
                    </div>
                    <div class="col-6">
                      <div class="text-muted text-uppercase text-xs fw-bold mb-1">Date</div>
                      <div class="text-dark">{{ formatDate(selectedReceipt()?.date) }}</div>
                    </div>
                  </div>

                  <div class="border-top pt-3 mt-3 d-flex justify-content-between align-items-center">
                    <span class="fw-bold text-dark">Settled Amount:</span>
                    <span class="fw-bold text-amber fs-5">₹{{ selectedReceipt()?.amount }}</span>
                  </div>
                </div>
              </div>

              <div class="modal-footer px-4 py-3 bg-light">
                <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="selectedReceipt.set(null)">Close</button>
                <button type="button" class="btn btn-outline-dark btn-sm px-3" (click)="printDocument()">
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
    .stat-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .bg-amber-subtle {
      background-color: #fef3c7 !important;
    }
  `]
})
export class AdminReportsComponent implements OnInit {
  private reportingService = inject(ReportingService);
  private transactionService = inject(TransactionService);
  private toastService = inject(ToastService);

  report = signal<AdminReportResponse | null>(null);
  allTransactions = signal<TransactionResponse[]>([]);
  allInvoices = signal<Invoice[]>([]);
  allReceipts = signal<Receipt[]>([]);
  loading = signal(true);
  downloading = signal(false);

  activeTab = signal<'transactions' | 'invoices' | 'receipts'>('transactions');

  // Transactions Tab State
  txnSearch = signal('');
  txnStatusFilter = signal<'ALL' | 'SUCCESS' | 'INITIATED' | 'FAILED'>('ALL');
  txnPage = signal(1);
  txnPageSize = signal(5);

  // Invoices Tab State
  invSearch = signal('');
  invPage = signal(1);
  invPageSize = signal(5);

  // Receipts Tab State
  rcpSearch = signal('');
  rcpPage = signal(1);
  rcpPageSize = signal(5);

  selectedInvoice = signal<Invoice | null>(null);
  selectedReceipt = signal<Receipt | null>(null);

  // Counts
  successTxnCount = computed(() => this.allTransactions().filter(t => t.status === 'SUCCESS').length);
  failedTxnCount = computed(() => this.allTransactions().filter(t => t.status === 'FAILED').length);
  initiatedTxnCount = computed(() => this.allTransactions().filter(t => t.status === 'INITIATED').length);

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

  // 1. Transactions Computations
  filteredTransactions = computed(() => {
    let list = [...this.allTransactions()];
    list.sort((a, b) => {
      const idB = Number(b.transactionId ?? 0);
      const idA = Number(a.transactionId ?? 0);
      return idB - idA;
    });
    const status = this.txnStatusFilter();
    if (status !== 'ALL') {
      list = list.filter(t => t.status === status);
    }
    const term = this.txnSearch().trim().toLowerCase();
    if (!term) return list;
    return list.filter(t =>
      (t.transactionId != null && String(t.transactionId).includes(term)) ||
      (t.cropId != null && String(t.cropId).includes(term)) ||
      (t.dealerId != null && String(t.dealerId).includes(term)) ||
      (t.farmerId != null && String(t.farmerId).includes(term)) ||
      (t.paymentMethod && t.paymentMethod.toLowerCase().includes(term)) ||
      (t.failureReason && t.failureReason.toLowerCase().includes(term))
    );
  });

  txnTotalPages = computed(() => {
    const total = Math.ceil(this.filteredTransactions().length / this.txnPageSize());
    return total > 0 ? total : 1;
  });

  txnStartIndex = computed(() => (this.txnPage() - 1) * this.txnPageSize());

  txnEndIndex = computed(() => {
    return Math.min(this.txnStartIndex() + this.txnPageSize(), this.filteredTransactions().length);
  });

  paginatedTransactions = computed(() => {
    return this.filteredTransactions().slice(this.txnStartIndex(), this.txnEndIndex());
  });

  txnPageNumbers = computed(() => {
    return this.calculatePageNumbers(this.txnTotalPages(), this.txnPage());
  });

  // 2. Invoices Computations
  filteredInvoices = computed(() => {
    let list = [...this.allInvoices()];
    // Reverse order: new ones to the first page, oldest to the end
    list.sort((a, b) => {
      const timeDiff = this.parseTimestamp(b.date) - this.parseTimestamp(a.date);
      if (timeDiff !== 0) return timeDiff;
      const idB = Number(b.invoiceId ?? b.transactionId ?? 0);
      const idA = Number(a.invoiceId ?? a.transactionId ?? 0);
      return idB - idA;
    });
    const term = this.invSearch().trim().toLowerCase();
    if (!term) return list;
    return list.filter(inv =>
      (inv.dealerName && inv.dealerName.toLowerCase().includes(term)) ||
      (inv.farmerName && inv.farmerName.toLowerCase().includes(term)) ||
      (inv.cropName && inv.cropName.toLowerCase().includes(term)) ||
      (inv.invoiceId != null && String(inv.invoiceId).includes(term)) ||
      (inv.transactionId != null && String(inv.transactionId).includes(term))
    );
  });

  invTotalPages = computed(() => {
    const total = Math.ceil(this.filteredInvoices().length / this.invPageSize());
    return total > 0 ? total : 1;
  });

  invStartIndex = computed(() => (this.invPage() - 1) * this.invPageSize());

  invEndIndex = computed(() => {
    return Math.min(this.invStartIndex() + this.invPageSize(), this.filteredInvoices().length);
  });

  paginatedInvoices = computed(() => {
    return this.filteredInvoices().slice(this.invStartIndex(), this.invEndIndex());
  });

  invPageNumbers = computed(() => {
    return this.calculatePageNumbers(this.invTotalPages(), this.invPage());
  });

  // 3. Receipts Computations
  filteredReceipts = computed(() => {
    let list = [...this.allReceipts()];
    // Reverse order: new ones to the first page, oldest to the end
    list.sort((a, b) => {
      const timeDiff = this.parseTimestamp(b.date) - this.parseTimestamp(a.date);
      if (timeDiff !== 0) return timeDiff;
      const idB = Number(b.receiptId ?? b.transactionId ?? 0);
      const idA = Number(a.receiptId ?? a.transactionId ?? 0);
      return idB - idA;
    });
    const term = this.rcpSearch().trim().toLowerCase();
    if (!term) return list;
    return list.filter(rcp =>
      (rcp.farmerName && rcp.farmerName.toLowerCase().includes(term)) ||
      (rcp.dealerName && rcp.dealerName.toLowerCase().includes(term)) ||
      (rcp.cropName && rcp.cropName.toLowerCase().includes(term)) ||
      (rcp.receiptId != null && String(rcp.receiptId).includes(term)) ||
      (rcp.transactionId != null && String(rcp.transactionId).includes(term))
    );
  });

  rcpTotalPages = computed(() => {
    const total = Math.ceil(this.filteredReceipts().length / this.rcpPageSize());
    return total > 0 ? total : 1;
  });

  rcpStartIndex = computed(() => (this.rcpPage() - 1) * this.rcpPageSize());

  rcpEndIndex = computed(() => {
    return Math.min(this.rcpStartIndex() + this.rcpPageSize(), this.filteredReceipts().length);
  });

  paginatedReceipts = computed(() => {
    return this.filteredReceipts().slice(this.rcpStartIndex(), this.rcpEndIndex());
  });

  rcpPageNumbers = computed(() => {
    return this.calculatePageNumbers(this.rcpTotalPages(), this.rcpPage());
  });

  private calculatePageNumbers(total: number, current: number): number[] {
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
  }

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading.set(true);

    this.reportingService.getAdminReport().subscribe({
      next: (data) => this.report.set(data),
      error: (err) => console.error('Failed to load summary report', err)
    });

    this.transactionService.getAllTransactions().subscribe({
      next: (txns) => this.allTransactions.set(txns || []),
      error: (err) => console.error('Failed to load all transactions', err)
    });

    this.reportingService.getAllInvoices().subscribe({
      next: (data) => this.allInvoices.set(data || []),
      error: (err) => console.error('Failed to load all invoices', err)
    });

    this.reportingService.getAllReceipts().subscribe({
      next: (data) => {
        this.allReceipts.set(data || []);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load all receipts', err);
        this.loading.set(false);
      }
    });
  }

  switchTab(tab: 'transactions' | 'invoices' | 'receipts') {
    this.activeTab.set(tab);
  }

  // Transactions Handlers
  setTxnStatusFilter(status: 'ALL' | 'SUCCESS' | 'INITIATED' | 'FAILED') {
    this.txnStatusFilter.set(status);
    this.txnPage.set(1);
  }

  onTxnSearchChange(term: string) {
    this.txnSearch.set(term);
    this.txnPage.set(1);
  }

  onTxnPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.txnPageSize.set(Number(select.value));
    this.txnPage.set(1);
  }

  goToTxnPage(p: number) {
    if (p >= 1 && p <= this.txnTotalPages()) this.txnPage.set(p);
  }

  prevTxnPage() {
    if (this.txnPage() > 1) this.txnPage.update(p => p - 1);
  }

  nextTxnPage() {
    if (this.txnPage() < this.txnTotalPages()) this.txnPage.update(p => p + 1);
  }

  // Invoices Handlers
  onInvSearchChange(term: string) {
    this.invSearch.set(term);
    this.invPage.set(1);
  }

  onInvPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.invPageSize.set(Number(select.value));
    this.invPage.set(1);
  }

  goToInvPage(p: number) {
    if (p >= 1 && p <= this.invTotalPages()) this.invPage.set(p);
  }

  prevInvPage() {
    if (this.invPage() > 1) this.invPage.update(p => p - 1);
  }

  nextInvPage() {
    if (this.invPage() < this.invTotalPages()) this.invPage.update(p => p + 1);
  }

  // Receipts Handlers
  onRcpSearchChange(term: string) {
    this.rcpSearch.set(term);
    this.rcpPage.set(1);
  }

  onRcpPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.rcpPageSize.set(Number(select.value));
    this.rcpPage.set(1);
  }

  goToRcpPage(p: number) {
    if (p >= 1 && p <= this.rcpTotalPages()) this.rcpPage.set(p);
  }

  prevRcpPage() {
    if (this.rcpPage() > 1) this.rcpPage.update(p => p - 1);
  }

  nextRcpPage() {
    if (this.rcpPage() < this.rcpTotalPages()) this.rcpPage.update(p => p + 1);
  }

  formatDate(dateVal: any): string {
    if (!dateVal) return '-';
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour = 0, minute = 0] = dateVal;
      return new Date(year, month - 1, day, hour, minute).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
    try {
      const dt = new Date(dateVal);
      return isNaN(dt.getTime()) ? String(dateVal) : dt.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return String(dateVal);
    }
  }

  downloadCsv() {
    this.downloading.set(true);
    this.reportingService.exportReportCsv().subscribe({
      next: (blob) => {
        this.downloading.set(false);
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `cropdeal_all_records_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.success('CSV report downloaded successfully!');
      },
      error: () => {
        this.downloading.set(false);
        this.toastService.error('Failed to export CSV report.');
      }
    });
  }

  printDocument() {
    window.print();
  }
}
