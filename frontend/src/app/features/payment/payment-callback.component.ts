import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { TransactionService } from '../../core/services/transaction.service';
import { TransactionResponse } from '../../core/models/transaction.model';

@Component({
  selector: 'app-payment-callback',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container py-5">
      <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
          <div class="card border-0 shadow-sm p-4 p-md-5 text-center bg-white rounded-4">
            @if (loading()) {
              <div class="py-4">
                <div class="spinner-border text-success mb-3" style="width: 3rem; height: 3rem;" role="status"></div>
                <h5 class="fw-bold text-dark">Verifying Transaction...</h5>
                <p class="text-muted small mb-0">Please wait while we confirm your payment status.</p>
              </div>
            } @else if (transaction()?.status === 'SUCCESS') {
              <div class="py-2">
                <div class="status-circle bg-emerald-subtle text-emerald mx-auto mb-3">
                  <i class="bi bi-check-circle-fill fs-2"></i>
                </div>
                <h4 class="fw-bold text-emerald mb-1">Payment Successful!</h4>
                <p class="text-muted small mb-4">
                  Transaction #{{ transaction()?.transactionId }} completed. Your official purchase invoice has been generated.
                </p>

                <div class="card bg-light border p-3 rounded-3 text-start small mb-4">
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Amount Paid:</span>
                    <strong class="text-amber fs-6">₹{{ transaction()?.amount }}</strong>
                  </div>
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Payment Ref:</span>
                    <span class="text-dark">{{ transaction()?.razorpayOrderId || 'Razorpay Gateway' }}</span>
                  </div>
                  <div class="d-flex justify-content-between">
                    <span class="text-muted">Order Status:</span>
                    <span class="badge badge-emerald">PAID</span>
                  </div>
                </div>

                <div class="d-flex justify-content-center gap-2">
                  <a routerLink="/dealer/orders" class="btn btn-emerald px-4 py-2 shadow-sm">
                    <i class="bi bi-receipt"></i> View Invoices
                  </a>
                  <a routerLink="/crops" class="btn btn-outline-secondary px-3 py-2">
                    Marketplace
                  </a>
                </div>
              </div>
            } @else {
              <div class="py-2">
                <div class="status-circle bg-danger-subtle text-danger mx-auto mb-3">
                  <i class="bi bi-x-circle-fill fs-2"></i>
                </div>
                <h4 class="fw-bold text-danger mb-1">Payment Incomplete</h4>
                <p class="text-muted small mb-4">
                  {{ transaction()?.failureReason || errorMessage() || 'We could not confirm completion of this transaction.' }}
                </p>

                <div class="d-flex justify-content-center gap-2">
                  <a routerLink="/dealer/orders" class="btn btn-emerald px-3 py-2">
                    Order History
                  </a>
                  <a routerLink="/crops" class="btn btn-outline-secondary px-3 py-2">
                    Marketplace
                  </a>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .status-circle {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
  `]
})
export class PaymentCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private transactionService = inject(TransactionService);

  loading = signal(true);
  transaction = signal<TransactionResponse | null>(null);
  errorMessage = signal<string | null>(null);

  ngOnInit() {
    const txnId = this.route.snapshot.queryParams['transactionId'];
    const pStatus = this.route.snapshot.queryParams['razorpay_payment_link_status'];
    const pId = this.route.snapshot.queryParams['razorpay_payment_id'];

    if (!txnId) {
      this.loading.set(false);
      this.errorMessage.set('Missing transaction reference.');
      return;
    }

    if (pStatus || pId) {
      this.transactionService.handleCallback(Number(txnId), {
        razorpay_payment_id: pId,
        razorpay_payment_link_status: pStatus
      }).subscribe({
        next: (res: TransactionResponse) => {
          this.transaction.set(res);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.message || 'Verification failed.');
        }
      });
    } else {
      this.transactionService.getTransactionById(Number(txnId)).subscribe({
        next: (res: TransactionResponse) => {
          this.transaction.set(res);
          this.loading.set(false);
        },
        error: (err: any) => {
          this.loading.set(false);
          this.errorMessage.set(err.error?.message || 'Transaction not found.');
        }
      });
    }
  }
}
