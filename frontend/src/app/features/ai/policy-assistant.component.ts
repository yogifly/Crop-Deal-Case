import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../core/services/auth.service';
import { RagAskResponse, RagService, RagSourceMatch } from '../../core/services/rag.service';
import { ToastService } from '../../core/services/toast.service';

interface CitationItem {
  index: number;
  title: string;
  excerpt: string;
}

interface ChatTurn {
  id: number;
  question: string;
  formattedAnswer: SafeHtml;
  citations: CitationItem[];
  expandedCitationIndex: number | null;
}

@Component({
  selector: 'app-policy-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <!-- Clean Header -->
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <div class="d-flex align-items-center gap-2 mb-1">
            <span class="badge bg-emerald-subtle text-emerald fw-bold text-uppercase px-2 py-1">
              <i class="bi bi-stars me-1"></i> CropDeal Help Assistant
            </span>
            @if (authService.userRole()) {
              <span class="badge bg-light text-dark border text-uppercase px-2 py-1">
                {{ authService.userRole() }} Access
              </span>
            }
          </div>
          <h3 class="fw-bold text-dark mb-1">Policy &amp; User Guide Assistant</h3>
          <p class="text-muted small mb-0">
            Get instant, simple answers tailored to your CropDeal role.
          </p>
        </div>

        @if (authService.hasRole(['ADMIN'])) {
          <button
            type="button"
            class="btn btn-outline-emerald px-3 py-2 fw-semibold"
            [disabled]="ingesting()"
            (click)="reindexPolicies()">
            @if (ingesting()) {
              <span class="spinner-border spinner-border-sm me-1" role="status"></span>
              Syncing...
            } @else {
              <i class="bi bi-arrow-repeat me-1"></i>
              Sync Policy Guides
            }
          </button>
        }
      </div>

      <div class="row g-4">
        <!-- Left Sidebar: Friendly Guides & Quick Questions -->
        <div class="col-lg-4">
          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white mb-4">
            <h6 class="fw-bold text-dark mb-3">
              <i class="bi bi-journal-check text-emerald me-1"></i> Topics Covered
            </h6>
            <div class="d-flex flex-column gap-2 small">
              <div class="d-flex align-items-center gap-2 bg-light rounded-3 px-3 py-2 border">
                <i class="bi bi-person-check-fill text-emerald"></i>
                <span class="fw-medium text-dark">User Guide &amp; Bank Setup</span>
              </div>
              <div class="d-flex align-items-center gap-2 bg-light rounded-3 px-3 py-2 border">
                <i class="bi bi-basket2-fill text-emerald"></i>
                <span class="fw-medium text-dark">Crop Listing &amp; Relist Rules</span>
              </div>
              <div class="d-flex align-items-center gap-2 bg-light rounded-3 px-3 py-2 border">
                <i class="bi bi-credit-card-fill text-amber"></i>
                <span class="fw-medium text-dark">Payments, Invoices &amp; Refunds</span>
              </div>
              @if (authService.hasRole(['ADMIN'])) {
                <div class="d-flex align-items-center gap-2 bg-light rounded-3 px-3 py-2 border">
                  <i class="bi bi-shield-check text-secondary"></i>
                  <span class="fw-medium text-dark">Admin Compliance &amp; Audit</span>
                </div>
              }
            </div>
          </div>

          <div class="card border-0 shadow-sm rounded-4 p-4 bg-white">
            <h6 class="fw-bold text-dark mb-3">
              <i class="bi bi-lightbulb text-amber me-1"></i> Quick Questions
            </h6>
            <div class="d-flex flex-column gap-2">
              @for (q of sampleQuestions(); track q) {
                <button
                  type="button"
                  class="btn btn-light text-start border small py-2 px-3 rounded-3"
                  [disabled]="asking()"
                  (click)="askSample(q)">
                  <i class="bi bi-chat-dots text-emerald me-2"></i>{{ q }}
                </button>
              }
            </div>
          </div>
        </div>

        <!-- Right Main Area: Clean Q&A Conversation -->
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm rounded-4 bg-white d-flex flex-column" style="min-height: 540px;">
            <div class="p-4 flex-grow-1 overflow-auto d-flex flex-column gap-4" style="max-height: 580px;">
              @if (history().length === 0) {
                <div class="text-center my-auto py-5">
                  <div class="rag-hero-badge mx-auto mb-3">
                    <i class="bi bi-robot fs-2 text-emerald"></i>
                  </div>
                  <h5 class="fw-bold text-dark mb-1">How can we help you today?</h5>
                  <p class="text-muted small mx-auto mb-0" style="max-width: 420px;">
                    Ask any question about buying crops, selling harvests, adding bank details, or payment status.
                  </p>
                </div>
              }

              @for (turn of history(); track turn.id) {
                <div class="d-flex flex-column gap-2">
                  <!-- User Question -->
                  <div class="align-self-end bg-forest-emerald text-white px-3 py-2 rounded-3 shadow-sm" style="max-width: 85%;">
                    <div class="small fw-semibold">{{ turn.question }}</div>
                  </div>

                  <!-- Formatted Assistant Answer -->
                  <div class="align-self-start bg-light border p-3 rounded-3" style="max-width: 92%;">
                    <div class="d-flex align-items-center gap-2 mb-2">
                      <span class="badge bg-emerald-subtle text-emerald text-xxs">
                        <i class="bi bi-stars me-1"></i> CropDeal Assistant
                      </span>
                    </div>
                    <div class="text-dark small rag-answer-body" [innerHTML]="turn.formattedAnswer"></div>

                    @if (turn.citations.length > 0) {
                      <div class="mt-2 pt-2 border-top">
                        <div class="d-flex flex-wrap align-items-center gap-2">
                          <span class="text-xxs text-muted fw-semibold">Citations:</span>
                          @for (cit of turn.citations; track cit.index) {
                            <button
                              type="button"
                              class="btn btn-sm py-0 px-2 rounded-pill border text-xxs d-inline-flex align-items-center gap-1"
                              [ngClass]="turn.expandedCitationIndex === cit.index ? 'btn-emerald text-white' : 'bg-white text-dark'"
                              (click)="toggleCitation(turn, cit.index)">
                              <span class="fw-bold">[{{ cit.index }}]</span>
                              <span>{{ cit.title }}</span>
                            </button>
                          }
                        </div>

                        @if (getExpandedCitation(turn); as activeCit) {
                          <div class="mt-2 p-2 bg-white border rounded-2 text-xs text-muted">
                            <div class="fw-semibold text-dark mb-1">
                              <i class="bi bi-quote text-emerald me-1"></i>[{{ activeCit.index }}] {{ activeCit.title }}
                            </div>
                            <div>{{ activeCit.excerpt }}</div>
                          </div>
                        }
                      </div>
                    }
                  </div>
                </div>
              }

              @if (asking()) {
                <div class="align-self-start bg-light border px-3 py-2 rounded-3 small text-muted d-flex align-items-center gap-2">
                  <span class="spinner-border spinner-border-sm text-emerald" role="status"></span>
                  Finding the answer for you...
                </div>
              }
            </div>

            <!-- Question Input Bar -->
            <div class="p-3 border-top bg-light rounded-bottom-4">
              <div class="input-group">
                <input
                  type="text"
                  class="form-control"
                  [(ngModel)]="questionInput"
                  (keyup.enter)="submitQuestion()"
                  [disabled]="asking()"
                  placeholder="Ask a question (e.g., How do I add bank details?)...">
                <button
                  type="button"
                  class="btn btn-emerald px-4 fw-semibold"
                  [disabled]="asking() || !questionInput.trim()"
                  (click)="submitQuestion()">
                  <i class="bi bi-send me-1"></i> Ask
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bg-emerald-subtle {
      background-color: #dcfce7 !important;
    }
    .bg-forest-emerald {
      background: linear-gradient(135deg, #14532d 0%, #15803d 100%);
    }
    .rag-hero-badge {
      width: 68px;
      height: 68px;
      border-radius: 50%;
      background: #dcfce7;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rag-answer-body {
      line-height: 1.6;
    }
    :host ::ng-deep .rag-answer-body p {
      margin-bottom: 0.5rem;
    }
    :host ::ng-deep .rag-answer-body p:last-child {
      margin-bottom: 0;
    }
    :host ::ng-deep .rag-answer-body ul {
      margin: 0.35rem 0 0.6rem 0;
      padding-left: 1.25rem;
    }
    :host ::ng-deep .rag-answer-body li {
      margin-bottom: 0.25rem;
    }
    .text-xxs {
      font-size: 0.72rem;
    }
  `]
})
export class PolicyAssistantComponent {
  authService = inject(AuthService);
  private ragService = inject(RagService);
  private toastService = inject(ToastService);
  private sanitizer = inject(DomSanitizer);

  history = signal<ChatTurn[]>([]);
  asking = signal(false);
  ingesting = signal(false);
  questionInput = '';

  sampleQuestions = computed(() => {
    const role = this.authService.userRole();
    if (role === 'FARMER') {
      return [
        'Can a farmer edit or delete a SOLD crop listing?',
        'How do I restock a sold crop using Relist Stock?',
        'What bank details are required to receive payouts?',
        'How do I view my payout settlement receipts?'
      ];
    }
    if (role === 'ADMIN') {
      return [
        'How can an Admin suspend or activate user accounts?',
        'What information is included in Admin CSV reports?',
        'Why did a payment fail immediately during checkout?',
        'Can a farmer edit or delete a SOLD crop listing?'
      ];
    }
    return [
      'What are the steps for a dealer to buy a crop via Razorpay?',
      'Why did my payment fail immediately during checkout?',
      'What bank details are required before trading?',
      'Where can I download my GST purchase invoices?'
    ];
  });

  reindexPolicies() {
    this.ingesting.set(true);
    this.ragService.ingestPolicies().subscribe({
      next: (res) => {
        this.ingesting.set(false);
        this.toastService.success(`Synced ${res.chunkCount} policy sections successfully.`);
      },
      error: (err) => {
        this.ingesting.set(false);
        this.toastService.error(err.error?.message || 'Unable to sync policy guides right now.');
      }
    });
  }

  askSample(q: string) {
    this.questionInput = q;
    this.submitQuestion();
  }

  submitQuestion() {
    const q = this.questionInput.trim();
    if (!q || this.asking()) return;

    this.asking.set(true);
    this.questionInput = '';
    this.ragService.askPolicyQuestion(q).subscribe({
      next: (res: RagAskResponse) => {
        this.asking.set(false);
        this.history.update(list => [
          ...list,
          {
            id: Date.now(),
            question: res.question,
            formattedAnswer: this.formatAnswerHtml(res.answer),
            citations: this.buildCitations(res.sources || []),
            expandedCitationIndex: null
          }
        ]);
      },
      error: (err) => {
        this.asking.set(false);
        this.toastService.error(err.error?.message || 'Unable to fetch an answer right now. Please try again.');
      }
    });
  }

  toggleCitation(turn: ChatTurn, index: number) {
    turn.expandedCitationIndex = turn.expandedCitationIndex === index ? null : index;
  }

  getExpandedCitation(turn: ChatTurn): CitationItem | undefined {
    if (turn.expandedCitationIndex == null) return undefined;
    return turn.citations.find(c => c.index === turn.expandedCitationIndex);
  }

  private buildCitations(sources: RagSourceMatch[]): CitationItem[] {
    const labelMap: Record<string, string> = {
      'CropDeal_User_Guide_and_Onboarding.pdf': 'User Guide & Onboarding',
      'CropDeal_Trading_and_Listing_Policy.pdf': 'Trading & Listing Policy',
      'CropDeal_Payment_Settlement_and_Refund_Policy.pdf': 'Payment & Refund Policy',
      'CropDeal_Platform_Compliance_and_FAQ.pdf': 'Admin Compliance & FAQ'
    };

    const items: CitationItem[] = [];
    const seenExcerpts = new Set<string>();
    for (const s of sources) {
      if (!s.source || !s.excerpt) continue;
      if (seenExcerpts.has(s.excerpt)) continue;
      seenExcerpts.add(s.excerpt);
      items.push({
        index: items.length + 1,
        title: labelMap[s.source] || s.source.replace(/\.pdf$/i, '').replace(/_/g, ' '),
        excerpt: s.excerpt
      });
      if (items.length >= 3) break;
    }
    return items;
  }

  private formatAnswerHtml(raw: string): SafeHtml {
    if (!raw) return '';

    // Escape HTML first to prevent XSS
    const escaped = raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Remove trailing raw "Source: ... Chunk #..." line if LLM included one
    const cleaned = escaped
      .replace(/\*\*Source:\*\*[^\n]*/gi, '')
      .replace(/,\s*Chunk\s*#\d+/gi, '')
      .trim();

    const lines = cleaned.split(/\r?\n/);
    const htmlParts: string[] = [];
    let inList = false;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        continue;
      }

      const inlineFormatted = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code class="bg-white px-1 rounded border text-emerald">$1</code>');

      const bulletMatch = inlineFormatted.match(/^[-*•]\s+(.*)$/);
      if (bulletMatch) {
        if (!inList) {
          htmlParts.push('<ul>');
          inList = true;
        }
        htmlParts.push(`<li>${bulletMatch[1]}</li>`);
      } else {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push(`<p>${inlineFormatted}</p>`);
      }
    }

    if (inList) {
      htmlParts.push('</ul>');
    }

    return this.sanitizer.bypassSecurityTrustHtml(htmlParts.join(''));
  }
}
