import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InitiateTransactionRequest, TransactionResponse } from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/transactions`;

  initiateTransaction(request: InitiateTransactionRequest): Observable<TransactionResponse> {
    return this.http.post<TransactionResponse>(this.baseUrl, request);
  }

  getTransactionById(transactionId: number): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`${this.baseUrl}/${transactionId}`);
  }

  getDealerTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.baseUrl}/dealer`);
  }

  getFarmerTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.baseUrl}/farmer`);
  }

  getAllTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(this.baseUrl);
  }

  handleCallback(
    transactionId: number,
    params: {
      razorpay_payment_id?: string;
      razorpay_payment_link_id?: string;
      razorpay_payment_link_status?: string;
      razorpay_signature?: string;
    }
  ): Observable<TransactionResponse> {
    let httpParams = new HttpParams();
    if (params.razorpay_payment_id) {
      httpParams = httpParams.set('razorpay_payment_id', params.razorpay_payment_id);
    }
    if (params.razorpay_payment_link_id) {
      httpParams = httpParams.set('razorpay_payment_link_id', params.razorpay_payment_link_id);
    }
    if (params.razorpay_payment_link_status) {
      httpParams = httpParams.set('razorpay_payment_link_status', params.razorpay_payment_link_status);
    }
    if (params.razorpay_signature) {
      httpParams = httpParams.set('razorpay_signature', params.razorpay_signature);
    }

    return this.http.get<TransactionResponse>(`${this.baseUrl}/${transactionId}/callback`, {
      params: httpParams
    });
  }
}

