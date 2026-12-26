import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaginationComponent } from '../../pagination/pagination.component';
import { NotificationService } from '../../../services/notification.service';
import { Subscription } from 'rxjs';
import { RouterModule } from '@angular/router';
import { CustomerPortalService, Product } from '../../../services/customer-portal.service';

@Component({
    selector: 'app-customer-products',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule, PaginationComponent],
    templateUrl: './customer-products.component.html',
    styleUrls: ['./customer-products.component.css'],
})
export class CustomerProductsComponent implements OnInit {
    products: Product[] = [];
    categories: string[] = [];
    isLoading = false;

    // Filters
    searchQuery = '';
    selectedCategory = '';
    sortBy: 'price_asc' | 'price_desc' | 'newest' | 'name' = 'name';

    // Pagination
    currentPage = 1;
    pageSize = 20;
    totalProducts = 0;
    totalPages = 0;

    failed = false;
    private request?: Subscription;

    ngOnDestroy(): void { this.request?.unsubscribe(); }

    constructor(
        private customerService: CustomerPortalService,
        private notifications: NotificationService
    ) { }

    ngOnInit(): void {
        this.loadProducts();
        this.loadCategories();
    }

    loadProducts(): void {
        this.request?.unsubscribe();
        this.failed = false;
        this.isLoading = true;
        this.request = this.customerService
            .getProducts({
                loai: this.selectedCategory || undefined,
                search: this.searchQuery || undefined,
                page: this.currentPage,
                limit: this.pageSize,
                sortBy: this.sortBy,
            })
            .subscribe({
                next: (response) => {
                    this.products = response.products;
                    this.totalProducts = response.pagination.total;
                    this.totalPages = response.pagination.totalPages;
                    this.isLoading = false;
                },
                error: (err) => {
                    this.failed = true;
                    this.isLoading = false;
                },
            });
    }

    loadCategories(): void {
        this.customerService.getProductCategories().subscribe({
            next: (cats) => {
                this.categories = cats;
            },
            error: (err) => {
                console.error('Error loading categories:', err);
            },
        });
    }

    onSearch(): void {
        this.currentPage = 1;
        this.loadProducts();
    }

    selectCategory(category: string): void {
        this.selectedCategory = category;
        this.currentPage = 1;
        this.loadProducts();
    }

    setSortBy(sort: 'price_asc' | 'price_desc' | 'newest' | 'name'): void {
        this.sortBy = sort;
        this.currentPage = 1;
        this.loadProducts();
    }

    resetFilters(): void {
        this.searchQuery = '';
        this.selectedCategory = '';
        this.sortBy = 'name';
        this.currentPage = 1;
        this.loadProducts();
    }

    // Pagination
    goToPage(page: number): void {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadProducts();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    addToCart(product: Product): void {
        if (this.customerService.addToCart(product)) {
            this.notifications.success(`Đã thêm ${product.tenSanPham} vào giỏ hàng.`);
        } else {
            this.notifications.warning('Số lượng trong giỏ đã đạt giới hạn tồn kho.');
        }
    }

    formatPrice(price: number): string {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price);
    }
}
