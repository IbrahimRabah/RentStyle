import { ApprovalStatus } from './user.model';

export interface Product {
    id: string;
    vendorId: string;
    vendorName: string;
    title: string;
    titleAr?: string;
    description: string;
    descriptionAr?: string;
    category: ProductCategory;
    type: ProductType;
    images: ProductImage[];
    colors: string[];
    sizes: ProductSize[];
    weightRange: WeightRange;
    pricePerDay: number;
    originalPrice?: number;
    deposit?: number;
    minRentalDays: number;
    maxRentalDays: number;
    availability: AvailabilityStatus;
    unavailableDates: string[]; // ISO date strings
    rating: number;
    reviewCount: number;
    rentalCount: number;
    tags: string[];
    approvalStatus: ApprovalStatus;
    adminFeedback?: string;
    isFeatured: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type ProductCategory = 'dress' | 'suit' | 'accessory';
export type ProductType =
    | 'evening_dress'
    | 'wedding_dress'
    | 'casual_dress'
    | 'cocktail_dress'
    | 'formal_suit'
    | 'wedding_suit'
    | 'casual_suit'
    | 'tuxedo';

export interface ProductImage {
    id: string;
    url: string;
    thumbnailUrl: string;
    isPrimary: boolean;
    order: number;
}

export interface ProductSize {
    size: string; // XS, S, M, L, XL, XXL
    measurements?: {
        bust?: number;
        waist?: number;
        hips?: number;
        length?: number;
        chest?: number;
        shoulders?: number;
    };
    isAvailable: boolean;
}

export interface WeightRange {
    min: number; // in kg
    max: number;
}

export type AvailabilityStatus = 'available' | 'rented' | 'maintenance' | 'unavailable';

export interface ProductFilters {
    category?: ProductCategory;
    type?: ProductType;
    priceMin?: number;
    priceMax?: number;
    sizes?: string[];
    colors?: string[];
    availability?: AvailabilityStatus;
    rating?: number;
    searchTerm?: string;
    sortBy?: SortOption;
    vendorId?: string;
}

export type SortOption =
    | 'price_asc'
    | 'price_desc'
    | 'newest'
    | 'popular'
    | 'rating';

export interface ProductReview {
    id: string;
    productId: string;
    renterId: string;
    renterName: string;
    renterImage?: string;
    rating: number;
    comment: string;
    images?: string[];
    createdAt: Date;
    isVerifiedRental: boolean;
}
