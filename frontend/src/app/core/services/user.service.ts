import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { BankDetailsDto, UserProfileDto } from '../models/user.model';
import { UserRole } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/users`;

  private normalizeUser(u: UserProfileDto): UserProfileDto {
    const id = u.userId ?? u.id;
    return { ...u, id, userId: id };
  }

  getUserProfile(id: number): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`${this.baseUrl}/${id}`).pipe(
      map(u => this.normalizeUser(u))
    );
  }

  updateUserName(id: number, name: string): Observable<UserProfileDto> {
    return this.http.put<UserProfileDto>(`${this.baseUrl}/${id}`, { name }).pipe(
      map(u => this.normalizeUser(u))
    );
  }

  updateBankDetails(id: number, bankDetails: BankDetailsDto): Observable<UserProfileDto> {
    return this.http.put<UserProfileDto>(`${this.baseUrl}/${id}/bank-details`, bankDetails).pipe(
      map(u => this.normalizeUser(u))
    );
  }

  getAllUsers(): Observable<UserProfileDto[]> {
    return this.http.get<UserProfileDto[]>(this.baseUrl).pipe(
      map(users => (users || []).map(u => this.normalizeUser(u)))
    );
  }

  getUsersByRole(role: UserRole): Observable<UserProfileDto[]> {
    return this.http.get<UserProfileDto[]>(`${this.baseUrl}/role/${role}`).pipe(
      map(users => (users || []).map(u => this.normalizeUser(u)))
    );
  }

  toggleUserStatus(id: number, active: boolean): Observable<UserProfileDto> {
    return this.http.patch<UserProfileDto>(`${this.baseUrl}/${id}/status?active=${active}`, {}).pipe(
      map(u => this.normalizeUser(u))
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
