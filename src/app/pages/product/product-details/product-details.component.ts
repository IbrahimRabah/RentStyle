import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ProductService, RentalService, AuthService, LanguageService } from '../../../core/services';
import { Product, ProductReview } from '../../../core/models';

@Component({
    selector: 'app-product-details',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, TranslateModule],
    templateUrl: './product-details.component.html',
    styleUrl: './product-details.component.scss'
})
export class ProductDetailsComponent implements OnInit {
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    private productService = inject(ProductService);
    private rentalService = inject(RentalService);
    authService = inject(AuthService);
    languageService = inject(LanguageService);

    product = signal<Product | null>(null);
    loading = signal(true);
    selectedImageIndex = signal(0);
    activeTab = signal<'details' | 'size-guide' | 'reviews'>('details');

    // Rental form
    startDate = signal('');
    endDate = signal('');
    checkingAvailability = signal(false);
    isAvailable = signal<boolean | null>(null);
    rentalDays = computed(() => {
        const start = this.startDate();
        const end = this.endDate();
        if (!start || !end) return 0;
        const diffTime = new Date(end).getTime() - new Date(start).getTime();
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    });

    totalPrice = computed(() => {
        const days = this.rentalDays();
        const price = this.product()?.pricePerDay || 0;
        return days * price;
    });

    // For date picker
    minDate = new Date().toISOString().split('T')[0];

    async ngOnInit(): Promise<void> {
        const productId = this.route.snapshot.paramMap.get('id');
        if (productId) {
            await this.loadProduct(productId);
        } else {
            this.router.navigate(['/browse']);
        }
    }

    private async loadProduct(id: string): Promise<void> {
        try {
            const product = await this.productService.getProductById(id);
            if (product) {
                this.product.set(product);
            } else {
                this.router.navigate(['/browse']);
            }
        } catch (error) {
            console.error('Error loading product:', error);
            this.router.navigate(['/browse']);
        } finally {
            this.loading.set(false);
        }
    }

    selectImage(index: number): void {
        this.selectedImageIndex.set(index);
    }

    nextImage(): void {
        const images = this.product()?.images || [];
        const current = this.selectedImageIndex();
        this.selectedImageIndex.set((current + 1) % images.length);
    }

    prevImage(): void {
        const images = this.product()?.images || [];
        const current = this.selectedImageIndex();
        this.selectedImageIndex.set((current - 1 + images.length) % images.length);
    }

    setActiveTab(tab: 'details' | 'size-guide' | 'reviews'): void {
        this.activeTab.set(tab);
    }

    async checkAvailability(): Promise<void> {
        const product = this.product();
        const start = this.startDate();
        const end = this.endDate();

        if (!product || !start || !end) return;

        this.checkingAvailability.set(true);

        try {
            const available = await this.rentalService.checkProductAvailability(
                product.id,
                start,
                end
            );
            this.isAvailable.set(available);
        } catch (error) {
            console.error('Error checking availability:', error);
            this.isAvailable.set(false);
        } finally {
            this.checkingAvailability.set(false);
        }
    }

    onDateChange(): void {
        this.isAvailable.set(null);
    }

    proceedToRent(): void {
        if (!this.authService.isAuthenticated()) {
            this.router.navigate(['/auth/login'], {
                queryParams: { returnUrl: this.router.url }
            });
            return;
        }

        const product = this.product();
        if (product && this.startDate() && this.endDate()) {
            this.router.navigate(['/rental/request', product.id], {
                queryParams: {
                    startDate: this.startDate(),
                    endDate: this.endDate()
                }
            });
        }
    }

    toggleWishlist(): void {
        // TODO: Implement wishlist toggle
        console.log('Toggle wishlist');
    }

    getStars(rating: number): string[] {
        const stars: string[] = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < fullStars; i++) {
            stars.push('fas fa-star');
        }

        if (hasHalfStar) {
            stars.push('fas fa-star-half-alt');
        }

        while (stars.length < 5) {
            stars.push('far fa-star');
        }

        return stars;
    }

    get currentImage(): string {
        const images = this.product()?.images || [];
        const index = this.selectedImageIndex();
        return images[index]?.url || 'assets/images/placeholder.jpg';
    }
}
