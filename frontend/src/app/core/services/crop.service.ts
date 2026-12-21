import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CropRequest, CropResponse, CropStatus } from '../models/crop.model';

export interface ParsedCropFilter {
  cropName?: string | null;
  cropType?: string | null;
  location?: string | null;
  maxPrice?: number | null;
  status?: string | null;
  sortBy?: string | null;
}

export interface NaturalLanguageSearchResponse {
  originalQuery: string;
  filters: ParsedCropFilter;
  aiUsed: boolean;
  interpretation: string;
  crops: CropResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class CropService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/crops`;

  publishCrop(request: CropRequest): Observable<CropResponse> {
    return this.http.post<CropResponse>(this.baseUrl, request);
  }

  getAllCrops(): Observable<CropResponse[]> {
    return this.http.get<CropResponse[]>(`${this.baseUrl}/all`);
  }

  searchCrops(query?: string, location?: string, status?: CropStatus): Observable<CropResponse[]> {
    let params = new HttpParams();
    if (query && query.trim()) {
      params = params.set('cropType', query.trim());
      params = params.set('cropName', query.trim());
    }
    if (location && location.trim()) {
      params = params.set('location', location.trim());
    }
    if (status) {
      params = params.set('status', status);
    }
    return this.http.get<CropResponse[]>(this.baseUrl, { params });
  }

  getCropById(cropId: number): Observable<CropResponse> {
    return this.http.get<CropResponse>(`${this.baseUrl}/${cropId}`);
  }

  getCropsByFarmer(farmerId: number): Observable<CropResponse[]> {
    return this.http.get<CropResponse[]>(`${this.baseUrl}/farmer/${farmerId}`);
  }

  updateCrop(cropId: number, request: CropRequest): Observable<CropResponse> {
    return this.http.put<CropResponse>(`${this.baseUrl}/${cropId}`, request);
  }

  updateCropStatus(cropId: number, status: CropStatus): Observable<CropResponse> {
    return this.http.patch<CropResponse>(`${this.baseUrl}/${cropId}/status?status=${status}`, {});
  }

  deleteCrop(cropId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${cropId}`);
  }

  aiSearchCrops(query: string): Observable<NaturalLanguageSearchResponse> {
    return this.http.post<NaturalLanguageSearchResponse>(`${environment.apiUrl}/ai/crops/search`, { query });
  }
}

