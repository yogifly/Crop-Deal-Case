import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'payment-callback',
    loadComponent: () => import('./features/payment/payment-callback.component').then(m => m.PaymentCallbackComponent)
  },

  // Authenticated - All roles
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'crops',
    canActivate: [authGuard],
    loadComponent: () => import('./features/crops/crop-list/crop-list.component').then(m => m.CropListComponent)
  },
  {
    path: 'assistant',
    canActivate: [authGuard],
    loadComponent: () => import('./features/ai/policy-assistant.component').then(m => m.PolicyAssistantComponent)
  },

  // Farmer Only
  {
    path: 'farmer/crops',
    canActivate: [authGuard, roleGuard(['FARMER'])],
    loadComponent: () => import('./features/crops/farmer-crops/farmer-crops.component').then(m => m.FarmerCropsComponent)
  },
  {
    path: 'farmer/sales',
    canActivate: [authGuard, roleGuard(['FARMER'])],
    loadComponent: () => import('./features/farmer/farmer-sales.component').then(m => m.FarmerSalesComponent)
  },

  // Dealer / Admin
  {
    path: 'dealer/orders',
    canActivate: [authGuard, roleGuard(['DEALER', 'ADMIN'])],
    loadComponent: () => import('./features/dealer/dealer-orders.component').then(m => m.DealerOrdersComponent)
  },

  // Admin Only
  {
    path: 'admin/users',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () => import('./features/admin/user-directory/user-directory.component').then(m => m.UserDirectoryComponent)
  },
  {
    path: 'admin/reports',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    loadComponent: () => import('./features/admin/admin-reports.component').then(m => m.AdminReportsComponent)
  },

  // Wildcard
  {
    path: '**',
    redirectTo: ''
  }
];
