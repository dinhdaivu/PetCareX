import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
    CustomerPortalService,
    ProductDetail,
    ProductReviews,
    Product,
} from '../../../services/customer-portal.service';

@Component({
    selector: 'app-customer-product-detail',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './customer-product-detail.component.html',
    styleUrls: ['./customer-product-detail.component.css'],
})
export class CustomerProductDetailComponent implements OnInit {
    product: ProductDetail | null = null;
    reviews: ProductReviews | null = null;
    relatedProducts: Product[] = [];
    isLoading = true;
    isLoadingReviews = true;

    // Tabs
    activeTab: 'description' | 'specs' | 'reviews' = 'description';

    // Image zoom
    isZoomed = false;
    zoomPosition = { x: 50, y: 50 };

    // Quantity
    quantity = 1;

    // Wishlist
    isWishlisted = false;

    // Reviews
    canReview = false;
    cannotReviewReason = '';
    showReviewForm = false;
    reviewRating = 5;
    reviewComment = '';
    isSubmittingReview = false;
    reviewSortBy: 'newest' | 'highest' | 'lowest' = 'newest';

    // Share menu
    showShareMenu = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private notifications: NotificationService,
        private customerService: CustomerPortalService
    ) { }

    private destroyRef = inject(DestroyRef);
    private requests = new Subscription();

    ngOnInit(): void {
        this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            const id = params.get('id');
            if (!id) return;
            this.requests.unsubscribe();
            this.requests = new Subscription();
            this.product = null;
            this.reviews = null;
            this.relatedProducts = [];
            this.quantity = 1;
            this.activeTab = 'description';
            this.isSubmittingReview = false;
            this.canReview = this.showReviewForm = this.showShareMenu = this.isZoomed = false;
            this.reviewComment = this.cannotReviewReason = '';
            this.reviewRating = 5;
            this.isWishlisted = localStorage.getItem('petcarex-favorite-' + id) === 'true';
            this.loadProduct(id);
            this.loadReviews(id);
            this.checkCanReview(id);
        });
    }

    ngOnDestroy(): void { this.requests.unsubscribe(); }

    loadProduct(id: string): void {
        this.isLoading = true;
        this.requests.add(this.customerService.getProductById(id).subscribe({
            next: (product) => {
                this.product = product;
                this.isLoading = false;
                this.loadRelatedProducts(product.loaiSanPham);
            },
            error: (err) => {
                console.error('Error loading product:', err);
                this.isLoading = false;
            },
        }));
    }

    loadReviews(id: string): void {
        this.isLoadingReviews = true;
        this.requests.add(this.customerService.getProductReviews(id).subscribe({
            next: (reviews) => {
                this.reviews = reviews;
                this.isLoadingReviews = false;
            },
            error: (err) => {
                console.error('Error loading reviews:', err);
                this.isLoadingReviews = false;
            },
        }));
    }

    loadRelatedProducts(category: string): void {
        this.requests.add(this.customerService
            .getProducts({ loai: category, limit: 6 })
            .subscribe({
                next: (response) => {
                    this.relatedProducts = response.products
                        .filter((p) => p.maSanPham !== this.product?.maSanPham)
                        .slice(0, 5);
                },
                error: (err) => {
                    console.error('Error loading related products:', err);
                },
            }));
    }

    checkCanReview(id: string): void {
        this.requests.add(this.customerService.canReviewProduct(id).subscribe({
            next: (result) => {
                this.canReview = result.canReview;
                this.cannotReviewReason = result.reason || '';
            },
            error: (err) => {
                console.error('Error checking review status:', err);
            },
        }));
    }

    // Tab navigation
    setActiveTab(tab: 'description' | 'specs' | 'reviews'): void {
        this.activeTab = tab;
    }

    // Image zoom
    onImageHover(event: MouseEvent): void {
        const target = event.currentTarget as HTMLElement;
        const rect = target.getBoundingClientRect();
        this.zoomPosition.x = ((event.clientX - rect.left) / rect.width) * 100;
        this.zoomPosition.y = ((event.clientY - rect.top) / rect.height) * 100;
    }

    onImageEnter(): void {
        this.isZoomed = true;
    }

    onImageLeave(): void {
        this.isZoomed = false;
    }

    // Quantity controls
    decreaseQuantity(): void {
        if (this.quantity > 1) {
            this.quantity--;
        }
    }

    increaseQuantity(): void {
        if (this.product && this.quantity < this.product.tonKho) {
            this.quantity++;
        }
    }

    // Wishlist
    toggleWishlist(): void {
        if (!this.product) return;
        this.isWishlisted = !this.isWishlisted;
        const key = 'petcarex-favorite-' + this.product.maSanPham;
        if (this.isWishlisted) localStorage.setItem(key, 'true');
        else localStorage.removeItem(key);
        this.showNotificationMessage(
            this.isWishlisted ? 'Đã đánh dấu yêu thích trên thiết bị này' : 'Đã bỏ đánh dấu yêu thích',
            'info'
        );
    }

    // Share
    toggleShareMenu(): void {
        this.showShareMenu = !this.showShareMenu;
    }

    shareOnFacebook(): void {
        const url = encodeURIComponent(window.location.href);
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
        this.showShareMenu = false;
    }

    async copyLink(): Promise<void> {
        try {
            await navigator.clipboard.writeText(window.location.href);
            this.notifications.success('Đã sao chép liên kết');
        } catch {
            this.notifications.error('Không thể sao chép. Hãy dùng địa chỉ trên trình duyệt.');
        }
        this.showShareMenu = false;
    }

    // Add to cart
    addToCart(checkout = false): void {
        if (this.product) {
            if (!this.customerService.addToCart(this.product, this.quantity)) {
                this.notifications.warning('Số lượng trong giỏ vượt quá số sản phẩm còn lại.');
                return;
            }
            if (checkout) this.goToCart();
            this.showNotificationMessage(
                `Đã thêm ${this.quantity} "${this.product.tenSanPham}" vào giỏ hàng!`,
                'success'
            );
        }
    }

    // Review sorting
    sortReviews(by: 'newest' | 'highest' | 'lowest'): void {
        this.reviewSortBy = by;
    }

    getSortedReviews() {
        if (!this.reviews) return [];
        const reviews = [...this.reviews.reviews];

        switch (this.reviewSortBy) {
            case 'newest':
                return reviews.sort((a, b) =>
                    new Date(b.ngayDanhGia).getTime() - new Date(a.ngayDanhGia).getTime()
                );
            case 'highest':
                return reviews.sort((a, b) => b.soSao - a.soSao);
            case 'lowest':
                return reviews.sort((a, b) => a.soSao - b.soSao);
            default:
                return reviews;
        }
    }

    // Review submission
    toggleReviewForm(): void {
        this.showReviewForm = !this.showReviewForm;
    }

    setReviewRating(rating: number): void {
        this.reviewRating = rating;
    }

    submitReview(): void {
        if (!this.product) return;

        this.isSubmittingReview = true;
        this.requests.add(this.customerService
            .submitReview(this.product.maSanPham, {
                soSao: this.reviewRating,
                nhanXet: this.reviewComment,
            })
            .subscribe({
                next: (result) => {
                    this.showNotificationMessage(result.message, 'success');
                    this.showReviewForm = false;
                    this.reviewComment = '';
                    this.canReview = false;
                    this.cannotReviewReason = 'Bạn đã đánh giá sản phẩm này';
                    this.isSubmittingReview = false;
                    this.loadReviews(this.product!.maSanPham);
                },
                error: (err) => {
                    this.showNotificationMessage(
                        err.error?.message || 'Lỗi khi gửi đánh giá',
                        'error'
                    );
                    this.isSubmittingReview = false;
                },
            }));
    }

    // Navigation
    goBack(): void {
        this.router.navigate(['/customer/products']);
    }

    goToCart(): void {
        this.router.navigate(['/customer/cart']);
    }

    // Helpers
    formatPrice(price: number): string {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
        }).format(price);
    }

    formatDate(date: Date): string {
        return new Date(date).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    getStars(rating: number): number[] {
        return Array(5).fill(0).map((_, i) => (i < Math.round(rating) ? 1 : 0));
    }

    getRatingPercentage(count: number): number {
        if (!this.reviews || this.reviews.totalReviews === 0) return 0;
        return (count / this.reviews.totalReviews) * 100;
    }

    getAvatarColor(name: string): string {
        const colors = [
            '#ee4d2d', '#ff6b4a', '#4caf50', '#2196f3', '#9c27b0',
            '#ff9800', '#e91e63', '#00bcd4', '#673ab7', '#3f51b5'
        ];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    }

    getAvatarInitial(name: string): string {
        return name.charAt(0).toUpperCase();
    }

    showNotificationMessage(message: string, type: 'success' | 'error' | 'info'): void {
        this.notifications.show(message, type);
    }
}
