import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService, RentalService, ProductService } from '../../../core/services';
import { RentalStats } from '../../../core/models';

@Component({
    selector: 'app-vendor-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss'
})
export class VendorDashboardComponent implements OnInit {
    authService = inject(AuthService);
    private rentalService = inject(RentalService);
    private productService = inject(ProductService);

    stats = signal<RentalStats | null>(null);
    loading = signal(true);

    quickActions = [
        { icon: 'fas fa-plus', label: 'Add New Item', link: '/vendor/items/add' },
        { icon: 'fas fa-box', label: 'My Items', link: '/vendor/items' },
        { icon: 'fas fa-clipboard-list', label: 'Rental Requests', link: '/vendor/rentals' },
        { icon: 'fas fa-chart-line', label: 'Earnings', link: '/vendor/earnings' }
    ];

    async ngOnInit(): Promise<void> {
        const user = this.authService.user();
        if (user) {
            try {
                const stats = await this.rentalService.getStats(user.id);
                this.stats.set(stats);
            } catch (error) {
                console.error('Error loading stats:', error);
            }
        }
        this.loading.set(false);
    }
}
