import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminReportResponse, Invoice, Receipt } from '../models/reporting.model';

@Injectable({
  providedIn: 'root'
})
export class ReportingService {
  private http = inject(HttpClient);
  private invoicesUrl = `${environment.apiUrl}/invoices`;
  private receiptsUrl = `${environment.apiUrl}/receipts`;
  private adminReportsUrl = `${environment.apiUrl}/admin/reports`;

  // Invoices (Dealer / Admin)
  getDealerInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.invoicesUrl}/dealer`);
  }

  getInvoiceByTransactionId(transactionId: number): Observable<Invoice> {
    return this.http.get<Invoice>(`${this.invoicesUrl}/${transactionId}`);
  }

  getAllInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(this.invoicesUrl);
  }

  // Receipts (Farmer / Admin)
  getFarmerReceipts(): Observable<Receipt[]> {
    return this.http.get<Receipt[]>(`${this.receiptsUrl}/farmer`);
  }

  getReceiptByTransactionId(transactionId: number): Observable<Receipt> {
    return this.http.get<Receipt>(`${this.receiptsUrl}/${transactionId}`);
  }

  getAllReceipts(): Observable<Receipt[]> {
    return this.http.get<Receipt[]>(this.receiptsUrl);
  }

  // Admin Reports
  getAdminReport(): Observable<AdminReportResponse> {
    return this.http.get<AdminReportResponse>(this.adminReportsUrl);
  }

  exportReportCsv(): Observable<Blob> {
    return this.http.get(this.adminReportsUrl + '/export', {
      responseType: 'blob'
    });
  }
}

