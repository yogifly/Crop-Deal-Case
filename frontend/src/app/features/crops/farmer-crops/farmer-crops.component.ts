import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CropService } from '../../../core/services/crop.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { CropRequest, CropResponse, CropStatus } from '../../../core/models/crop.model';

@Component({
  selector: 'app-farmer-crops',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container py-4">
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 class="fw-bold text-dark mb-1">My Crop Listings</h3>
          <p class="text-muted small mb-0">Publish and manage your harvests for dealer buyers</p>
        </div>

        <button class="btn btn-emerald px-4 py-2 shadow-sm" (click)="openCreateModal()">
          <i class="bi bi-plus-lg"></i> Add New Crop
        </button>
      </div>

      <!-- Crops Table -->
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-success" role="status"></div>
          <p class="text-muted small mt-2">Loading your crop inventory...</p>
        </div>
      } @else if (crops().length === 0) {
        <div class="card border-0 shadow-sm p-5 text-center bg-white rounded-4">
          <div class="mb-3">
            <i class="bi bi-flower2 fs-1 text-emerald"></i>
          </div>
          <h5 class="fw-bold text-dark mb-1">No crops listed yet</h5>
          <p class="text-muted small mb-3">Add your first harvest to start receiving purchases from dealers.</p>
          <div>
            <button class="btn btn-emerald px-4" (click)="openCreateModal()">
              <i class="bi bi-plus-lg"></i> Add Harvest Now
            </button>
          </div>
        </div>
      } @else {
        <div class="card border-0 shadow-sm rounded-4 overflow-hidden bg-white">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Crop Name</th>
                  <th>Category</th>
                  <th>Quantity</th>
                  <th>Price (₹)</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (crop of crops(); track crop.cropId) {
                  <tr>
                    <td class="fw-bold text-dark">{{ crop.cropName }}</td>
                    <td><span class="badge bg-light text-dark border">{{ crop.cropType }}</span></td>
                    <td><span class="fw-semibold">{{ crop.quantity }}</span> units</td>
                    <td class="fw-bold text-amber fs-6">₹{{ crop.price }}</td>
                    <td><i class="bi bi-geo-alt-fill text-danger me-1 small"></i>{{ crop.location }}</td>
                    <td>
                      <span class="badge"
                        [ngClass]="{
                          'badge-emerald': crop.status === 'AVAILABLE',
                          'badge-amber': crop.status === 'RESERVED',
                          'bg-secondary': crop.status === 'SOLD'
                        }">
                        {{ crop.status }}
                      </span>
                    </td>
                    <td class="text-end">
                      @if (crop.status === 'SOLD') {
                        <button
                          class="btn btn-outline-emerald btn-sm"
                          (click)="relistCrop(crop)"
                          title="Publish a new listing with these crop details">
                          <i class="bi bi-arrow-repeat me-1"></i> Relist Stock
                        </button>
                      } @else {
                        <div class="btn-group btn-group-sm">
                          <button class="btn btn-outline-secondary" (click)="toggleStatus(crop)" title="Toggle Status">
                            {{ crop.status === 'AVAILABLE' ? 'Reserve' : 'Make Available' }}
                          </button>
                          <button class="btn btn-outline-emerald" (click)="openEditModal(crop)">
                            <i class="bi bi-pencil"></i> Edit
                          </button>
                          <button class="btn btn-outline-danger" (click)="deleteCrop(crop.cropId)">
                            <i class="bi bi-trash"></i> Delete
                          </button>
                        </div>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- Material Add / Edit Modal -->
      @if (showModal()) {
        <div class="modal fade show d-block bg-dark bg-opacity-50" tabindex="-1">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 rounded-4">
              <div class="modal-header bg-forest-emerald text-white py-3 px-4">
                <h5 class="modal-title fw-bold fs-6">
                  <i class="bi bi-flower2 me-1"></i>
                  {{ isEditing() ? 'Edit Crop Listing' : 'Publish New Crop' }}
                </h5>
                <button type="button" class="btn-close btn-close-white" (click)="closeModal()"></button>
              </div>

              <form (ngSubmit)="saveCrop()" novalidate>
                <div class="modal-body p-4">
                  <div class="mb-3">
                    <label class="form-label">Crop Name <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      #cropNameCtrl="ngModel"
                      class="form-control"
                      [class.is-invalid]="(cropNameCtrl.invalid || !formRequest.cropName.trim()) && (cropNameCtrl.touched || submitted())"
                      [(ngModel)]="formRequest.cropName"
                      name="cropName"
                      required
                      placeholder="e.g. Basmati Rice, Organic Wheat">
                    @if ((cropNameCtrl.invalid || !formRequest.cropName.trim()) && (cropNameCtrl.touched || submitted())) {
                      <div class="field-error-text">
                        <i class="bi bi-exclamation-circle-fill"></i>
                        <span>Crop name is required.</span>
                      </div>
                    }
                  </div>

                  <div class="mb-3">
                    <label class="form-label">Category / Produce Type <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      #cropTypeCtrl="ngModel"
                      class="form-control"
                      [class.is-invalid]="(cropTypeCtrl.invalid || !formRequest.cropType.trim()) && (cropTypeCtrl.touched || submitted())"
                      [(ngModel)]="formRequest.cropType"
                      name="cropType"
                      required
                      placeholder="e.g. Grains, Vegetables, Fruits">
                    @if ((cropTypeCtrl.invalid || !formRequest.cropType.trim()) && (cropTypeCtrl.touched || submitted())) {
                      <div class="field-error-text">
                        <i class="bi bi-exclamation-circle-fill"></i>
                        <span>Category / produce type is required.</span>
                      </div>
                    }
                  </div>

                  <div class="row g-3 mb-3">
                    <div class="col-6">
                      <label class="form-label">Quantity (units) <span class="text-danger">*</span></label>
                      <input
                        type="number"
                        #qtyCtrl="ngModel"
                        class="form-control"
                        [class.is-invalid]="(qtyCtrl.invalid || !formRequest.quantity || formRequest.quantity < 1) && (qtyCtrl.touched || submitted())"
                        [(ngModel)]="formRequest.quantity"
                        name="quantity"
                        required
                        min="1">
                      @if ((qtyCtrl.invalid || !formRequest.quantity || formRequest.quantity < 1) && (qtyCtrl.touched || submitted())) {
                        <div class="field-error-text">
                          <i class="bi bi-exclamation-circle-fill"></i>
                          <span>Quantity must be at least 1.</span>
                        </div>
                      }
                    </div>
                    <div class="col-6">
                      <label class="form-label">Total Price (₹) <span class="text-danger">*</span></label>
                      <input
                        type="number"
                        #priceCtrl="ngModel"
                        class="form-control"
                        [class.is-invalid]="(priceCtrl.invalid || !formRequest.price || formRequest.price < 1) && (priceCtrl.touched || submitted())"
                        [(ngModel)]="formRequest.price"
                        name="price"
                        required
                        min="1">
                      @if ((priceCtrl.invalid || !formRequest.price || formRequest.price < 1) && (priceCtrl.touched || submitted())) {
                        <div class="field-error-text">
                          <i class="bi bi-exclamation-circle-fill"></i>
                          <span>Price must be at least ₹1.</span>
                        </div>
                      }
                    </div>
                  </div>

                  <div class="mb-3">
                    <label class="form-label">Location / Farm City <span class="text-danger">*</span></label>
                    <input
                      type="text"
                      #locationCtrl="ngModel"
                      class="form-control"
                      [class.is-invalid]="(locationCtrl.invalid || !formRequest.location.trim()) && (locationCtrl.touched || submitted())"
                      [(ngModel)]="formRequest.location"
                      name="location"
                      required
                      placeholder="e.g. Karnal, Haryana">
                    @if ((locationCtrl.invalid || !formRequest.location.trim()) && (locationCtrl.touched || submitted())) {
                      <div class="field-error-text">
                        <i class="bi bi-exclamation-circle-fill"></i>
                        <span>Location is required.</span>
                      </div>
                    }
                  </div>

                  @if (isEditing()) {
                    <div class="mb-2">
                      <label class="form-label">Listing Status</label>
                      <select class="form-select" [(ngModel)]="formRequest.status" name="status">
                        <option value="AVAILABLE">AVAILABLE</option>
                        <option value="RESERVED">RESERVED</option>
                      </select>
                    </div>
                  }
                </div>

                <div class="modal-footer px-4 py-3 bg-light">
                  <button type="button" class="btn btn-outline-secondary btn-sm px-3" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="btn btn-emerald btn-sm px-4 fw-semibold" [disabled]="submitting()">
                    <i class="bi bi-check2-circle me-1"></i>
                    {{ submitting() ? 'Saving...' : (isEditing() ? 'Update Listing' : 'Publish Crop') }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .bg-forest-emerald {
      background: linear-gradient(135deg, #14532d 0%, #15803d 100%);
    }
  `]
})
export class FarmerCropsComponent implements OnInit {
  private authService = inject(AuthService);
  private cropService = inject(CropService);
  private toastService = inject(ToastService);

  crops = signal<CropResponse[]>([]);
  loading = signal(true);
  showModal = signal(false);
  isEditing = signal(false);
  submitting = signal(false);
  submitted = signal(false);
  currentEditingId: number | null = null;

  formRequest: CropRequest = {
    cropName: '',
    cropType: '',
    quantity: 1,
    price: 100,
    location: '',
    status: 'AVAILABLE'
  };

  ngOnInit() {
    this.loadFarmerCrops();
  }

  loadFarmerCrops() {
    const farmerId = this.authService.userId();
    if (!farmerId) return;

    this.loading.set(true);
    this.cropService.getCropsByFarmer(farmerId).subscribe({
      next: (data) => {
        this.crops.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  openCreateModal() {
    this.isEditing.set(false);
    this.submitted.set(false);
    this.currentEditingId = null;
    this.formRequest = {
      cropName: '',
      cropType: '',
      quantity: 10,
      price: 1000,
      location: '',
      status: 'AVAILABLE'
    };
    this.showModal.set(true);
  }

  openEditModal(crop: CropResponse) {
    if (crop.status === 'SOLD') {
      this.toastService.info('Sold crops are locked. Creating a new listing to restock.');
      this.relistCrop(crop);
      return;
    }
    this.isEditing.set(true);
    this.submitted.set(false);
    this.currentEditingId = crop.cropId;
    this.formRequest = {
      cropName: crop.cropName,
      cropType: crop.cropType,
      quantity: crop.quantity,
      price: crop.price,
      location: crop.location,
      status: crop.status
    };
    this.showModal.set(true);
  }

  relistCrop(crop: CropResponse) {
    this.isEditing.set(false);
    this.submitted.set(false);
    this.currentEditingId = null;
    this.formRequest = {
      cropName: crop.cropName,
      cropType: crop.cropType,
      quantity: crop.quantity,
      price: crop.price,
      location: crop.location,
      status: 'AVAILABLE'
    };
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  saveCrop() {
    this.submitted.set(true);
    if (
      !this.formRequest.cropName?.trim() ||
      !this.formRequest.cropType?.trim() ||
      !this.formRequest.location?.trim() ||
      !this.formRequest.quantity || this.formRequest.quantity < 1 ||
      !this.formRequest.price || this.formRequest.price < 1
    ) {
      this.toastService.error('Please fix the highlighted fields.');
      return;
    }

    this.submitting.set(true);

    if (this.isEditing() && this.currentEditingId) {
      this.cropService.updateCrop(this.currentEditingId, this.formRequest).subscribe({
        next: () => {
          this.submitting.set(false);
          this.showModal.set(false);
          this.toastService.success('Crop updated!');
          this.loadFarmerCrops();
        },
        error: () => {
          this.submitting.set(false);
          this.toastService.error('Failed to update crop.');
        }
      });
    } else {
      this.cropService.publishCrop(this.formRequest).subscribe({
        next: () => {
          this.submitting.set(false);
          this.showModal.set(false);
          this.toastService.success('Crop added successfully!');
          this.loadFarmerCrops();
        },
        error: () => {
          this.submitting.set(false);
          this.toastService.error('Failed to publish crop.');
        }
      });
    }
  }

  toggleStatus(crop: CropResponse) {
    const nextStatus: CropStatus = crop.status === 'AVAILABLE' ? 'RESERVED' : 'AVAILABLE';
    this.cropService.updateCropStatus(crop.cropId, nextStatus).subscribe({
      next: () => {
        this.toastService.info(`Status changed to ${nextStatus}`);
        this.loadFarmerCrops();
      },
      error: () => {
        this.toastService.error('Failed to change status.');
      }
    });
  }

  deleteCrop(cropId: number) {
    if (!confirm('Are you sure you want to delete this crop?')) return;

    this.cropService.deleteCrop(cropId).subscribe({
      next: () => {
        this.toastService.success('Crop deleted.');
        this.loadFarmerCrops();
      },
      error: () => {
        this.toastService.error('Failed to delete crop.');
      }
    });
  }
}
