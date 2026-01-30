import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { ProductService, LanguageService } from '../../../core/services';
import { Product, ProductFilters, ProductCategory, SortOption } from '../../../core/models';

@Component({
    selector: 'app-browse',
    standalone: true,
    imports: [CommonModule, RouterLink, FormsModule, TranslateModule, ProductCardComponent],
    templateUrl: './browse.component.html',
    styleUrl: './browse.component.scss'
})
export class BrowseComponent implements OnInit {
    private productService = inject(ProductService);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    languageService = inject(LanguageService);

    products = signal<Product[]>([]);
    loading = signal(true);
    loadingMore = signal(false);
    hasMore = signal(true);
    totalCount = signal(0);

    // Filter values
    filters = signal<ProductFilters>({});
    filtersOpen = signal(false);

    // Filter options
    categories: { value: ProductCategory | ''; label: string }[] = [
        { value: '', label: 'All Categories' },
        { value: 'dress', label: 'Dresses' },
        { value: 'suit', label: 'Suits' },
        { value: 'accessory', label: 'Accessories' }
    ];

    sortOptions: { value: SortOption; label: string }[] = [
        { value: 'popular', label: 'Most Popular' },
        { value: 'newest', label: 'Newest First' },
        { value: 'price_asc', label: 'Price: Low to High' },
        { value: 'price_desc', label: 'Price: High to Low' },
        { value: 'rating', label: 'Highest Rated' }
    ];

    sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

    colors = [
        { name: 'Black', value: '#000000' },
        { name: 'White', value: '#ffffff' },
        { name: 'Red', value: '#ef4444' },
        { name: 'Pink', value: '#ec4899' },
        { name: 'Purple', value: '#8b5cf6' },
        { name: 'Blue', value: '#3b82f6' },
        { name: 'Green', value: '#22c55e' },
        { name: 'Gold', value: '#fbbf24' },
        { name: 'Silver', value: '#9ca3af' },
        { name: 'Navy', value: '#1e3a5f' }
    ];

    priceRange = {
        min: 0,
        max: 5000
    };

    selectedCategory = signal<ProductCategory | ''>('');
    selectedSort = signal<SortOption>('popular');
    selectedSizes = signal<string[]>([]);
    selectedColors = signal<string[]>([]);
    priceMin = signal<number>(0);
    priceMax = signal<number>(5000);
    searchTerm = signal<string>('');

    async ngOnInit(): Promise<void> {
        // Read query params
        this.route.queryParams.subscribe(params => {
            if (params['category']) {
                this.selectedCategory.set(params['category'] as ProductCategory);
            }
            if (params['type']) {
                this.filters.update(f => ({ ...f, type: params['type'] }));
            }
            if (params['search']) {
                this.searchTerm.set(params['search']);
            }

            this.loadProducts();
        });
    }

    async loadProducts(loadMore = false): Promise<void> {
        if (loadMore) {
            this.loadingMore.set(true);
        } else {
            this.loading.set(true);
            this.productService.resetPagination();
        }

        try {
            const filters: ProductFilters = {
                category: this.selectedCategory() || undefined,
                sortBy: this.selectedSort(),
                sizes: this.selectedSizes().length > 0 ? this.selectedSizes() : undefined,
                colors: this.selectedColors().length > 0 ? this.selectedColors() : undefined,
                priceMin: this.priceMin() > 0 ? this.priceMin() : undefined,
                priceMax: this.priceMax() < 5000 ? this.priceMax() : undefined,
                searchTerm: this.searchTerm() || undefined,
                ...this.filters()
            };

            const newProducts = await this.productService.getProducts(filters, loadMore);

            if (loadMore) {
                this.products.update(current => [...current, ...newProducts]);
            } else {
                this.products.set(newProducts);
            }

            this.hasMore.set(newProducts.length >= 12);
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            this.loading.set(false);
            this.loadingMore.set(false);
        }
    }

    onCategoryChange(category: ProductCategory | ''): void {
        this.selectedCategory.set(category);
        this.updateUrlParams();
        this.loadProducts();
    }

    onSortChange(sort: SortOption): void {
        this.selectedSort.set(sort);
        this.loadProducts();
    }

    toggleSize(size: string): void {
        this.selectedSizes.update(sizes => {
            if (sizes.includes(size)) {
                return sizes.filter(s => s !== size);
            }
            return [...sizes, size];
        });
    }

    toggleColor(color: string): void {
        this.selectedColors.update(colors => {
            if (colors.includes(color)) {
                return colors.filter(c => c !== color);
            }
            return [...colors, color];
        });
    }

    applyFilters(): void {
        this.filtersOpen.set(false);
        this.loadProducts();
    }

    clearFilters(): void {
        this.selectedCategory.set('');
        this.selectedSort.set('popular');
        this.selectedSizes.set([]);
        this.selectedColors.set([]);
        this.priceMin.set(0);
        this.priceMax.set(5000);
        this.searchTerm.set('');
        this.filters.set({});
        this.router.navigate([], { queryParams: {} });
        this.loadProducts();
    }

    onSearch(): void {
        this.updateUrlParams();
        this.loadProducts();
    }

    loadMore(): void {
        this.loadProducts(true);
    }

    toggleFilters(): void {
        this.filtersOpen.update(v => !v);
    }

    onWishlistToggle(product: Product): void {
        console.log('Wishlist toggle:', product);
    }

    onQuickView(product: Product): void {
        console.log('Quick view:', product);
    }

    private updateUrlParams(): void {
        const params: any = {};
        if (this.selectedCategory()) params.category = this.selectedCategory();
        if (this.searchTerm()) params.search = this.searchTerm();

        this.router.navigate([], { queryParams: params, queryParamsHandling: 'merge' });
    }

    get activeFiltersCount(): number {
        let count = 0;
        if (this.selectedSizes().length > 0) count++;
        if (this.selectedColors().length > 0) count++;
        if (this.priceMin() > 0 || this.priceMax() < 5000) count++;
        return count;
    }
}
