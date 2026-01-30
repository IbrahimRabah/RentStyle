import { Injectable, inject } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    addDoc,
    updateDoc,
    getDoc,
    getDocs,
    query,
    where,
    orderBy,
    Timestamp
} from '@angular/fire/firestore';
import {
    Rental,
    RentalRequest,
    RentalStatus,
    RentalStats,
    RentalTimelineEvent
} from '../models';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class RentalService {
    private firestore = inject(Firestore);
    private authService = inject(AuthService);

    async createRentalRequest(request: RentalRequest): Promise<string> {
        const user = this.authService.user();
        if (!user) throw new Error('User not authenticated');

        try {
            // Calculate rental details
            const startDate = new Date(request.startDate);
            const endDate = new Date(request.endDate);
            const totalDays = Math.ceil(
                (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
            ) + 1;

            // Get product details
            const productDoc = await getDoc(doc(this.firestore, 'products', request.productId));
            if (!productDoc.exists()) throw new Error('Product not found');

            const product = productDoc.data();
            const pricePerDay = product['pricePerDay'];
            const totalPrice = pricePerDay * totalDays;
            const deposit = product['deposit'] || pricePerDay * 2;

            const rental: Omit<Rental, 'id'> = {
                productId: request.productId,
                renterId: user.id,
                vendorId: product['vendorId'],
                startDate,
                endDate,
                totalDays,
                pricePerDay,
                totalPrice,
                deposit,
                status: 'pending',
                deliveryAddress: request.deliveryAddress,
                nationalIdUrl: request.nationalIdUrl || user.nationalIdUrl || '',
                notes: request.notes,
                paymentStatus: 'pending',
                createdAt: new Date(),
                updatedAt: new Date(),
                timeline: [{
                    status: 'pending',
                    timestamp: new Date(),
                    note: 'Rental request submitted',
                    updatedBy: user.id
                }]
            };

            const docRef = await addDoc(collection(this.firestore, 'rentals'), rental);
            return docRef.id;
        } catch (error) {
            console.error('Error creating rental:', error);
            throw error;
        }
    }

    async getRentalById(id: string): Promise<Rental | null> {
        try {
            const docSnap = await getDoc(doc(this.firestore, 'rentals', id));

            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() } as Rental;
            }
            return null;
        } catch (error) {
            console.error('Error fetching rental:', error);
            throw error;
        }
    }

    async getUserRentals(userId: string): Promise<Rental[]> {
        try {
            const q = query(
                collection(this.firestore, 'rentals'),
                where('renterId', '==', userId),
                orderBy('createdAt', 'desc')
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Rental));
        } catch (error) {
            console.error('Error fetching user rentals:', error);
            throw error;
        }
    }

    async getVendorRentals(vendorId: string, status?: RentalStatus): Promise<Rental[]> {
        try {
            let q = query(
                collection(this.firestore, 'rentals'),
                where('vendorId', '==', vendorId),
                orderBy('createdAt', 'desc')
            );

            if (status) {
                q = query(
                    collection(this.firestore, 'rentals'),
                    where('vendorId', '==', vendorId),
                    where('status', '==', status),
                    orderBy('createdAt', 'desc')
                );
            }

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Rental));
        } catch (error) {
            console.error('Error fetching vendor rentals:', error);
            throw error;
        }
    }

    async getAllRentals(status?: RentalStatus): Promise<Rental[]> {
        try {
            let q = query(
                collection(this.firestore, 'rentals'),
                orderBy('createdAt', 'desc')
            );

            if (status) {
                q = query(
                    collection(this.firestore, 'rentals'),
                    where('status', '==', status),
                    orderBy('createdAt', 'desc')
                );
            }

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Rental));
        } catch (error) {
            console.error('Error fetching all rentals:', error);
            throw error;
        }
    }

    async updateRentalStatus(
        rentalId: string,
        status: RentalStatus,
        note?: string
    ): Promise<void> {
        const user = this.authService.user();
        if (!user) throw new Error('User not authenticated');

        try {
            const rental = await this.getRentalById(rentalId);
            if (!rental) throw new Error('Rental not found');

            const timelineEvent: RentalTimelineEvent = {
                status,
                timestamp: new Date(),
                note,
                updatedBy: user.id
            };

            await updateDoc(doc(this.firestore, 'rentals', rentalId), {
                status,
                updatedAt: new Date(),
                timeline: [...rental.timeline, timelineEvent]
            });

            // If rental is confirmed, update product availability dates
            if (status === 'confirmed') {
                await this.updateProductAvailability(rental);
            }

            // If rental is completed or cancelled, restore product availability
            if (status === 'completed' || status === 'cancelled') {
                await this.restoreProductAvailability(rental);
            }
        } catch (error) {
            console.error('Error updating rental status:', error);
            throw error;
        }
    }

    private async updateProductAvailability(rental: Rental): Promise<void> {
        try {
            const productDoc = await getDoc(doc(this.firestore, 'products', rental.productId));
            if (!productDoc.exists()) return;

            const product = productDoc.data();
            const unavailableDates = product['unavailableDates'] || [];

            // Add rental dates to unavailable dates
            const newUnavailableDates = this.generateDateRange(
                rental.startDate,
                rental.endDate
            );

            await updateDoc(doc(this.firestore, 'products', rental.productId), {
                unavailableDates: [...unavailableDates, ...newUnavailableDates]
            });
        } catch (error) {
            console.error('Error updating product availability:', error);
        }
    }

    private async restoreProductAvailability(rental: Rental): Promise<void> {
        try {
            const productDoc = await getDoc(doc(this.firestore, 'products', rental.productId));
            if (!productDoc.exists()) return;

            const product = productDoc.data();
            const unavailableDates: string[] = product['unavailableDates'] || [];

            // Remove rental dates from unavailable dates
            const rentalDates = this.generateDateRange(rental.startDate, rental.endDate);
            const filteredDates = unavailableDates.filter(d => !rentalDates.includes(d));

            await updateDoc(doc(this.firestore, 'products', rental.productId), {
                unavailableDates: filteredDates
            });
        } catch (error) {
            console.error('Error restoring product availability:', error);
        }
    }

    private generateDateRange(start: Date, end: Date): string[] {
        const dates: string[] = [];
        const current = new Date(start);

        while (current <= end) {
            dates.push(current.toISOString().split('T')[0]);
            current.setDate(current.getDate() + 1);
        }

        return dates;
    }

    async checkProductAvailability(
        productId: string,
        startDate: string,
        endDate: string
    ): Promise<boolean> {
        try {
            const productDoc = await getDoc(doc(this.firestore, 'products', productId));
            if (!productDoc.exists()) return false;

            const product = productDoc.data();
            const unavailableDates: string[] = product['unavailableDates'] || [];

            const requestedDates = this.generateDateRange(
                new Date(startDate),
                new Date(endDate)
            );

            return !requestedDates.some(date => unavailableDates.includes(date));
        } catch (error) {
            console.error('Error checking availability:', error);
            return false;
        }
    }

    async getStats(vendorId?: string): Promise<RentalStats> {
        try {
            let q = query(collection(this.firestore, 'rentals'));

            if (vendorId) {
                q = query(
                    collection(this.firestore, 'rentals'),
                    where('vendorId', '==', vendorId)
                );
            }

            const snapshot = await getDocs(q);
            const rentals = snapshot.docs.map(doc => doc.data() as Rental);

            const activeStatuses: RentalStatus[] = [
                'confirmed', 'preparing', 'out_for_delivery',
                'delivered', 'in_use', 'return_scheduled'
            ];

            return {
                totalRentals: rentals.length,
                activeRentals: rentals.filter(r => activeStatuses.includes(r.status)).length,
                completedRentals: rentals.filter(r => r.status === 'completed').length,
                cancelledRentals: rentals.filter(r => r.status === 'cancelled').length,
                totalRevenue: rentals
                    .filter(r => r.paymentStatus === 'paid')
                    .reduce((sum, r) => sum + r.totalPrice, 0),
                pendingPayments: rentals
                    .filter(r => r.paymentStatus === 'pending' && r.status !== 'cancelled')
                    .reduce((sum, r) => sum + r.totalPrice, 0)
            };
        } catch (error) {
            console.error('Error getting stats:', error);
            throw error;
        }
    }
}
