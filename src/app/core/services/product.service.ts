import { Injectable, inject, signal } from '@angular/core';
import {
    Firestore,
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    getDoc,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    QueryConstraint,
    DocumentSnapshot
} from '@angular/fire/firestore';
import {
    Storage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from '@angular/fire/storage';
import {
    Product,
    ProductFilters,
    ProductCategory,
    SortOption,
    ApprovalStatus
} from '../models';

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private firestore = inject(Firestore);
    private storage = inject(Storage);

    private productsSignal = signal<Product[]>([]);
    private loadingSignal = signal<boolean>(false);
    private lastDocSignal = signal<DocumentSnapshot | null>(null);

    readonly products = this.productsSignal.asReadonly();
    readonly loading = this.loadingSignal.asReadonly();

    private pageSize = 12;

    async getProducts(
        filters?: ProductFilters,
        loadMore = false
    ): Promise<Product[]> {
        this.loadingSignal.set(true);

        try {
            const constraints: QueryConstraint[] = [
                where('approvalStatus', '==', 'approved'),
                where('availability', '==', 'available')
            ];

            // Apply filters
            if (filters?.category) {
                constraints.push(where('category', '==', filters.category));
            }

            if (filters?.type) {
                constraints.push(where('type', '==', filters.type));
            }

            if (filters?.vendorId) {
                constraints.push(where('vendorId', '==', filters.vendorId));
            }

            // Sorting
            const sortField = this.getSortField(filters?.sortBy);
            const sortDirection = this.getSortDirection(filters?.sortBy);
            constraints.push(orderBy(sortField, sortDirection));

            // Pagination
            if (loadMore && this.lastDocSignal()) {
                constraints.push(startAfter(this.lastDocSignal()));
            }

            constraints.push(limit(this.pageSize));

            const q = query(collection(this.firestore, 'products'), ...constraints);
            const snapshot = await getDocs(q);

            if (snapshot.docs.length > 0) {
                this.lastDocSignal.set(snapshot.docs[snapshot.docs.length - 1]);
            }

            const products = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Product));

            // Apply client-side filters that Firestore doesn't support well
            let filteredProducts = products;

            if (filters?.priceMin !== undefined) {
                filteredProducts = filteredProducts.filter(p => p.pricePerDay >= filters.priceMin!);
            }

            if (filters?.priceMax !== undefined) {
                filteredProducts = filteredProducts.filter(p => p.pricePerDay <= filters.priceMax!);
            }

            if (filters?.colors && filters.colors.length > 0) {
                filteredProducts = filteredProducts.filter(p =>
                    p.colors.some(c => filters.colors!.includes(c))
                );
            }

            if (filters?.sizes && filters.sizes.length > 0) {
                filteredProducts = filteredProducts.filter(p =>
                    p.sizes.some(s => filters.sizes!.includes(s.size) && s.isAvailable)
                );
            }

            if (filters?.searchTerm) {
                const term = filters.searchTerm.toLowerCase();
                filteredProducts = filteredProducts.filter(p =>
                    p.title.toLowerCase().includes(term) ||
                    p.description.toLowerCase().includes(term) ||
                    p.tags.some(t => t.toLowerCase().includes(term))
                );
            }

            if (loadMore) {
                this.productsSignal.update(current => [...current, ...filteredProducts]);
            } else {
                this.productsSignal.set(filteredProducts);
                if (!loadMore) this.lastDocSignal.set(null);
            }

            return filteredProducts;
        } catch (error) {
            console.error('Error fetching products:', error);
            throw error;
        } finally {
            this.loadingSignal.set(false);
        }
    }

    async getProductById(id: string): Promise<Product | null> {
        try {
            const docRef = doc(this.firestore, 'products', id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() } as Product;
            }
            return null;
        } catch (error) {
            console.error('Error fetching product:', error);
            throw error;
        }
    }

    async getFeaturedProducts(count = 8): Promise<Product[]> {
        try {
            const q = query(
                collection(this.firestore, 'products'),
                where('approvalStatus', '==', 'approved'),
                where('availability', '==', 'available'),
                where('isFeatured', '==', true),
                orderBy('rating', 'desc'),
                limit(count)
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Product));
        } catch (error) {
            console.error('Error fetching featured products:', error);
            throw error;
        }
    }

    async getProductsByCategory(
        category: ProductCategory,
        count = 8
    ): Promise<Product[]> {
        try {
            const q = query(
                collection(this.firestore, 'products'),
                where('approvalStatus', '==', 'approved'),
                where('availability', '==', 'available'),
                where('category', '==', category),
                orderBy('rentalCount', 'desc'),
                limit(count)
            );

            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Product));
        } catch (error) {
            console.error('Error fetching products by category:', error);
            throw error;
        }
    }

    async getVendorProducts(
        vendorId: string,
        status?: ApprovalStatus
    ): Promise<Product[]> {
        try {
            const constraints: QueryConstraint[] = [
                where('vendorId', '==', vendorId),
                orderBy('createdAt', 'desc')
            ];

            if (status) {
                constraints.push(where('approvalStatus', '==', status));
            }

            const q = query(collection(this.firestore, 'products'), ...constraints);
            const snapshot = await getDocs(q);

            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            } as Product));
        } catch (error) {
            console.error('Error fetching vendor products:', error);
            throw error;
        }
    }

    async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
        try {
            const docRef = await addDoc(collection(this.firestore, 'products'), {
                ...product,
                rating: 0,
                reviewCount: 0,
                rentalCount: 0,
                approvalStatus: 'pending',
                createdAt: new Date(),
                updatedAt: new Date()
            });

            return docRef.id;
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    }

    async updateProduct(id: string, data: Partial<Product>): Promise<void> {
        try {
            await updateDoc(doc(this.firestore, 'products', id), {
                ...data,
                updatedAt: new Date()
            });
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    async deleteProduct(id: string): Promise<void> {
        try {
            await deleteDoc(doc(this.firestore, 'products', id));
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }

    async uploadProductImage(file: File, productId: string): Promise<string> {
        try {
            const fileName = `${Date.now()}_${file.name}`;
            const storageRef = ref(this.storage, `products/${productId}/${fileName}`);

            await uploadBytes(storageRef, file);
            return await getDownloadURL(storageRef);
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    }

    async deleteProductImage(imageUrl: string): Promise<void> {
        try {
            const imageRef = ref(this.storage, imageUrl);
            await deleteObject(imageRef);
        } catch (error) {
            console.error('Error deleting image:', error);
            throw error;
        }
    }

    private getSortField(sortBy?: SortOption): string {
        switch (sortBy) {
            case 'price_asc':
            case 'price_desc':
                return 'pricePerDay';
            case 'newest':
                return 'createdAt';
            case 'rating':
                return 'rating';
            case 'popular':
            default:
                return 'rentalCount';
        }
    }

    private getSortDirection(sortBy?: SortOption): 'asc' | 'desc' {
        return sortBy === 'price_asc' ? 'asc' : 'desc';
    }

    resetPagination(): void {
        this.lastDocSignal.set(null);
        this.productsSignal.set([]);
    }
}
