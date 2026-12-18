export type CropStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD';

export interface CropRequest {
  cropName: string;
  cropType: string;
  quantity: number;
  price: number;
  location: string;
  status?: CropStatus;
}

export interface CropResponse {
  cropId: number;
  farmerId: number;
  cropName: string;
  cropType: string;
  quantity: number;
  price: number;
  location: string;
  status: CropStatus;
}

