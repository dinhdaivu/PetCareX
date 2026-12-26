import { Routes } from '@angular/router';
import { CustomerListComponent } from './components/customer-list/customer-list.component';
import { CustomerFormComponent } from './components/customer-form/customer-form.component';
import { PetListComponent } from './components/pet-list/pet-list.component';
import { PetFormComponent } from './components/pet-form/pet-form.component';
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';
import { ProfileComponent } from './components/auth/profile.component';
import { ForgotComponent } from './components/auth/forgot.component';
import { ResetComponent } from './components/auth/reset.component';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeFormComponent } from './components/employee-form/employee-form.component';
import { PetExaminationSearchComponent } from './components/doctor/pet-examination-search/pet-examination-search.component';
import { ExaminationHistoryComponent } from './components/doctor/examination-history/examination-history.component';
import { CreateExaminationComponent } from './components/doctor/create-examination/create-examination.component';
import { MedicineSearchComponent } from './components/doctor/medicine-search/medicine-search.component';
import { CreatePrescriptionComponent } from './components/doctor/create-prescription/create-prescription.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
// Customer Portal Imports
import { CustomerLayoutComponent } from './components/customer-portal/customer-layout/customer-layout.component';
import { CustomerProductsComponent } from './components/customer-portal/customer-products/customer-products.component';
import { CustomerCartComponent } from './components/customer-portal/customer-cart/customer-cart.component';
import { CustomerAppointmentsComponent } from './components/customer-portal/customer-appointments/customer-appointments.component';
import { CustomerDoctorsComponent } from './components/customer-portal/customer-doctors/customer-doctors.component';
import { CustomerHistoryComponent } from './components/customer-portal/customer-history/customer-history.component';
import { CustomerPetsComponent } from './components/customer-portal/customer-pets/customer-pets.component';
import { CustomerPetFormComponent } from './components/customer-portal/customer-pet-form/customer-pet-form.component';
import { AuthGuard, StaffGuard } from './services/auth.guard';

const loadEmployeeSalary = () => import('./components/employee-salary/employee-salary.component').then(m => m.EmployeeSalaryComponent);

export const routes: Routes = [
  { path: '', redirectTo: '/customers', pathMatch: 'full' },
  { path: 'customers', component: CustomerListComponent, canActivate: [StaffGuard] },
  { path: 'customers/new', component: CustomerFormComponent, canActivate: [StaffGuard] },
  {
    path: 'customers/statistics',
    loadComponent: () => import('./components/customer-statistics/customer-statistics.component').then(m => m.CustomerStatisticsComponent),
    canActivate: [StaffGuard],
  },
  { path: 'customers/:id', component: CustomerFormComponent, canActivate: [StaffGuard] },
  { path: 'customers/:id/edit', component: CustomerFormComponent, canActivate: [StaffGuard] },
  { path: 'pets', component: PetListComponent, canActivate: [StaffGuard] }, // General pet list (all pets)
  { path: 'customers/:id/pets', component: PetListComponent, canActivate: [StaffGuard] },
  { path: 'customers/:id/pets/new', component: PetFormComponent, canActivate: [StaffGuard] },
  { path: 'customers/:id/pets/:petId/edit', component: PetFormComponent, canActivate: [StaffGuard] },
  // Consolidated employee management - single unified endpoint
  { path: 'admin/staff', component: EmployeeListComponent, canActivate: [StaffGuard] }, // Legacy support
  { path: 'admin/staff/new', component: EmployeeFormComponent, canActivate: [StaffGuard] }, // Legacy support
  {
    path: 'admin/staff/salary',
    loadComponent: loadEmployeeSalary,
    canActivate: [StaffGuard],
  }, // Legacy support
  { path: 'admin/staff/:id/edit', component: EmployeeFormComponent, canActivate: [StaffGuard] }, // Legacy support
  // New unified routes (recommended)
  { path: 'employees', component: EmployeeListComponent, canActivate: [StaffGuard] },
  { path: 'employees/new', component: EmployeeFormComponent, canActivate: [StaffGuard] },
  {
    path: 'employees/salary',
    loadComponent: loadEmployeeSalary,
    canActivate: [StaffGuard],
  },
  { path: 'employees/:id/edit', component: EmployeeFormComponent, canActivate: [StaffGuard] },
  // Branch Management Routes
  {
    path: 'branch/service-offerings',
    loadComponent: () => import('./components/service-offering/service-offering.component').then(m => m.ServiceOfferingComponent),
    canActivate: [StaffGuard],
  },
  {
    path: 'branch/revenue-reports',
    loadComponent: () => import('./components/revenue-report/revenue-report.component').then(m => m.RevenueReportComponent),
    canActivate: [StaffGuard],
  },
  {
    path: 'branch/inventory',
    loadComponent: () => import('./components/inventory-management/inventory-management.component').then(m => m.InventoryManagementComponent),
    canActivate: [StaffGuard],
  },
  // Admin Invoice Management
  {
    path: 'admin/invoices',
    loadComponent: () => import('./components/invoice-management/invoice-management.component').then(m => m.InvoiceManagementComponent),
    canActivate: [StaffGuard],
  },
  // Doctor Routes
  { path: 'doctor/examinations/search', component: PetExaminationSearchComponent, canActivate: [StaffGuard] },
  { path: 'doctor/examination-history/:maThuCung', component: ExaminationHistoryComponent, canActivate: [StaffGuard] },
  { path: 'doctor/examinations/new', component: CreateExaminationComponent, canActivate: [StaffGuard] },
  { path: 'doctor/examinations/new/:maThuCung', component: CreateExaminationComponent, canActivate: [StaffGuard] },
  { path: 'doctor/medicines/search', component: MedicineSearchComponent, canActivate: [StaffGuard] },
  { path: 'doctor/prescriptions/new', component: CreatePrescriptionComponent, canActivate: [StaffGuard] },
  { path: 'doctor/prescriptions/new/:maThuCung', component: CreatePrescriptionComponent, canActivate: [StaffGuard] },
  // Appointments
  { path: 'appointments', component: AppointmentsComponent, canActivate: [StaffGuard] },
  {
    path: 'admin/analytics',
    loadComponent: () => import('./components/analytics-dashboard/analytics-dashboard.component').then(m => m.AnalyticsDashboardComponent),
    canActivate: [StaffGuard],
  },

  // ========== CUSTOMER PORTAL ==========
  {
    path: 'customer',
    component: CustomerLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'products', pathMatch: 'full' },
      { path: 'products', component: CustomerProductsComponent },
      {
        path: 'products/:id',
        loadComponent: () => import('./components/customer-portal/customer-product-detail/customer-product-detail.component').then(m => m.CustomerProductDetailComponent),
      },
      { path: 'cart', component: CustomerCartComponent },
      { path: 'appointments', component: CustomerAppointmentsComponent },
      { path: 'doctors', component: CustomerDoctorsComponent },
      { path: 'history', component: CustomerHistoryComponent },
      { path: 'pets', component: CustomerPetsComponent },
      { path: 'pets/new', component: CustomerPetFormComponent },
    ],
  },

  // Auth Routes
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  { path: 'auth/forgot', component: ForgotComponent },
  { path: 'auth/reset', component: ResetComponent },
  { path: 'auth/profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'auth', redirectTo: '/auth/login', pathMatch: 'full' }
];
