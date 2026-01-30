import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Product } from '../../../core/models';

@Component({
    selector: 'app-product-card',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './product-card.component.html',
    styleUrl: './product-card.component.scss'
})
export class ProductCardComponent {
    @Input({ required: true }) product!: Product;
    @Input() showQuickActions = true;
    @Input() isWishlisted = false;

    @Output() wishlistToggle = new EventEmitter<Product>();
    @Output() quickView = new EventEmitter<Product>();

    get primaryImage(): string {
        const primary = this.product.images.find(img => img.isPrimary);
        return primary?.url || this.product.images[0]?.url || 'assets/images/placeholder.jpg';
    }

    get categoryLabel(): string {
        const labels: Record<string, string> = {
            'dress': 'Dress',
            'suit': 'Suit',
            'accessory': 'Accessory'
        };
        return labels[this.product.category] || this.product.category;
    }

    toggleWishlist(event: Event): void {
        event.preventDefault();
        event.stopPropagation();
        this.wishlistToggle.emit(this.product);
    }

    openQuickView(event: Event): void {
        event.preventDefault();
        event.stopPropagation();
        this.quickView.emit(this.product);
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
}
