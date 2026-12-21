import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface RagSourceMatch {
  source: string;
  chunkIndex: number;
  score: number;
  excerpt: string;
}

export interface RagAskResponse {
  question: string;
  answer: string;
  aiGenerated: boolean;
  vectorStore: string;
  embedModel: string;
  sources: RagSourceMatch[];
}

export interface RagStatusResponse {
  indexed: boolean;
  pineconeConfigured: boolean;
  vectorStore: string;
  indexName: string;
  embedModel: string;
  chunkCount: number;
  chunkSize: number;
  chunkOverlap: number;
  documents: string[];
}

@Injectable({
  providedIn: 'root'
})
export class RagService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/ai/rag`;

  askPolicyQuestion(question: string): Observable<RagAskResponse> {
    return this.http.post<RagAskResponse>(`${this.baseUrl}/ask`, { question });
  }

  ingestPolicies(): Observable<RagStatusResponse> {
    return this.http.post<RagStatusResponse>(`${this.baseUrl}/ingest`, {});
  }

  getStatus(): Observable<RagStatusResponse> {
    return this.http.get<RagStatusResponse>(`${this.baseUrl}/status`);
  }
}
