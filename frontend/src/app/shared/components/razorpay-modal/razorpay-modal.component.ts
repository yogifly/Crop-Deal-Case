import { Component, Input, Output, EventEmitter, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { TransactionResponse } from '../../../core/models/transaction.model';
import { CropResponse } from '../../../core/models/crop.model';

type PaymentTab = 'upi' | 'card' | 'netbanking' | 'wallet';
type GatewayStep = 'SELECT_METHOD' | 'PROCESSING' | 'OTP' | 'SUCCESS' | 'FAILED';

@Component({
  selector: 'app-razorpay-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="razorpay-backdrop d-flex align-items-center justify-content-center">
      <div class="razorpay-modal-box shadow-2xl rounded-4 overflow-hidden animate-scale-in">
        
        <!-- Razorpay Dark Navy Branded Header -->
        <div class="razorpay-header px-4 py-3 text-white d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-3">
            <div class="rzp-logo-badge">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 6L14 18L9 11L13 6H22Z" fill="#3395FF"/>
                <path d="M11 6L3 18H8L13 11L9 6H11Z" fill="#0284C7"/>
              </svg>
            </div>
            <div>
              <div class="d-flex align-items-center gap-2">
                <span class="fw-bold tracking-wide fs-6">Razorpay</span>
                <span class="badge rzp-trusted-badge text-xs"><i class="bi bi-shield-check-fill me-1"></i>TRUSTED BIZ</span>
              </div>
              <div class="text-white-75 text-xs">
                CropDeal Marketplace &bull; Crop #{{ crop.cropId }}: {{ crop.cropName }}
              </div>
            </div>
          </div>

          <div class="d-flex align-items-center gap-3">
            <div class="text-end">
              <div class="text-white-75 text-xs text-uppercase">Amount to Pay</div>
              <div class="fw-bold fs-5 text-white">₹{{ transaction.amount | number:'1.2-2' }}</div>
            </div>
            @if (currentStep() !== 'PROCESSING' && currentStep() !== 'OTP') {
              <button type="button" class="btn-close btn-close-white ms-2" (click)="closeModal()"></button>
            }
          </div>
        </div>

        <!-- Order Sub-Bar -->
        <div class="rzp-subbar px-4 py-2 bg-light border-bottom d-flex justify-content-between align-items-center text-xs text-muted">
          <span>Ref: <strong class="text-dark">#TXN-{{ transaction.transactionId }}</strong> &bull; Currency: <strong>INR</strong></span>
          <span class="text-success"><i class="bi bi-lock-fill me-1"></i>256-Bit SSL Secured</span>
        </div>

        <!-- MODAL BODY STEP 1: PAYMENT METHOD SELECTION -->
        @if (currentStep() === 'SELECT_METHOD') {
          <div class="row g-0">
            <!-- Left Tabs (Methods) -->
            <div class="col-md-5 rzp-methods-sidebar border-end p-2 bg-light">
              <div class="list-group list-group-flush gap-1">
                <button
                  type="button"
                  class="list-group-item list-group-item-action rzp-method-item d-flex align-items-center gap-3 p-3 rounded-3 border-0"
                  [class.active]="selectedTab() === 'upi'"
                  (click)="selectedTab.set('upi')">
                  <div class="method-icon-circle bg-emerald-subtle text-emerald">
                    <i class="bi bi-qr-code-scan fs-5"></i>
                  </div>
                  <div class="text-start">
                    <div class="fw-semibold text-sm method-title">UPI &amp; QR Code</div>
                    <div class="text-xs text-muted method-sub">GPay, PhonePe, Paytm, BHIM</div>
                  </div>
                </button>

                <button
                  type="button"
                  class="list-group-item list-group-item-action rzp-method-item d-flex align-items-center gap-3 p-3 rounded-3 border-0"
                  [class.active]="selectedTab() === 'card'"
                  (click)="selectedTab.set('card')">
                  <div class="method-icon-circle bg-primary-subtle text-primary">
                    <i class="bi bi-credit-card-2-front fs-5"></i>
                  </div>
                  <div class="text-start">
                    <div class="fw-semibold text-sm method-title">Cards (Credit / Debit)</div>
                    <div class="text-xs text-muted method-sub">Visa, Mastercard, RuPay</div>
                  </div>
                </button>

                <button
                  type="button"
                  class="list-group-item list-group-item-action rzp-method-item d-flex align-items-center gap-3 p-3 rounded-3 border-0"
                  [class.active]="selectedTab() === 'netbanking'"
                  (click)="selectedTab.set('netbanking')">
                  <div class="method-icon-circle bg-warning-subtle text-warning">
                    <i class="bi bi-bank fs-5"></i>
                  </div>
                  <div class="text-start">
                    <div class="fw-semibold text-sm method-title">Net Banking</div>
                    <div class="text-xs text-muted method-sub">SBI, HDFC, ICICI, Axis</div>
                  </div>
                </button>

                <button
                  type="button"
                  class="list-group-item list-group-item-action rzp-method-item d-flex align-items-center gap-3 p-3 rounded-3 border-0"
                  [class.active]="selectedTab() === 'wallet'"
                  (click)="selectedTab.set('wallet')">
                  <div class="method-icon-circle bg-info-subtle text-info">
                    <i class="bi bi-wallet2 fs-5"></i>
                  </div>
                  <div class="text-start">
                    <div class="fw-semibold text-sm method-title">Wallets</div>
                    <div class="text-xs text-muted method-sub">Paytm, PhonePe, Mobikwik</div>
                  </div>
                </button>
              </div>

              <!-- Simulator Toggle Box -->
              <div class="sim-settings-box p-3 m-2 mt-3 rounded-3 border bg-white">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="text-xs fw-bold text-uppercase text-secondary">
                    <i class="bi bi-cpu me-1"></i>Gateway Simulation
                  </span>
                  <span class="badge bg-secondary-subtle text-secondary text-xxs">SANDBOX</span>
                </div>
                <div class="d-flex gap-1">
                  <button
                    type="button"
                    class="btn btn-xs flex-grow-1"
                    [class.btn-success]="simulationOutcome() === 'SUCCESS'"
                    [class.btn-outline-secondary]="simulationOutcome() !== 'SUCCESS'"
                    (click)="simulationOutcome.set('SUCCESS')">
                    <i class="bi bi-check-circle me-1"></i>Pass (Success)
                  </button>
                  <button
                    type="button"
                    class="btn btn-xs flex-grow-1"
                    [class.btn-danger]="simulationOutcome() === 'FAILED'"
                    [class.btn-outline-secondary]="simulationOutcome() !== 'FAILED'"
                    (click)="simulationOutcome.set('FAILED')">
                    <i class="bi bi-x-circle me-1"></i>Decline (Fail)
                  </button>
                </div>
                <div class="text-xxs text-muted mt-1 text-center">
                  {{ simulationOutcome() === 'SUCCESS' ? 'Will verify OTP and record sale in DB' : 'Will simulate bank decline error in DB' }}
                </div>
              </div>
            </div>

            <!-- Right Content Area -->
            <div class="col-md-7 p-4 d-flex flex-column justify-content-between bg-white">
              <!-- TAB 1: UPI -->
              @if (selectedTab() === 'upi') {
                <div>
                  <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="fw-bold text-dark mb-0">UPI Instant Payment</h6>
                    <div class="btn-group btn-group-sm">
                      <button
                        type="button"
                        class="btn btn-sm"
                        [class.btn-dark]="upiSubMode() === 'qr'"
                        [class.btn-outline-secondary]="upiSubMode() !== 'qr'"
                        (click)="upiSubMode.set('qr')">
                        Scan QR
                      </button>
                      <button
                        type="button"
                        class="btn btn-sm"
                        [class.btn-dark]="upiSubMode() === 'vpa'"
                        [class.btn-outline-secondary]="upiSubMode() !== 'vpa'"
                        (click)="upiSubMode.set('vpa')">
                        Enter UPI ID
                      </button>
                    </div>
                  </div>

                  @if (upiSubMode() === 'qr') {
                    <div class="text-center p-3 border rounded-3 bg-light mb-3">
                      <div class="qr-code-box mx-auto mb-2 p-2 bg-white rounded border shadow-sm" style="width: 160px; height: 160px;">
                        <svg viewBox="0 0 100 100" class="w-100 h-100">
                          <!-- Outer Markers -->
                          <rect x="5" y="5" width="25" height="25" fill="#0c2340" rx="3" />
                          <rect x="9" y="9" width="17" height="17" fill="#ffffff" />
                          <rect x="13" y="13" width="9" height="9" fill="#0284c7" />

                          <rect x="70" y="5" width="25" height="25" fill="#0c2340" rx="3" />
                          <rect x="74" y="9" width="17" height="17" fill="#ffffff" />
                          <rect x="78" y="13" width="9" height="9" fill="#0284c7" />

                          <rect x="5" y="70" width="25" height="25" fill="#0c2340" rx="3" />
                          <rect x="9" y="74" width="17" height="17" fill="#ffffff" />
                          <rect x="13" y="78" width="9" height="9" fill="#0284c7" />

                          <!-- Pattern Dots -->
                          <rect x="36" y="8" width="8" height="8" fill="#0c2340" />
                          <rect x="50" y="12" width="10" height="8" fill="#0c2340" />
                          <rect x="36" y="24" width="14" height="6" fill="#0284c7" />
                          
                          <rect x="8" y="38" width="10" height="10" fill="#0c2340" />
                          <rect x="24" y="44" width="8" height="8" fill="#0c2340" />
                          <rect x="38" y="38" width="24" height="24" fill="#15803d" rx="2" />
                          
                          <rect x="68" y="38" width="12" height="8" fill="#0c2340" />
                          <rect x="84" y="42" width="8" height="16" fill="#0284c7" />

                          <rect x="36" y="68" width="12" height="10" fill="#0c2340" />
                          <rect x="54" y="74" width="8" height="18" fill="#0284c7" />
                          <rect x="68" y="70" width="24" height="12" fill="#0c2340" />
                          <rect x="76" y="86" width="16" height="6" fill="#0c2340" />
                        </svg>
                      </div>
                      <div class="fw-semibold text-xs text-dark">Scan QR code using any UPI App</div>
                      <div class="text-muted text-xxs mt-1">Google Pay &bull; PhonePe &bull; Paytm &bull; BHIM</div>
                    </div>
                  } @else {
                    <div class="mb-3">
                      <label class="form-label text-xs fw-semibold text-muted">Virtual Payment Address (VPA / UPI ID)</label>
                      <div class="input-group">
                        <span class="input-group-text bg-light text-muted"><i class="bi bi-at"></i></span>
                        <input
                          type="text"
                          class="form-control"
                          [(ngModel)]="upiId"
                          placeholder="e.g. dealer@okhdfcbank">
                        <span class="input-group-text bg-success-subtle text-success text-xs fw-bold">Verified</span>
                      </div>
                      <div class="d-flex flex-wrap gap-1 mt-2">
                        <button type="button" class="btn btn-outline-secondary btn-xxs" (click)="upiId = 'dealer@okhdfcbank'">@okhdfcbank</button>
                        <button type="button" class="btn btn-outline-secondary btn-xxs" (click)="upiId = 'dealer@paytm'">@paytm</button>
                        <button type="button" class="btn btn-outline-secondary btn-xxs" (click)="upiId = 'dealer@ybl'">@ybl</button>
                      </div>
                    </div>
                  }
                </div>
              }

              <!-- TAB 2: CARDS -->
              @if (selectedTab() === 'card') {
                <div>
                  <h6 class="fw-bold text-dark mb-3">Debit or Credit Card</h6>
                  
                  <!-- Card Preview -->
                  <div class="rzp-card-preview p-3 mb-3 text-white rounded-3 shadow-sm">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                      <span class="text-xs text-uppercase tracking-wider">CropDeal Commercial Card</span>
                      <span class="fw-bold fst-italic">{{ cardBrand() }}</span>
                    </div>
                    <div class="fs-5 tracking-widest font-monospace mb-2">{{ cardNumber || '4532 •••• •••• 8892' }}</div>
                    <div class="d-flex justify-content-between text-xs">
                      <div>
                        <div class="text-white-50 text-xxs">CARD HOLDER</div>
                        <div class="fw-semibold">{{ cardHolder || 'AUTHORIZED DEALER' }}</div>
                      </div>
                      <div class="text-end">
                        <div class="text-white-50 text-xxs">EXPIRES</div>
                        <div class="fw-semibold">{{ cardExpiry || '12/28' }}</div>
                      </div>
                    </div>
                  </div>

                  <div class="mb-2">
                    <label class="form-label text-xs fw-semibold text-muted mb-1">Card Number</label>
                    <input
                      type="text"
                      class="form-control form-control-sm font-monospace"
                      [(ngModel)]="cardNumber"
                      maxlength="19"
                      placeholder="4532 0123 4567 8892">
                  </div>

                  <div class="row g-2 mb-2">
                    <div class="col-7">
                      <label class="form-label text-xs fw-semibold text-muted mb-1">Valid Thru (MM/YY)</label>
                      <input
                        type="text"
                        class="form-control form-control-sm font-monospace"
                        [(ngModel)]="cardExpiry"
                        maxlength="5"
                        placeholder="12/28">
                    </div>
                    <div class="col-5">
                      <label class="form-label text-xs fw-semibold text-muted mb-1">CVV</label>
                      <input
                        type="password"
                        class="form-control form-control-sm font-monospace"
                        [(ngModel)]="cardCvv"
                        maxlength="3"
                        placeholder="•••">
                    </div>
                  </div>

                  <div class="mb-2">
                    <label class="form-label text-xs fw-semibold text-muted mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      class="form-control form-control-sm"
                      [(ngModel)]="cardHolder"
                      placeholder="Full Name as on Card">
                  </div>
                </div>
              }

              <!-- TAB 3: NETBANKING -->
              @if (selectedTab() === 'netbanking') {
                <div>
                  <h6 class="fw-bold text-dark mb-3">Select Indian Bank</h6>
                  <div class="row g-2 mb-3">
                    @for (b of popularBanks; track b.code) {
                      <div class="col-4">
                        <button
                          type="button"
                          class="bank-chip w-100 p-2 text-center rounded border"
                          [class.bank-chip-active]="selectedBank === b.code"
                          (click)="selectedBank = b.code">
                          <i class="bi bi-bank2 d-block fs-5 mb-1" [class.text-primary]="selectedBank === b.code" [class.text-secondary]="selectedBank !== b.code"></i>
                          <span class="text-xs fw-semibold d-block text-truncate">{{ b.name }}</span>
                        </button>
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label class="form-label text-xs fw-semibold text-muted">All Other Banks</label>
                    <select class="form-select form-select-sm" [(ngModel)]="selectedBank">
                      <option value="SBI">State Bank of India</option>
                      <option value="HDFC">HDFC Bank</option>
                      <option value="ICICI">ICICI Bank</option>
                      <option value="AXIS">Axis Bank</option>
                      <option value="KOTAK">Kotak Mahindra Bank</option>
                      <option value="PNB">Punjab National Bank</option>
                      <option value="BOB">Bank of Baroda</option>
                      <option value="CANARA">Canara Bank</option>
                      <option value="UNION">Union Bank of India</option>
                      <option value="INDUSIND">IndusInd Bank</option>
                    </select>
                  </div>
                </div>
              }

              <!-- TAB 4: WALLET -->
              @if (selectedTab() === 'wallet') {
                <div>
                  <h6 class="fw-bold text-dark mb-3">Popular Digital Wallets</h6>
                  <div class="list-group gap-2 mb-3">
                    <label class="list-group-item d-flex justify-content-between align-items-center p-3 rounded border cursor-pointer">
                      <div class="d-flex align-items-center gap-2">
                        <input type="radio" name="walletGroup" value="PAYTM" [(ngModel)]="selectedWallet" class="form-check-input me-2">
                        <span class="fw-semibold text-sm">Paytm Wallet</span>
                      </div>
                      <span class="badge bg-light text-dark border">Link &amp; Pay</span>
                    </label>
                    <label class="list-group-item d-flex justify-content-between align-items-center p-3 rounded border cursor-pointer">
                      <div class="d-flex align-items-center gap-2">
                        <input type="radio" name="walletGroup" value="PHONEPE" [(ngModel)]="selectedWallet" class="form-check-input me-2">
                        <span class="fw-semibold text-sm">PhonePe Wallet</span>
                      </div>
                      <span class="badge bg-light text-dark border">Link &amp; Pay</span>
                    </label>
                    <label class="list-group-item d-flex justify-content-between align-items-center p-3 rounded border cursor-pointer">
                      <div class="d-flex align-items-center gap-2">
                        <input type="radio" name="walletGroup" value="AMAZON" [(ngModel)]="selectedWallet" class="form-check-input me-2">
                        <span class="fw-semibold text-sm">Amazon Pay</span>
                      </div>
                      <span class="badge bg-light text-dark border">Link &amp; Pay</span>
                    </label>
                  </div>
                </div>
              }

              <!-- Main Action Pay Button -->
              <div class="pt-3 border-top mt-auto">
                <button
                  type="button"
                  class="btn rzp-pay-btn w-100 py-3 text-white fw-bold shadow-sm d-flex justify-content-between align-items-center px-4 rounded-3"
                  (click)="proceedToPay()">
                  <span><i class="bi bi-lock-fill me-2"></i>Pay ₹{{ transaction.amount | number:'1.2-2' }}</span>
                  <span class="text-xs fw-normal opacity-75">Proceed &rarr;</span>
                </button>
                <div class="text-center mt-2">
                  <a href="javascript:void(0)" class="text-muted text-xxs text-decoration-none" (click)="closeModal()">
                    Cancel transaction and return to marketplace
                  </a>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- MODAL BODY STEP 2: PROCESSING ANIMATION (RAZORPAY INR LOADER) -->
        @if (currentStep() === 'PROCESSING') {
          <div class="py-5 px-4 text-center bg-white">
            <div class="rzp-loader-stage mx-auto mb-4">
              <div class="rzp-pulse-ring rzp-pulse-ring-1"></div>
              <div class="rzp-pulse-ring rzp-pulse-ring-2"></div>
              <div class="rzp-spinner-arc"></div>
              <div class="rzp-inr-core">
                <span class="rzp-inr-symbol">₹</span>
              </div>
            </div>
            <div class="d-inline-flex align-items-center gap-2 mb-2">
              <span class="rzp-wordmark-dot"></span>
              <span class="text-uppercase fw-bold text-xxs tracking-wider" style="color: #072654;">Razorpay Secure Checkout</span>
            </div>
            <h5 class="fw-bold text-dark mb-1">Processing INR Payment...</h5>
            <p class="text-muted small mb-3">
              Authorizing <strong class="text-dark">₹{{ transaction.amount | number:'1.2-2' }} INR</strong> with your issuing bank
            </p>
            <div class="rzp-progress-track mx-auto mb-3">
              <div class="rzp-progress-bar"></div>
            </div>
            <div class="badge bg-light text-secondary border px-3 py-2 text-xs">
              <i class="bi bi-shield-lock-fill text-success me-1"></i>
              Do not refresh or press back
            </div>
          </div>
        }

        <!-- MODAL BODY STEP 3: OTP VERIFICATION (AUTHENTIC BANK 3D-SECURE SCREEN) -->
        @if (currentStep() === 'OTP') {
          <div class="p-4 p-md-5 bg-white text-center">
            <div class="d-flex justify-content-center align-items-center gap-2 mb-3">
              <div class="badge bg-primary px-3 py-2 fs-6">
                <i class="bi bi-shield-shaded me-1"></i> Bank 3D-Secure
              </div>
            </div>
            <h5 class="fw-bold text-dark mb-1">Verify One-Time Password (OTP)</h5>
            <p class="text-muted small mb-4">
              Enter the 6-digit security code sent to registered mobile ending in <strong>•••• 9892</strong> for <strong>₹{{ transaction.amount | number:'1.2-2' }}</strong>.
            </p>

            <div class="card p-4 bg-light border mx-auto mb-4" style="max-width: 340px;">
              <div class="mb-3">
                <input
                  type="text"
                  class="form-control form-control-lg text-center font-monospace tracking-widest fs-4 fw-bold"
                  [(ngModel)]="otpValue"
                  maxlength="6"
                  placeholder="••••••">
              </div>

              <div class="d-flex gap-2 mb-2">
                <button type="button" class="btn btn-outline-secondary btn-xs flex-grow-1" (click)="otpValue = '742918'">
                  <i class="bi bi-magic me-1"></i>Auto-Fill Demo OTP
                </button>
              </div>

              <button
                type="button"
                class="btn btn-emerald w-100 py-2 fw-bold text-white shadow-sm mt-2"
                [disabled]="submittingOtp()"
                (click)="submitOtp()">
                {{ submittingOtp() ? 'Authorizing Payment...' : 'Submit OTP & Approve' }}
              </button>
            </div>

            <button type="button" class="btn btn-link text-danger text-xs text-decoration-none" (click)="simulateDecline()">
              Simulate Bank Decline / Fail Transaction
            </button>
          </div>
        }

        <!-- MODAL BODY STEP 4: SUCCESS CONFIRMATION -->
        @if (currentStep() === 'SUCCESS') {
          <div class="p-4 p-md-5 bg-white text-center">
            <div class="rzp-success-stage mx-auto mb-3">
              <div class="rzp-success-ripple"></div>
              <svg class="rzp-checkmark-svg" viewBox="0 0 52 52" aria-hidden="true">
                <circle class="rzp-checkmark-circle" cx="26" cy="26" r="24" fill="none" />
                <path class="rzp-checkmark-check" fill="none" d="M14.5 27.2l7.2 7.2 15.8-15.8" />
              </svg>
            </div>
            <h4 class="fw-bold text-emerald mb-1">Payment Successful!</h4>
            <p class="text-muted small mb-3">
              Transaction #{{ transaction.transactionId }} completed &bull; Paid: <strong class="text-dark">₹{{ transaction.amount | number:'1.2-2' }} INR</strong>
            </p>

            <!-- Verification & DB Confirmation Card -->
            <div class="card bg-light border p-3 rounded-3 text-start mb-4 mx-auto" style="max-width: 440px;">
              <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                <span class="text-muted text-xs">Razorpay Payment ID:</span>
                <span class="font-monospace text-dark fw-bold text-xs">{{ simulatedPaymentId() }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                <span class="text-muted text-xs">Payment Method:</span>
                <span class="text-dark fw-semibold text-xs">{{ selectedTab() | uppercase }}</span>
              </div>
              <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                <span class="text-muted text-xs">Crop Deal Status:</span>
                <span class="badge badge-emerald">SOLD</span>
              </div>
              <div class="text-xs text-muted">
                <div class="d-flex align-items-center gap-1 text-success mb-1">
                  <i class="bi bi-check2-circle"></i> Transaction status updated to SUCCESS in DB
                </div>
                <div class="d-flex align-items-center gap-1 text-success mb-1">
                  <i class="bi bi-check2-circle"></i> Crop #{{ crop.cropId }} marked as SOLD in database
                </div>
                <div class="d-flex align-items-center gap-1 text-success">
                  <i class="bi bi-check2-circle"></i> Dealer purchase invoice &amp; farmer payout receipt created
                </div>
              </div>
            </div>

            <div class="d-flex justify-content-center gap-3">
              <button type="button" class="btn btn-emerald px-4 py-2 shadow-sm" (click)="goToInvoices()">
                <i class="bi bi-receipt me-1"></i> View Official Invoice
              </button>
              <button type="button" class="btn btn-outline-secondary px-3 py-2" (click)="finishAndClose()">
                Back to Marketplace
              </button>
            </div>
          </div>
        }

        <!-- MODAL BODY STEP 5: FAILURE SCREEN -->
        @if (currentStep() === 'FAILED') {
          <div class="p-4 p-md-5 bg-white text-center">
            <div class="rzp-fail-stage mx-auto mb-3">
              <svg class="rzp-cross-svg" viewBox="0 0 52 52" aria-hidden="true">
                <circle class="rzp-cross-circle" cx="26" cy="26" r="24" fill="none" />
                <path class="rzp-cross-line rzp-cross-line-1" fill="none" d="M17 17l18 18" />
                <path class="rzp-cross-line rzp-cross-line-2" fill="none" d="M35 17l-18 18" />
              </svg>
            </div>
            <h4 class="fw-bold text-danger mb-1">Payment Declined</h4>
            <p class="text-muted small mb-3">
              The issuing bank could not authorize this transaction. No funds were debited.
            </p>

            <div class="alert alert-danger small p-3 rounded-3 text-start mx-auto mb-4" style="max-width: 440px;">
              <div class="fw-bold mb-1"><i class="bi bi-exclamation-triangle-fill me-1"></i> Gateway Error:</div>
              <div>{{ failureReasonText() }}</div>
              <div class="mt-2 text-xs text-muted border-top pt-2">
                Database Status: Transaction #{{ transaction.transactionId }} marked <strong>FAILED</strong>. Crop remains <strong>AVAILABLE</strong> for purchase.
              </div>
            </div>

            <div class="d-flex justify-content-center gap-3">
              <button type="button" class="btn btn-outline-dark px-4 py-2" (click)="retryPayment()">
                <i class="bi bi-arrow-clockwise me-1"></i> Try Another Method
              </button>
              <button type="button" class="btn btn-outline-secondary px-3 py-2" (click)="closeModal()">
                Cancel
              </button>
            </div>
          </div>
        }

      </div>
    </div>
  `,
  styles: [`
    .razorpay-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(12, 35, 64, 0.75);
      backdrop-filter: blur(4px);
      z-index: 1055;
    }
    .razorpay-modal-box {
      width: 100%;
      max-width: 720px;
      background: #ffffff;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.35);
    }
    .razorpay-header {
      background: #0c2340;
    }
    .rzp-logo-badge {
      width: 38px;
      height: 38px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rzp-trusted-badge {
      background: rgba(16, 185, 129, 0.2);
      color: #34d399;
      font-size: 0.65rem;
      letter-spacing: 0.5px;
      padding: 3px 6px;
    }
    .rzp-methods-sidebar {
      background-color: #f8fafc;
    }
    .rzp-method-item {
      background: transparent;
      transition: all 0.15s ease-in-out;
      cursor: pointer;
    }
    .rzp-method-item:hover {
      background: #f1f5f9;
    }
    .rzp-method-item.active {
      background: #ffffff;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
      border-left: 3px solid #0284c7 !important;
    }
    .rzp-method-item.active .method-title {
      color: #0284c7;
    }
    .method-icon-circle {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .rzp-card-preview {
      background: linear-gradient(135deg, #1e3a8a 0%, #0c2340 100%);
    }
    .bank-chip {
      background: #ffffff;
      transition: all 0.15s ease-in-out;
      cursor: pointer;
    }
    .bank-chip:hover {
      border-color: #0284c7;
      background: #f0f9ff;
    }
    .bank-chip-active {
      border-color: #0284c7 !important;
      background: #e0f2fe !important;
    }
    .rzp-pay-btn {
      background: #0284c7;
      border: none;
      transition: background 0.15s ease;
    }
    .rzp-pay-btn:hover {
      background: #0369a1;
    }
    .status-icon-circle {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .text-xxs {
      font-size: 0.7rem;
    }
    .btn-xxs {
      padding: 0.15rem 0.4rem;
      font-size: 0.72rem;
    }
    .btn-xs {
      padding: 0.25rem 0.5rem;
      font-size: 0.78rem;
    }
    .animate-scale-in {
      animation: modalScaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes modalScaleIn {
      0% { transform: scale(0.95); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }

    /* Razorpay Processing INR Animation */
    .rzp-loader-stage {
      position: relative;
      width: 104px;
      height: 104px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rzp-pulse-ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2px solid rgba(51, 149, 255, 0.35);
      animation: rzpPulseOut 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    }
    .rzp-pulse-ring-2 {
      animation-delay: 0.9s;
    }
    .rzp-spinner-arc {
      position: absolute;
      width: 82px;
      height: 82px;
      border-radius: 50%;
      border: 3.5px solid #e2e8f0;
      border-top-color: #3395ff;
      border-right-color: #072654;
      animation: rzpSpin 0.9s linear infinite;
    }
    .rzp-inr-core {
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: linear-gradient(135deg, #072654 0%, #1d4ed8 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 6px 18px rgba(7, 38, 84, 0.28);
      animation: rzpBreathe 1.6s ease-in-out infinite;
    }
    .rzp-inr-symbol {
      color: #ffffff;
      font-size: 1.65rem;
      font-weight: 800;
      line-height: 1;
    }
    .rzp-wordmark-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #3395ff;
      animation: rzpBlink 1s ease-in-out infinite;
    }
    .rzp-progress-track {
      width: 220px;
      height: 4px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
    }
    .rzp-progress-bar {
      width: 45%;
      height: 100%;
      background: linear-gradient(90deg, #072654, #3395ff);
      border-radius: 999px;
      animation: rzpProgressSlide 1.3s ease-in-out infinite;
    }

    /* Razorpay Success Checkmark Animation */
    .rzp-success-stage {
      position: relative;
      width: 88px;
      height: 88px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rzp-success-ripple {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      background: rgba(16, 185, 129, 0.14);
      animation: rzpSuccessPop 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .rzp-checkmark-svg {
      width: 72px;
      height: 72px;
      position: relative;
      z-index: 1;
    }
    .rzp-checkmark-circle {
      stroke: #10b981;
      stroke-width: 3;
      stroke-dasharray: 151;
      stroke-dashoffset: 151;
      animation: rzpStrokeDraw 0.45s ease-out forwards;
    }
    .rzp-checkmark-check {
      stroke: #10b981;
      stroke-width: 3.8;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: 42;
      stroke-dashoffset: 42;
      animation: rzpStrokeDraw 0.35s 0.32s ease-out forwards;
    }

    /* Razorpay Failure Cross Animation */
    .rzp-fail-stage {
      width: 84px;
      height: 84px;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: rzpShake 0.45s 0.35s ease-in-out;
    }
    .rzp-cross-svg {
      width: 72px;
      height: 72px;
    }
    .rzp-cross-circle {
      stroke: #ef4444;
      stroke-width: 3;
      stroke-dasharray: 151;
      stroke-dashoffset: 151;
      animation: rzpStrokeDraw 0.4s ease-out forwards;
    }
    .rzp-cross-line {
      stroke: #ef4444;
      stroke-width: 3.6;
      stroke-linecap: round;
      stroke-dasharray: 28;
      stroke-dashoffset: 28;
    }
    .rzp-cross-line-1 {
      animation: rzpStrokeDraw 0.25s 0.3s ease-out forwards;
    }
    .rzp-cross-line-2 {
      animation: rzpStrokeDraw 0.25s 0.45s ease-out forwards;
    }

    @keyframes rzpSpin {
      100% { transform: rotate(360deg); }
    }
    @keyframes rzpPulseOut {
      0% { transform: scale(0.75); opacity: 0.85; }
      100% { transform: scale(1.25); opacity: 0; }
    }
    @keyframes rzpBreathe {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.06); }
    }
    @keyframes rzpBlink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    @keyframes rzpProgressSlide {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(260%); }
    }
    @keyframes rzpStrokeDraw {
      to { stroke-dashoffset: 0; }
    }
    @keyframes rzpSuccessPop {
      0% { transform: scale(0.5); opacity: 0; }
      60% { transform: scale(1.12); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    @keyframes rzpShake {
      0%, 100% { transform: translateX(0); }
      20%, 60% { transform: translateX(-5px); }
      40%, 80% { transform: translateX(5px); }
    }
  `]
})
export class RazorpayModalComponent implements OnInit {
  @Input({ required: true }) transaction!: TransactionResponse;
  @Input({ required: true }) crop!: CropResponse;

  @Output() paymentSuccess = new EventEmitter<TransactionResponse>();
  @Output() paymentFailed = new EventEmitter<TransactionResponse>();
  @Output() modalClosed = new EventEmitter<void>();

  private transactionService = inject(TransactionService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  currentStep = signal<GatewayStep>('SELECT_METHOD');
  selectedTab = signal<PaymentTab>('upi');
  simulationOutcome = signal<'SUCCESS' | 'FAILED'>('SUCCESS');

  // Form states
  upiSubMode = signal<'qr' | 'vpa'>('qr');
  upiId = 'dealer@okhdfcbank';

  cardNumber = '4532 8920 1204 8892';
  cardExpiry = '12/28';
  cardCvv = '892';
  cardHolder = 'AUTHORIZED DEALER';

  selectedBank = 'HDFC';
  selectedWallet = 'PAYTM';

  otpValue = '742918';
  submittingOtp = signal(false);

  simulatedPaymentId = signal('');
  failureReasonText = signal('');

  popularBanks = [
    { code: 'HDFC', name: 'HDFC Bank' },
    { code: 'SBI', name: 'State Bank' },
    { code: 'ICICI', name: 'ICICI Bank' },
    { code: 'AXIS', name: 'Axis Bank' },
    { code: 'KOTAK', name: 'Kotak' },
    { code: 'PNB', name: 'PNB' }
  ];

  ngOnInit() {
    this.simulatedPaymentId.set('pay_' + Math.random().toString(36).substring(2, 10).toUpperCase());
  }

  cardBrand(): string {
    const num = (this.cardNumber || '').replace(/\\s/g, '');
    if (num.startsWith('4')) return 'VISA';
    if (num.startsWith('5')) return 'MASTERCARD';
    if (num.startsWith('6')) return 'RUPAY';
    return 'VISA';
  }

  proceedToPay() {
    this.currentStep.set('PROCESSING');

    // Simulate 1.5s network handshake
    setTimeout(() => {
      if (this.simulationOutcome() === 'SUCCESS') {
        this.currentStep.set('OTP');
      } else {
        this.executeFailureCallback('Bank declined payment request: Insufficient account balance or daily limit exceeded');
      }
    }, 1200);
  }

  submitOtp() {
    this.submittingOtp.set(true);

    const generatedPayId = 'pay_' + Math.random().toString(36).substring(2, 11);
    this.simulatedPaymentId.set(generatedPayId);

    // Call real backend callback endpoint
    this.transactionService.handleCallback(this.transaction.transactionId, {
      razorpay_payment_id: generatedPayId,
      razorpay_payment_link_id: 'plink_' + this.transaction.transactionId,
      razorpay_payment_link_status: 'paid',
      razorpay_signature: 'sig_' + Math.random().toString(36).substring(2, 14)
    }).subscribe({
      next: (res: TransactionResponse) => {
        this.submittingOtp.set(false);
        this.currentStep.set('SUCCESS');
        this.toastService.success('Payment authorized! Database updated with invoice & settlement receipt.');
        this.paymentSuccess.emit(res);
      },
      error: (err: any) => {
        this.submittingOtp.set(false);
        this.executeFailureCallback(err.error?.message || 'Payment authorization failed at bank server.');
      }
    });
  }

  simulateDecline() {
    this.executeFailureCallback('Payment declined by user or OTP verification failed.');
  }

  private executeFailureCallback(reason: string) {
    this.failureReasonText.set(reason);

    this.transactionService.handleCallback(this.transaction.transactionId, {
      razorpay_payment_link_status: 'failed'
    }).subscribe({
      next: (res: TransactionResponse) => {
        this.currentStep.set('FAILED');
        this.toastService.error('Payment declined. Transaction marked as FAILED in database.');
        this.paymentFailed.emit(res);
      },
      error: () => {
        this.currentStep.set('FAILED');
      }
    });
  }

  retryPayment() {
    this.currentStep.set('SELECT_METHOD');
  }

  goToInvoices() {
    this.modalClosed.emit();
    this.router.navigate(['/dealer/orders']);
  }

  finishAndClose() {
    this.modalClosed.emit();
  }

  closeModal() {
    this.modalClosed.emit();
  }
}
