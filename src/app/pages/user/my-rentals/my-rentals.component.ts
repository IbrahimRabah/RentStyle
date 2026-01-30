import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { RentalService, AuthService } from '../../../core/services';
import { Rental } from '../../../core/models';

@Component({
    selector: 'app-my-rentals',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './my-rentals.component.html',
    styleUrl: './my-rentals.component.scss'
})
export class MyRentalsComponent implements OnInit {
    private rentalService = inject(RentalService);
    private authService = inject(AuthService);

    rentals = signal<Rental[]>([]);
    loading = signal(true);
    activeTab = signal<'all' | 'active' | 'completed'>('all');

    async ngOnInit(): Promise<void> {
        await this.loadRentals();
    }

    async loadRentals(): Promise<void> {
        const user = this.authService.user();
        if (!user) return;

        try {
            const rentals = await this.rentalService.getUserRentals(user.id);
            this.rentals.set(rentals);
        } catch (error) {
            console.error('Error loading rentals:', error);
        } finally {
            this.loading.set(false);
        }
    }

    setActiveTab(tab: 'all' | 'active' | 'completed'): void {
        this.activeTab.set(tab);
    }

    get filteredRentals(): Rental[] {
        const tab = this.activeTab();
        const all = this.rentals();

        if (tab === 'all') return all;
        if (tab === 'active') return all.filter(r => !['completed', 'cancelled'].includes(r.status));
        return all.filter(r => r.status === 'completed');
    }

    getStatusClass(status: string): string {
        const classes: Record<string, string> = {
            pending: 'badge-warning',
            confirmed: 'badge-info',
            delivered: 'badge-success',
            completed: 'badge-success',
            cancelled: 'badge-error'
        };
        return classes[status] || 'badge-info';
    }
}
