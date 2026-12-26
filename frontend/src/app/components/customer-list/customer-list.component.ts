import { ModalFocusDirective } from '../modal-focus.directive';
import { PaginationComponent } from '../pagination/pagination.component';
import { ConfirmationService } from '../../services/confirmation.service';
import { environment } from '../../../environments/environment';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { CustomerService } from '../../services/customer.service';
import { KhachHang, PaginatedResponse } from '../../models/customer.model';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [ModalFocusDirective, CommonModule, FormsModule, PaginationComponent],
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css']
})
export class CustomerListComponent implements OnInit, OnDestroy {
  customers: KhachHang[] = [];
  private request?: Subscription;
  loading = false;
  error = '';

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  // Search
  searchKeyword = '';
  private searchTimer?: ReturnType<typeof setTimeout>;


  // Invoice Modal
  showInvoiceModal = false;
  invoiceError = false;
  private invoiceRequest?: Subscription;
  invoicesLoading = false;
  customerInvoices: any[] = [];
  selectedCustomerName = '';

  constructor(
    private confirmation: ConfirmationService,
    private customerService: CustomerService,
    private router: Router,
    private http: HttpClient
  ) { }

  ngOnInit(): void {
    this.loadCustomers();
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    clearTimeout(this.searchTimer);
    this.invoiceRequest?.unsubscribe();
  }

  loadCustomers(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';

    this.request = this.customerService.getCustomers(this.currentPage, this.pageSize, this.searchKeyword)
      .subscribe({
        next: (response: PaginatedResponse<KhachHang>) => {
          this.customers = response.data;
          this.totalItems = response.total;
          this.totalPages = response.totalPages;
          this.loading = false;
        },
        error: (err) => {
          this.error = 'Không thể tải danh sách khách hàng. Vui lòng thử lại.';
          this.loading = false;
          console.error('Error loading customers:', err);
        }
      });
  }

  onSearchInput(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.onSearch(), 350);
  }

  onSearch(): void {
    clearTimeout(this.searchTimer);
    this.currentPage = 1;
    this.loadCustomers();
  }

  clearSearch(): void {
    this.searchKeyword = '';
    this.onSearch();
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadCustomers();
    }
  }

  viewCustomer(id: number): void {
    this.router.navigate(['/customers', id]);
  }

  editCustomer(id: number): void {
    this.router.navigate(['/customers', id, 'edit']);
  }

  viewPets(customerId: number): void {
    this.router.navigate(['/customers', customerId, 'pets']);
  }

  // Invoice methods
  viewInvoices(customer: KhachHang): void {
    this.selectedCustomerName = customer.HoTen;
    this.showInvoiceModal = true;
    this.invoicesLoading = true;
    this.customerInvoices = [];

    this.invoiceError = false;
    this.invoiceRequest = this.http.get<any>(`${environment.apiUrl}/admin/invoices?maKhachHang=${customer.MaKhachHang}&limit=50`)
      .subscribe({
        next: (response) => {
          this.customerInvoices = response.invoices || [];
          this.invoicesLoading = false;
        },
        error: (err) => {
          this.invoiceError = true;
          this.invoicesLoading = false;
        }
      });
  }

  closeInvoiceModal(): void {
    this.invoiceRequest?.unsubscribe();
    this.showInvoiceModal = false;
    this.customerInvoices = [];
    this.selectedCustomerName = '';
  }

  formatDate(date: string | Date): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('vi-VN');
  }

  formatCurrency(amount: number): string {
    if (!amount && amount !== 0) return 'N/A';
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  }

  getInvoiceStatusClass(status: string): string {
    if (!status) return 'status-unknown';
    const statusLower = status.toLowerCase();
    if (statusLower.includes('hoàn thành') || statusLower.includes('thanh toán')) return 'status-completed';
    if (statusLower.includes('đặt hàng')) return 'status-pending';
    if (statusLower.includes('giao') || statusLower.includes('vận chuyển')) return 'status-shipping';
    if (statusLower.includes('hủy')) return 'status-cancelled';
    return 'status-unknown';
  }

  deleteCustomer(customer: KhachHang): void {
    this.confirmation.confirm({
      title: 'Xóa khách hàng', message: `Bạn có chắc chắn muốn xóa khách hàng "${customer.HoTen}"?`, confirmText: 'Xóa'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.customerService.deleteCustomer(customer.MaKhachHang)
        .subscribe({
          next: () => {
            this.loadCustomers();
          },
          error: (err) => {
            this.error = err.error?.message || 'Không thể xóa khách hàng. Vui lòng thử lại.';
            console.error('Error deleting customer:', err);
          }
        });
    });
  }

  createCustomer(): void {
    this.router.navigate(['/customers/new']);
  }

  getTierClass(tier?: string): string {
    if (!tier) return 'tier-co-ban';

    const tierLower = tier.toLowerCase();
    switch (tierLower) {
      case 'cơ bản':
        return 'tier-co-ban';
      case 'thân thiết':
        return 'tier-than-thiet';
      case 'vip':
        return 'tier-vip';
      default:
        return 'tier-co-ban';
    }
  }
}

