import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RentalService } from '../../../core/services';
import { RentalStats } from '../../../core/models';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
    private rentalService = inject(RentalService);

    stats = signal<RentalStats | null>(null);
    loading = signal(true);

    menuItems = [
        { icon: 'fas fa-clock', label: 'Pending Items', link: '/admin/pending-items', badge: 5 },
        { icon: 'fas fa-box', label: 'All Items', link: '/admin/all-items' },
        { icon: 'fas fa-users', label: 'Users', link: '/admin/users' },
        { icon: 'fas fa-clipboard-list', label: 'Rentals', link: '/admin/rentals' },
        { icon: 'fas fa-chart-bar', label: 'Reports', link: '/admin/reports' }
    ];

    async ngOnInit(): Promise<void> {
        try {
            const stats = await this.rentalService.getStats();
            this.stats.set(stats);
        } catch (error) {
            console.error('Error loading stats:', error);
        }
        this.loading.set(false);
    }
}
