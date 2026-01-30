import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ProductCardComponent } from '../../../shared/components/product-card/product-card.component';
import { ProductService, LanguageService } from '../../../core/services';
import { Product } from '../../../core/models';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule, ProductCardComponent],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
    private productService = inject(ProductService);
    languageService = inject(LanguageService);

    featuredProducts = signal<Product[]>([]);
    trendingDresses = signal<Product[]>([]);
    trendingSuits = signal<Product[]>([]);
    loading = signal(true);

    whyRentFeatures = [
        {
            icon: 'fas fa-piggy-bank',
            titleKey: 'HOME.WHY_RENT_1_TITLE',
            descKey: 'HOME.WHY_RENT_1_DESC'
        },
        {
            icon: 'fas fa-leaf',
            titleKey: 'HOME.WHY_RENT_2_TITLE',
            descKey: 'HOME.WHY_RENT_2_DESC'
        },
        {
            icon: 'fas fa-tshirt',
            titleKey: 'HOME.WHY_RENT_3_TITLE',
            descKey: 'HOME.WHY_RENT_3_DESC'
        }
    ];

    howItWorksSteps = [
        {
            number: '01',
            icon: 'fas fa-search',
            title: 'Browse & Choose',
            description: 'Explore our collection of designer dresses and suits'
        },
        {
            number: '02',
            icon: 'fas fa-calendar-alt',
            title: 'Select Your Date',
            description: 'Pick the perfect date for your special occasion'
        },
        {
            number: '03',
            icon: 'fas fa-truck',
            title: 'We Deliver',
            description: 'Your outfit arrives at your doorstep, ready to wear'
        },
        {
            number: '04',
            icon: 'fas fa-undo',
            title: 'Easy Returns',
            description: 'Simply schedule a pickup when you\'re done'
        }
    ];

    async ngOnInit(): Promise<void> {
        await this.loadProducts();
    }

    private async loadProducts(): Promise<void> {
        try {
            const [featured, dresses, suits] = await Promise.all([
                this.productService.getFeaturedProducts(8),
                this.productService.getProductsByCategory('dress', 4),
                this.productService.getProductsByCategory('suit', 4)
            ]);

            this.featuredProducts.set(featured);
            this.trendingDresses.set(dresses);
            this.trendingSuits.set(suits);
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            this.loading.set(false);
        }
    }

    onWishlistToggle(product: Product): void {
        // TODO: Implement wishlist functionality
        console.log('Wishlist toggle:', product);
    }

    onQuickView(product: Product): void {
        // TODO: Implement quick view modal
        console.log('Quick view:', product);
    }
}
