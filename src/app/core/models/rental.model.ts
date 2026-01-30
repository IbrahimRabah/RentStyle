import { Product } from './product.model';
import { User, Address } from './user.model';

export interface Rental {
    id: string;
    productId: string;
    product?: Product;
    renterId: string;
    renter?: User;
    vendorId: string;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    pricePerDay: number;
    totalPrice: number;
    deposit: number;
    status: RentalStatus;
    deliveryAddress: Address;
    pickupDate?: Date;
    returnDate?: Date;
    nationalIdUrl: string;
    notes?: string;
    adminNotes?: string;
    paymentStatus: PaymentStatus;
    paymentMethod?: PaymentMethod;
    createdAt: Date;
    updatedAt: Date;
    timeline: RentalTimelineEvent[];
}

export type RentalStatus =
    | 'pending'
    | 'confirmed'
    | 'preparing'
    | 'out_for_delivery'
    | 'delivered'
    | 'in_use'
    | 'return_scheduled'
    | 'returned'
    | 'completed'
    | 'cancelled'
    | 'disputed';

export type PaymentStatus = 'pending' | 'paid' | 'refunded' | 'failed';
export type PaymentMethod = 'cash_on_delivery' | 'card' | 'wallet' | 'bank_transfer';

export interface RentalTimelineEvent {
    status: RentalStatus;
    timestamp: Date;
    note?: string;
    updatedBy: string;
}

export interface RentalRequest {
    productId: string;
    startDate: string;
    endDate: string;
    deliveryAddress: Address;
    nationalIdUrl?: string;
    notes?: string;
}

export interface RentalStats {
    totalRentals: number;
    activeRentals: number;
    completedRentals: number;
    cancelledRentals: number;
    totalRevenue: number;
    pendingPayments: number;
}
