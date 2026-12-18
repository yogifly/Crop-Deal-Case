import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserProfileDto } from '../../../core/models/user.model';
import { UserRole } from '../../../core/models/auth.model';

@Component({
  selector: 'app-user-directory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">User Management</h3>
          <p class="text-muted small mb-0">Platform Admin View &bull; Monitor registered farmers, dealers, and staff</p>
        </div>

        <div class="d-flex align-items-center gap-2">
          <label class="text-muted small fw-semibold text-uppercase mb-0">Role Filter:</label>
          <select class="form-select form-select-sm" style="min-width: 140px;" [(ngModel)]="roleFilter" (change)="loadUsers()">
            <option value="">All Roles</option>
            <option value="FARMER">Farmers</option>
            <option value="DEALER">Dealers</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading user accounts...</p>
        </div>
      } @else if (users().length === 0) {
        <div class="card border-0 shadow-sm p-5 text-center bg-white rounded-4">
          <div class="mb-3">
            <i class="bi bi-people fs-1 text-emerald"></i>
          </div>
          <h5 class="fw-bold text-dark mb-1">No users found</h5>
          <p class="text-muted small mb-0">No registered users matched the selected filter.</p>
        </div>
      } @else {
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Bank Details</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (user of users(); track (user.userId || user.id)) {
                  <tr>
                    <td><span class="badge bg-secondary">#{{ user.userId || user.id }}</span></td>
                    <td class="fw-bold text-dark">{{ user.name }}</td>
                    <td class="text-muted">{{ user.email }}</td>
                    <td>
                      <!-- Complementary Badges: Emerald for Farmers, Amber for Dealers -->
                      <span class="badge"
                        [ngClass]="{
                          'badge-emerald': user.role === 'FARMER',
                          'badge-amber': user.role === 'DEALER',
                          'bg-secondary': user.role === 'ADMIN'
                        }">
                        {{ user.role }}
                      </span>
                    </td>
                    <td>
                      @if (user.bankAccountNo) {
                        <span class="badge badge-emerald">
                          <i class="bi bi-bank me-1"></i>
                          {{ user.bankName ? user.bankName : 'Added' }}
                        </span>
                      } @else {
                        <span class="badge bg-secondary-subtle text-secondary border">None</span>
                      }
                    </td>
                    <td>
                      <span class="badge" [ngClass]="user.active ? 'badge-emerald' : 'bg-danger'">
                        {{ user.active ? 'Active' : 'Suspended' }}
                      </span>
                    </td>
                    <td class="text-end">
                      <div class="btn-group btn-group-sm">
                        <button 
                          class="btn"
                          [ngClass]="user.active ? 'btn-outline-amber' : 'btn-outline-emerald'"
                          (click)="toggleStatus(user)">
                          {{ user.active ? 'Suspend' : 'Activate' }}
                        </button>
                        <button class="btn btn-outline-danger" (click)="deleteUser(user.userId || user.id || 0)">
                          <i class="bi bi-trash"></i> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `
})
export class UserDirectoryComponent implements OnInit {
  private userService = inject(UserService);
  private toastService = inject(ToastService);

  users = signal<UserProfileDto[]>([]);
  loading = signal(true);
  roleFilter: UserRole | '' = '';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    if (this.roleFilter) {
      this.userService.getUsersByRole(this.roleFilter).subscribe({
        next: (data) => {
          this.users.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.toastService.error('Failed to load users.');
        }
      });
    } else {
      this.userService.getAllUsers().subscribe({
        next: (data) => {
          this.users.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.toastService.error('Failed to load users.');
        }
      });
    }
  }

  toggleStatus(user: UserProfileDto) {
    const targetId = user.userId || user.id;
    if (!targetId) return;
    const newStatus = !user.active;
    this.userService.toggleUserStatus(targetId, newStatus).subscribe({
      next: () => {
        this.toastService.info(`User status updated.`);
        this.loadUsers();
      },
      error: () => {
        this.toastService.error('Failed to update status.');
      }
    });
  }

  deleteUser(id: number) {
    if (!confirm(`Delete user #${id}?`)) return;

    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.toastService.success(`User #${id} deleted.`);
        this.loadUsers();
      },
      error: () => {
        this.toastService.error('Failed to delete user.');
      }
    });
  }
}
