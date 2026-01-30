export interface User {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
    role: UserRole;
    address?: Address;
    nationalIdUrl?: string;
    profileImageUrl?: string;
    createdAt: Date;
    updatedAt: Date;
    isVerified: boolean;
    isActive: boolean;
}

export type UserRole = 'renter' | 'vendor' | 'admin';

export interface Address {
    street: string;
    city: string;
    governorate: string;
    postalCode?: string;
    landmark?: string;
    coordinates?: {
        lat: number;
        lng: number;
    };
}

export interface VendorProfile extends User {
    role: 'vendor';
    businessName?: string;
    rating: number;
    totalRentals: number;
    totalEarnings: number;
    bankDetails?: BankDetails;
    documents: VendorDocument[];
    approvalStatus: ApprovalStatus;
}

export interface BankDetails {
    bankName: string;
    accountNumber: string;
    accountHolderName: string;
}

export interface VendorDocument {
    type: 'national_id' | 'business_license' | 'other';
    url: string;
    uploadedAt: Date;
    status: ApprovalStatus;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
