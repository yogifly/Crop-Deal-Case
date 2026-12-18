import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="footer-wrapper bg-white border-top mt-auto pt-5 pb-4">
      <div class="container">
        <div class="row g-4 mb-4">
          <!-- Col 1: Brand Info -->
          <div class="col-lg-4 col-md-6">
            <div class="d-flex align-items-center gap-2 mb-3">
              <div class="brand-logo-circle shadow-sm">
                <img src="/agriculture.png" alt="CropDeal Logo" class="brand-img" />
              </div>
              <div>
                <h5 class="fw-bold text-dark mb-0 fs-5">CropDeal</h5>
                <span class="text-xs text-emerald fw-semibold">Direct Agro Marketplace</span>
              </div>
            </div>
            <p class="text-muted small mb-3 lh-base">
              Empowering Indian farmers and food dealers with transparent, direct farm-gate trade, automated GST invoicing, and instant Razorpay bank settlements.
            </p>
            <div class="d-flex align-items-center gap-2 text-xs text-muted">
              <span class="badge bg-emerald-subtle text-emerald"><i class="bi bi-shield-check-fill me-1"></i>ISO 27001</span>
              <span class="badge bg-amber-subtle text-amber"><i class="bi bi-patch-check-fill me-1"></i>Razorpay Verified</span>
            </div>
          </div>

          <!-- Col 2: Navigation Links -->
          <div class="col-lg-2 col-md-3 col-6">
            <h6 class="text-xs fw-bold text-uppercase text-dark tracking-wider mb-3">Marketplace</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 text-xs mb-0">
              <li><a routerLink="/crops" class="footer-link">Browse Produce</a></li>
              <li><a routerLink="/crops" class="footer-link">Grains &amp; Cereals</a></li>
              <li><a routerLink="/crops" class="footer-link">Pulses &amp; Legumes</a></li>
              <li><a routerLink="/crops" class="footer-link">Cash Crops</a></li>
              <li><a routerLink="/crops" class="footer-link">Organic Harvests</a></li>
            </ul>
          </div>

          <!-- Col 3: Stakeholders -->
          <div class="col-lg-2 col-md-3 col-6">
            <h6 class="text-xs fw-bold text-uppercase text-dark tracking-wider mb-3">Stakeholders</h6>
            <ul class="list-unstyled d-flex flex-column gap-2 text-xs mb-0">
              <li><a routerLink="/farmer/crops" class="footer-link">Farmer Portal</a></li>
              <li><a routerLink="/farmer/sales" class="footer-link">Sales Receipts</a></li>
              <li><a routerLink="/dealer/orders" class="footer-link">Dealer Invoices</a></li>
              <li><a routerLink="/profile" class="footer-link">Bank &amp; Profile</a></li>
              <li><a routerLink="/admin/reports" class="footer-link">Admin Reports</a></li>
            </ul>
          </div>

          <!-- Col 4: Trust & Compliance -->
          <div class="col-lg-4 col-md-12">
            <h6 class="text-xs fw-bold text-uppercase text-dark tracking-wider mb-3">Security &amp; Escrow Guarantee</h6>
            <div class="card p-3 bg-light border-0 rounded-3 mb-3">
              <div class="d-flex align-items-start gap-3">
                <i class="bi bi-shield-lock-fill text-emerald fs-4 mt-1"></i>
                <div>
                  <div class="fw-bold text-dark text-xs mb-1">Razorpay Escrow Protection</div>
                  <div class="text-muted text-xxs">
                    All transactions are held in RBI-compliant escrow accounts until produce verification, ensuring zero dispute settlements.
                  </div>
                </div>
              </div>
            </div>
            <div class="text-xxs text-muted">
              Supported Payment Rails: UPI (GPay, PhonePe, Paytm, BHIM), RuPay, Visa, MasterCard, and Net Banking.
            </div>
          </div>
        </div>

        <!-- Bottom Copyright Strip -->
        <div class="border-top pt-3 d-flex flex-wrap justify-content-between align-items-center gap-2 text-xs text-muted">
          <div>
            &copy; {{ currentYear }} <strong>CropDeal Marketplace Pvt. Ltd.</strong> &bull; All Rights Reserved.
          </div>
          <div class="d-flex align-items-center gap-3">
            <a href="javascript:void(0)" class="text-muted text-decoration-none">Privacy Policy</a>
            <span>&bull;</span>
            <a href="javascript:void(0)" class="text-muted text-decoration-none">Terms of Service</a>
            <span>&bull;</span>
            <a href="javascript:void(0)" class="text-muted text-decoration-none">Escrow Terms</a>
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-wrapper {
      background-color: #ffffff;
    }
    .brand-logo-circle {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #e2e8f0;
    }
    .brand-img {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }
    .footer-link {
      color: #64748b;
      text-decoration: none;
      transition: color 0.15s ease, transform 0.15s ease;
      display: inline-block;
    }
    .footer-link:hover {
      color: #15803d;
      transform: translateX(2px);
    }
    .text-xxs {
      font-size: 0.7rem;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .bg-amber-subtle {
      background-color: #fef3c7 !important;
    }
  `]
})
export class FooterComponent {
  currentYear = new Date().getFullYear();
}
