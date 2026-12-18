export type PaymentMethod = 'UPI' | 'NET_BANKING' | 'CREDIT_CARD';
export type TransactionStatus = 'INITIATED' | 'SUCCESS' | 'FAILED';

export interface InitiateTransactionRequest {
  cropId: number;
  paymentMethod: PaymentMethod;
}

export interface TransactionResponse {
  transactionId: number;
  cropId: number;
  dealerId: number;
  farmerId: number;
  amount: number;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  failureReason?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpayKeyId?: string;
  currency: string;
  paymentLinkId?: string;
  paymentLinkUrl?: string;
}

