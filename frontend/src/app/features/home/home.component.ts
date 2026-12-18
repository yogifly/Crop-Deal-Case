import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div>
      <!-- HERO SECTION -->
      <section class="hero-wrapper text-white py-5 px-3 px-md-4 position-relative overflow-hidden mb-5">
        <!-- Ambient Decorative Glow Spheres -->
        <div class="ambient-glow glow-1"></div>
        <div class="ambient-glow glow-2"></div>
        <div class="ambient-glow glow-3"></div>

        <div class="container position-relative py-3 py-lg-4" style="z-index: 2;">
          <div class="row align-items-center g-5">
            <!-- Left Column: Compelling Copy & Role CTAs -->
            <div class="col-lg-7">
              <!-- Top Live Badge -->
              <div class="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill hero-badge mb-4">
                <span class="live-pulse-dot"></span>
                <span class="text-xs fw-semibold tracking-wider text-uppercase text-white">Direct Farm-Gate Agricultural Marketplace</span>
              </div>

              <!-- Main Headline -->
              <h1 class="hero-title fw-bold mb-3 display-5 lh-sm">
                Direct Farm-to-Dealer Deals, <br>
                <span class="text-amber-glow">Zero Middlemen.</span>
              </h1>

              <!-- Subtitle Description -->
              <p class="hero-subtitle text-white-90 fs-6 mb-4 lh-base" style="max-width: 580px;">
                CropDeal eliminates traditional middlemen with a transparent, direct agri-produce marketplace. 
                Guaranteed fair prices for farmers, verified harvests for dealers, and automated settlement receipts backed by Razorpay.
              </p>

              <!-- Action CTAs -->
              <div class="d-flex flex-wrap gap-3 mb-4">
                <a routerLink="/crops" class="btn btn-amber btn-lg px-4 py-3 fw-bold shadow-lg hero-cta-btn">
                  <i class="bi bi-shop me-1"></i> Explore Marketplace
                </a>

                @if (!authService.isLoggedIn()) {
                  <a routerLink="/register" class="btn btn-outline-light btn-lg px-4 py-3 fw-semibold">
                    <i class="bi bi-person-plus me-1"></i> Register Free
                  </a>
                } @else if (authService.hasRole(['FARMER'])) {
                  <a routerLink="/farmer/crops" class="btn btn-outline-light btn-lg px-4 py-3 fw-semibold">
                    <i class="bi bi-plus-circle me-1"></i> Add Harvest
                  </a>
                  <a routerLink="/farmer/sales" class="btn btn-outline-light btn-lg px-3 py-3 fw-semibold">
                    <i class="bi bi-receipt me-1"></i> Sales Receipts
                  </a>
                } @else if (authService.hasRole(['DEALER'])) {
                  <a routerLink="/dealer/orders" class="btn btn-outline-light btn-lg px-4 py-3 fw-semibold">
                    <i class="bi bi-receipt me-1"></i> My Orders &amp; Invoices
                  </a>
                } @else if (authService.hasRole(['ADMIN'])) {
                  <a routerLink="/admin/reports" class="btn btn-outline-light btn-lg px-4 py-3 fw-semibold">
                    <i class="bi bi-graph-up me-1"></i> Platform Analytics
                  </a>
                }
              </div>

              <!-- Trust Micro-Badges -->
              <div class="d-flex flex-wrap align-items-center gap-4 text-xs text-white-75 pt-2 border-top border-white-15">
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-check-circle-fill text-emerald-light"></i>
                  <span>0% Commission Taken</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-shield-check text-emerald-light"></i>
                  <span>Razorpay Escrow Protected</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-file-earmark-check text-emerald-light"></i>
                  <span>Automated Tax Invoices</span>
                </div>
              </div>
            </div>

            <!-- Right Column: Interactive Agricultural Visual & Floating Badges -->
            <div class="col-lg-5 position-relative d-flex justify-content-center align-items-center">
              <div class="hero-showcase-container position-relative">
                
                <!-- Central Glowing Brand Emblem -->
                <div class="hero-central-emblem animate-pulse-glow shadow-2xl">
                  <div class="inner-icon-ring">
                    <img src="/agriculture.png" alt="CropDeal Agriculture Logo" class="hero-logo-img" />
                  </div>
                </div>

                <!-- Floating Badge 1: Fresh Produce Listing (Top Left) -->
                <div class="floating-badge badge-top-left glassmorphism animate-float shadow-lg p-3 rounded-4">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <span class="badge bg-amber-subtle text-amber text-xxs fw-bold px-2 py-0">WHEAT SHARBATI</span>
                    <span class="text-success text-xxs fw-bold"><i class="bi bi-patch-check-fill"></i> Verified</span>
                  </div>
                  <div class="fw-bold text-dark text-xs mb-0">Grade-A Harvest Listing</div>
                  <div class="fw-bold text-amber fs-6">₹2,450 <span class="text-muted text-xxs font-normal">/ quintal</span></div>
                </div>

                <!-- Floating Badge 2: Razorpay Settlement (Bottom Right) -->
                <div class="floating-badge badge-bottom-right glassmorphism animate-float-reverse shadow-lg p-3 rounded-4">
                  <div class="d-flex align-items-center gap-2 mb-1">
                    <div class="mini-icon-circle bg-emerald-subtle text-emerald">
                      <i class="bi bi-cash-stack"></i>
                    </div>
                    <div>
                      <div class="text-xxs text-muted text-uppercase fw-bold">Settled via Razorpay</div>
                      <div class="fw-bold text-dark text-sm">₹45,000 Payout</div>
                    </div>
                  </div>
                  <div class="d-flex align-items-center gap-1 text-emerald text-xxs fw-semibold">
                    <i class="bi bi-check-circle-fill"></i> Instant Bank Transfer Confirmed
                  </div>
                </div>

                <!-- Floating Badge 3: GST Invoice (Bottom Left) -->
                <div class="floating-badge badge-bottom-left glassmorphism shadow-sm p-2 px-3 rounded-pill text-dark text-xs d-flex align-items-center gap-2">
                  <i class="bi bi-file-earmark-text-fill text-primary"></i>
                  <span>GST Invoice <strong>#INV-1092</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="container mb-5">
        <!-- IMPACT STATS STRIP -->
        <div class="row g-3 mb-5">
          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 card-interactive">
              <div class="d-flex align-items-center gap-3 mb-2">
                <div class="stat-circle bg-emerald-subtle text-emerald">
                  <i class="bi bi-cash-coin fs-4"></i>
                </div>
                <div>
                  <h3 class="fw-bold text-dark mb-0">₹3.2+ Cr</h3>
                  <div class="text-muted text-xs">Direct Trade Volume</div>
                </div>
              </div>
              <div class="text-muted text-xxs mt-1">100% direct bank payouts to farmers</div>
            </div>
          </div>

          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 card-interactive">
              <div class="d-flex align-items-center gap-3 mb-2">
                <div class="stat-circle bg-amber-subtle text-amber">
                  <i class="bi bi-people-fill fs-4"></i>
                </div>
                <div>
                  <h3 class="fw-bold text-dark mb-0">12,500+</h3>
                  <div class="text-muted text-xs">Farmers &amp; Dealers</div>
                </div>
              </div>
              <div class="text-muted text-xxs mt-1">Verified KYC profiles across 18 states</div>
            </div>
          </div>

          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 card-interactive">
              <div class="d-flex align-items-center gap-3 mb-2">
                <div class="stat-circle bg-emerald-subtle text-emerald">
                  <i class="bi bi-shield-check fs-4"></i>
                </div>
                <div>
                  <h3 class="fw-bold text-dark mb-0">0%</h3>
                  <div class="text-muted text-xs">Middleman Cuts</div>
                </div>
              </div>
              <div class="text-muted text-xxs mt-1">Zero hidden charges or auction cuts</div>
            </div>
          </div>

          <div class="col-6 col-lg-3">
            <div class="card border-0 shadow-sm p-4 bg-white rounded-4 h-100 card-interactive">
              <div class="d-flex align-items-center gap-3 mb-2">
                <div class="stat-circle bg-primary-subtle text-primary">
                  <i class="bi bi-lightning-charge-fill fs-4"></i>
                </div>
                <div>
                  <h3 class="fw-bold text-dark mb-0">99.8%</h3>
                  <div class="text-muted text-xs">Instant Settlement</div>
                </div>
              </div>
              <div class="text-muted text-xxs mt-1">Automated invoices &amp; payout receipts</div>
            </div>
          </div>
        </div>

        <!-- HOW CROPDEAL WORKS: 3-STEP PROCESS -->
        <div class="text-center mb-5">
          <span class="badge bg-emerald-subtle text-emerald text-xs text-uppercase fw-bold px-3 py-1 mb-2">Transparent Workflow</span>
          <h2 class="fw-bold text-dark mb-2">How CropDeal Works</h2>
          <p class="text-muted small mx-auto mb-4" style="max-width: 600px;">
            A seamless digital bridge from farm harvests to market shelves in 3 simple steps.
          </p>

          <div class="row g-4 text-start">
            <!-- Step 1 -->
            <div class="col-md-4">
              <div class="card border-0 shadow-sm p-4 h-100 bg-white rounded-4 card-interactive position-relative">
                <div class="step-badge mb-3">01</div>
                <h5 class="fw-bold text-dark mb-2">Farmer Lists Produce</h5>
                <p class="text-muted small mb-3">
                  Farmers post crops with transparent specifications: crop type, quantity, fair deal price, and farm district location.
                </p>
                <div class="d-flex align-items-center gap-2 text-xs text-emerald fw-semibold mt-auto">
                  <i class="bi bi-check2-circle"></i> Instant farmer listing publication
                </div>
              </div>
            </div>

            <!-- Step 2 -->
            <div class="col-md-4">
              <div class="card border-0 shadow-sm p-4 h-100 bg-white rounded-4 card-interactive position-relative">
                <div class="step-badge step-badge-amber mb-3">02</div>
                <h5 class="fw-bold text-dark mb-2">Dealer Discovers &amp; Orders</h5>
                <p class="text-muted small mb-3">
                  Dealers browse produce by crop name or location, review verified farmer profiles, and place purchases at transparent rates.
                </p>
                <div class="d-flex align-items-center gap-2 text-xs text-amber fw-semibold mt-auto">
                  <i class="bi bi-funnel"></i> Live search &amp; location filters
                </div>
              </div>
            </div>

            <!-- Step 3 -->
            <div class="col-md-4">
              <div class="card border-0 shadow-sm p-4 h-100 bg-white rounded-4 card-interactive position-relative">
                <div class="step-badge step-badge-blue mb-3">03</div>
                <h5 class="fw-bold text-dark mb-2">Razorpay Escrow &amp; Documents</h5>
                <p class="text-muted small mb-3">
                  Dealer completes secure checkout via Razorpay. The system marks produce as SOLD and instantly creates dealer invoices and farmer receipts.
                </p>
                <div class="d-flex align-items-center gap-2 text-xs text-primary fw-semibold mt-auto">
                  <i class="bi bi-file-earmark-check"></i> Automated GST invoices &amp; receipts
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- PRESERVED & ELEVATED 3 ROLE CARDS -->
        <div class="mb-5">
          <div class="text-center mb-4">
            <span class="badge bg-amber-subtle text-amber text-xs text-uppercase fw-bold px-3 py-1 mb-2">Ecosystem Roles</span>
            <h2 class="fw-bold text-dark mb-2">Designed for Every Stakeholder</h2>
            <p class="text-muted small mx-auto" style="max-width: 580px;">
              Tailored workspaces engineered specifically for Agricultural Producers, Commercial Buyers, and Platform Governance.
            </p>
          </div>

          <div class="row g-4">
            <!-- Card 1: For Farmers -->
            <div class="col-md-4">
              <div class="card h-100 p-4 border-0 shadow-sm bg-white rounded-4 card-interactive d-flex flex-column justify-content-between">
                <div>
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="feature-icon bg-emerald-subtle">
                      <img src="/farmer.png" alt="Farmer" class="feature-img" />
                    </div>
                    <span class="badge badge-emerald">PRODUCERS</span>
                  </div>

                  <h5 class="fw-bold text-dark mb-3">1. For Farmers</h5>
                  <ul class="list-unstyled mb-4 d-flex flex-column gap-2 text-muted small">
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-emerald mt-1"></i>
                      <span><strong>Direct Listings:</strong> Post harvests with crop type, quantity, price, and location in seconds.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-emerald mt-1"></i>
                      <span><strong>Instant Payouts:</strong> Automated settlements transferred directly to your bank account via Razorpay.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-emerald mt-1"></i>
                      <span><strong>Official Receipts:</strong> View, verify, and print PDF payment settlement receipts for every sale.</span>
                    </li>
                  </ul>
                </div>

                <div class="border-top pt-3">
                  @if (authService.hasRole(['FARMER'])) {
                    <a routerLink="/farmer/crops" class="btn btn-emerald w-100 py-2">
                      <i class="bi bi-plus-circle me-1"></i> Manage My Crops
                    </a>
                  } @else {
                    <a routerLink="/crops" class="btn btn-outline-emerald w-100 py-2">
                      Explore Farmer Listings &rarr;
                    </a>
                  }
                </div>
              </div>
            </div>

            <!-- Card 2: For Dealers -->
            <div class="col-md-4">
              <div class="card h-100 p-4 border-0 shadow-sm bg-white rounded-4 card-interactive d-flex flex-column justify-content-between">
                <div>
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="feature-icon bg-amber-subtle">
                      <img src="/dealer.png" alt="Dealer" class="feature-img" />
                    </div>
                    <span class="badge badge-amber">BUYERS</span>
                  </div>

                  <h5 class="fw-bold text-dark mb-3">2. For Dealers</h5>
                  <ul class="list-unstyled mb-4 d-flex flex-column gap-2 text-muted small">
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-amber mt-1"></i>
                      <span><strong>Browse Produce:</strong> Discover fresh harvests with verified farmer locations and transparent deal prices.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-amber mt-1"></i>
                      <span><strong>Razorpay Gateway:</strong> Fast, protected checkout supporting UPI, Cards, Net Banking, and QR Scan.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-amber mt-1"></i>
                      <span><strong>Official Invoices:</strong> Automated invoice generation with reverse chronological tracking for accounting.</span>
                    </li>
                  </ul>
                </div>

                <div class="border-top pt-3">
                  @if (authService.hasRole(['DEALER'])) {
                    <a routerLink="/dealer/orders" class="btn btn-amber w-100 py-2">
                      <i class="bi bi-receipt me-1"></i> My Orders &amp; Invoices
                    </a>
                  } @else {
                    <a routerLink="/crops" class="btn btn-outline-amber w-100 py-2">
                      Browse Marketplace &rarr;
                    </a>
                  }
                </div>
              </div>
            </div>

            <!-- Card 3: For Admin -->
            <div class="col-md-4">
              <div class="card h-100 p-4 border-0 shadow-sm bg-white rounded-4 card-interactive d-flex flex-column justify-content-between">
                <div>
                  <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="feature-icon bg-secondary-subtle">
                      <img src="/security.png" alt="Platform Admin" class="feature-img" />
                    </div>
                    <span class="badge bg-secondary">GOVERNANCE</span>
                  </div>

                  <h5 class="fw-bold text-dark mb-3">3. Platform Admin</h5>
                  <ul class="list-unstyled mb-4 d-flex flex-column gap-2 text-muted small">
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-secondary mt-1"></i>
                      <span><strong>User Directory:</strong> Regulate, verify KYC, and monitor Farmer and Dealer activity.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-secondary mt-1"></i>
                      <span><strong>Transaction Audit:</strong> Real-time oversight across trading volume, orders, and failure reasons.</span>
                    </li>
                    <li class="d-flex align-items-start gap-2">
                      <i class="bi bi-check-circle-fill text-secondary mt-1"></i>
                      <span><strong>Export Platform CSV:</strong> One-click export of complete financial transactions, invoices, and receipts.</span>
                    </li>
                  </ul>
                </div>

                <div class="border-top pt-3">
                  @if (authService.hasRole(['ADMIN'])) {
                    <a routerLink="/admin/reports" class="btn btn-secondary w-100 py-2">
                      <i class="bi bi-graph-up me-1"></i> Open Admin Portal
                    </a>
                  } @else {
                    <a routerLink="/crops" class="btn btn-outline-secondary w-100 py-2">
                      Platform Overview &rarr;
                    </a>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TRADITIONAL MANDI VS CROPDEAL COMPARISON -->
        <div class="card border-0 shadow-sm p-4 p-md-5 bg-white rounded-4 mb-5">
          <div class="row align-items-center g-4">
            <div class="col-lg-5">
              <span class="badge bg-emerald-subtle text-emerald text-xs text-uppercase fw-bold px-3 py-1 mb-2">Direct Trading Edge</span>
              <h3 class="fw-bold text-dark mb-3">Why Farmers &amp; Dealers Choose CropDeal</h3>
              <p class="text-muted small mb-4">
                Traditional agricultural supply chains lose billions to multi-tiered middlemen, transit delays, and opaque pricing. CropDeal bridges the gap directly.
              </p>
              <div class="d-flex flex-column gap-2 small">
                <div class="d-flex align-items-center gap-2 text-dark fw-semibold">
                  <i class="bi bi-check-circle-fill text-emerald"></i> 100% Transparent farm-gate price discovery
                </div>
                <div class="d-flex align-items-center gap-2 text-dark fw-semibold">
                  <i class="bi bi-check-circle-fill text-emerald"></i> Zero commission taken from farmer payouts
                </div>
                <div class="d-flex align-items-center gap-2 text-dark fw-semibold">
                  <i class="bi bi-check-circle-fill text-emerald"></i> Instant digital GST invoices &amp; settlement receipts
                </div>
              </div>
            </div>

            <div class="col-lg-7">
              <div class="table-responsive border rounded-3 overflow-hidden">
                <table class="table table-hover align-middle mb-0 text-xs">
                  <thead class="table-light">
                    <tr>
                      <th class="py-3">Feature</th>
                      <th class="py-3 text-danger"><i class="bi bi-x-circle me-1"></i> Traditional Mandi</th>
                      <th class="py-3 text-emerald fw-bold"><i class="bi bi-check-circle me-1"></i> CropDeal Direct</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="fw-semibold">Middleman Commission</td>
                      <td class="text-danger">8% - 15% deducted</td>
                      <td class="text-emerald fw-bold">0% (Zero commission)</td>
                    </tr>
                    <tr>
                      <td class="fw-semibold">Payment Settlement</td>
                      <td class="text-muted">7 - 30 days credit delay</td>
                      <td class="text-emerald fw-bold">Instant Razorpay Bank Payout</td>
                    </tr>
                    <tr>
                      <td class="fw-semibold">Buyer Reach</td>
                      <td class="text-muted">Local district buyers only</td>
                      <td class="text-emerald fw-bold">Pan-India Verified Network</td>
                    </tr>
                    <tr>
                      <td class="fw-semibold">Documentation</td>
                      <td class="text-muted">Manual handwritten slips</td>
                      <td class="text-emerald fw-bold">Digital GST Invoices &amp; Receipts</td>
                    </tr>
                    <tr>
                      <td class="fw-semibold">Dispute Resolution</td>
                      <td class="text-muted">Opaque verbal arbitration</td>
                      <td class="text-emerald fw-bold">Secure Gateway Escrow Tracking</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <!-- FREQUENTLY ASKED QUESTIONS (INTERACTIVE FAQ) -->
        <div class="mb-5">
          <div class="text-center mb-4">
            <span class="badge bg-secondary-subtle text-secondary text-xs text-uppercase fw-bold px-3 py-1 mb-2">Got Questions?</span>
            <h2 class="fw-bold text-dark mb-2">Frequently Asked Questions</h2>
            <p class="text-muted small mx-auto" style="max-width: 500px;">
              Learn how CropDeal protects your agricultural transactions from payment to delivery.
            </p>
          </div>

          <div class="row justify-content-center">
            <div class="col-lg-8">
              <div class="d-flex flex-column gap-3">
                @for (faq of faqs; track $index) {
                  <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                    <button
                      type="button"
                      class="card-header bg-white py-3 px-4 d-flex justify-content-between align-items-center w-100 text-start border-0"
                      (click)="toggleFaq($index)">
                      <span class="fw-semibold text-dark text-sm">{{ faq.q }}</span>
                      <i class="bi fs-5 text-emerald" [class.bi-chevron-up]="expandedFaq() === $index" [class.bi-chevron-down]="expandedFaq() !== $index"></i>
                    </button>
                    @if (expandedFaq() === $index) {
                      <div class="card-body px-4 pt-0 pb-4 text-muted small border-top pt-3">
                        {{ faq.a }}
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          </div>
        </div>

        <!-- BOTTOM CALL TO ACTION BANNER -->
        <div class="cta-banner p-4 p-md-5 rounded-4 text-white text-center shadow-lg position-relative overflow-hidden">
          <div class="ambient-glow glow-1"></div>
          <div class="position-relative" style="z-index: 2;">
            <span class="badge bg-white text-emerald fw-bold text-uppercase px-3 py-1 mb-3 shadow-sm">
              <i class="bi bi-patch-check-fill me-1"></i> Start Trading Direct
            </span>
            <h2 class="display-6 fw-bold mb-3">Join the Future of Direct Agro Trade</h2>
            <p class="lead fs-6 text-white-90 mx-auto mb-4" style="max-width: 580px;">
              Whether you are a farmer with fresh produce or a dealer sourcing quality harvests, CropDeal gives you the fastest, most reliable platform in India.
            </p>
            <div class="d-flex justify-content-center flex-wrap gap-3">
              <a routerLink="/crops" class="btn btn-amber btn-lg px-4 py-2 fw-bold shadow">
                <i class="bi bi-cart4 me-1"></i> Browse Marketplace
              </a>
              @if (!authService.isLoggedIn()) {
                <a routerLink="/register" class="btn btn-outline-light btn-lg px-4 py-2 fw-semibold">
                  Create Free Account
                </a>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* Hero Wrapper Styles */
    .hero-wrapper {
      background: linear-gradient(135deg, #064e3b 0%, #065f46 45%, #047857 100%);
      border-radius: 0 0 32px 32px;
      margin-top: -1.5rem;
    }
    .hero-title {
      letter-spacing: -0.5px;
    }
    .text-amber-glow {
      color: #fbbf24;
      text-shadow: 0 0 20px rgba(251, 191, 36, 0.35);
    }
    .hero-badge {
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.25);
      backdrop-filter: blur(8px);
    }
    .live-pulse-dot {
      width: 8px;
      height: 8px;
      background-color: #34d399;
      border-radius: 50%;
      box-shadow: 0 0 0 4px rgba(52, 211, 153, 0.4);
    }
    .hero-cta-btn {
      transition: all 0.25s ease;
    }
    .hero-cta-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 24px -6px rgba(217, 119, 6, 0.5) !important;
    }

    /* Ambient Glow Background Orbs */
    .ambient-glow {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.35;
      pointer-events: none;
    }
    .glow-1 {
      width: 320px;
      height: 320px;
      background: #10b981;
      top: -60px;
      right: 10%;
    }
    .glow-2 {
      width: 260px;
      height: 260px;
      background: #f59e0b;
      bottom: -40px;
      left: 5%;
    }
    .glow-3 {
      width: 180px;
      height: 180px;
      background: #34d399;
      top: 40%;
      left: 30%;
    }

    /* Hero Showcase & Floating Cards */
    .hero-showcase-container {
      width: 340px;
      height: 340px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .hero-central-emblem {
      width: 170px;
      height: 170px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
      border: 3px solid rgba(255, 255, 255, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1;
    }
    .inner-icon-ring {
      width: 135px;
      height: 135px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
    }
    .hero-logo-img {
      width: 90px;
      height: 90px;
      object-fit: contain;
    }
    .floating-badge {
      position: absolute;
      z-index: 2;
    }
    .badge-top-left {
      top: -15px;
      left: -40px;
      min-width: 185px;
    }
    .badge-bottom-right {
      bottom: -15px;
      right: -35px;
      min-width: 200px;
    }
    .badge-bottom-left {
      bottom: 25px;
      left: -35px;
    }
    .mini-icon-circle {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
    }

    /* Stats Circles */
    .stat-circle {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    /* Process Step Badges */
    .step-badge {
      width: 44px;
      height: 44px;
      border-radius: 12px;
      background: #dcfce7;
      color: #15803d;
      font-weight: 800;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .step-badge-amber {
      background: #fef3c7;
      color: #b45309;
    }
    .step-badge-blue {
      background: #e0f2fe;
      color: #0369a1;
    }

    /* Feature Icons (Preserved images) */
    .feature-icon {
      width: 60px;
      height: 60px;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.04);
    }
    .feature-img {
      width: 40px;
      height: 40px;
      object-fit: contain;
    }

    /* CTA Banner */
    .cta-banner {
      background: linear-gradient(135deg, #064e3b 0%, #047857 60%, #059669 100%);
    }

    /* Colors and Utilities */
    .text-emerald-light {
      color: #6ee7b7 !important;
    }
    .text-white-90 {
      color: rgba(255, 255, 255, 0.92);
    }
    .text-white-75 {
      color: rgba(255, 255, 255, 0.78);
    }
    .border-white-15 {
      border-color: rgba(255, 255, 255, 0.18) !important;
    }
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .bg-amber-subtle {
      background-color: #fef3c7 !important;
    }
    .bg-secondary-subtle {
      background-color: #f1f5f9 !important;
    }
    .text-xxs {
      font-size: 0.68rem;
    }

    @media (max-width: 991px) {
      .hero-showcase-container {
        margin-top: 2rem;
      }
      .badge-top-left {
        left: 0;
      }
      .badge-bottom-right {
        right: 0;
      }
    }
  `]
})
export class HomeComponent {
  authService = inject(AuthService);

  expandedFaq = signal<number | null>(0);

  faqs = [
    {
      q: 'How are farmers paid and when does money reach the bank account?',
      a: 'When a dealer completes payment via Razorpay, our platform automatically triggers an instant settlement transfer directly into the verified bank account provided in the farmer\'s profile. An official digital settlement receipt is created simultaneously.'
    },
    {
      q: 'Are there any hidden cuts, auction fees, or middleman commissions?',
      a: 'Zero! CropDeal is strictly a direct farm-gate marketplace. The deal price listed by the farmer is the exact price negotiated and paid. We do not deduct any broker commission or auction fees.'
    },
    {
      q: 'How do dealers access their official purchase invoices?',
      a: 'As soon as the Razorpay transaction succeeds, an automated GST-compliant purchase invoice is generated and permanently stored under the dealer\'s "My Orders & Invoices" dashboard, sorted in reverse order with newest invoices right on page 1.'
    },
    {
      q: 'What payment methods does the Razorpay gateway support?',
      a: 'The gateway supports UPI (Google Pay, PhonePe, Paytm, BHIM), dynamic QR Code scan, Credit & Debit Cards (Visa, MasterCard, RuPay), Net Banking from all major Indian banks, and leading digital wallets.'
    },
    {
      q: 'How does CropDeal verify user profiles?',
      a: 'Platform administrators verify KYC information, mobile numbers, and bank account details for both farmers and dealers before trade settlement privileges are activated.'
    }
  ];

  toggleFaq(index: number) {
    if (this.expandedFaq() === index) {
      this.expandedFaq.set(null);
    } else {
      this.expandedFaq.set(index);
    }
  }
}
