export interface Invoice {
  invoiceId: number;
  transactionId: number;
  cropId: number;
  dealerId: number;
  farmerId?: number;
  dealerName?: string;
  farmerName?: string;
  cropName?: string;
  cropType?: string;
  amount: number;
  date: string;
}

export interface Receipt {
  receiptId: number;
  transactionId: number;
  cropId: number;
  dealerId?: number;
  farmerId: number;
  dealerName?: string;
  farmerName?: string;
  cropName?: string;
  cropType?: string;
  amount: number;
  date: string;
}

export interface AdminReportResponse {
  totalInvoices: number;
  totalReceipts: number;
  totalTradingVolume: number;
  averageTransactionAmount: number;
  generatedAt?: string;
  recentInvoices: Invoice[];
  recentReceipts: Receipt[];
}

