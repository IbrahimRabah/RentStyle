import { Injectable, inject, signal, computed } from '@angular/core';
import {
    Auth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    User as FirebaseUser,
    updateProfile,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    signInWithPopup
} from '@angular/fire/auth';
import {
    Firestore,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    getDocs
} from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { User, UserRole, VendorProfile } from '../models';

export interface RegisterData {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: UserRole;
}

export interface LoginData {
    email: string;
    password: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private auth = inject(Auth);
    private firestore = inject(Firestore);
    private router = inject(Router);

    private userSignal = signal<User | null>(null);
    private loadingSignal = signal<boolean>(true);

    readonly user = this.userSignal.asReadonly();
    readonly loading = this.loadingSignal.asReadonly();
    readonly isAuthenticated = computed(() => !!this.userSignal());
    readonly isRenter = computed(() => this.userSignal()?.role === 'renter');
    readonly isVendor = computed(() => this.userSignal()?.role === 'vendor');
    readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');

    constructor() {
        this.initAuthListener();
    }

    private initAuthListener(): void {
        onAuthStateChanged(this.auth, async (firebaseUser) => {
            if (firebaseUser) {
                await this.loadUserData(firebaseUser.uid);
            } else {
                this.userSignal.set(null);
            }
            this.loadingSignal.set(false);
        });
    }

    private async loadUserData(uid: string): Promise<void> {
        try {
            const userDoc = await getDoc(doc(this.firestore, 'users', uid));
            if (userDoc.exists()) {
                const userData = userDoc.data() as User;
                this.userSignal.set({ ...userData, id: uid });
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.userSignal.set(null);
        }
    }

    async register(data: RegisterData): Promise<void> {
        try {
            const credential = await createUserWithEmailAndPassword(
                this.auth,
                data.email,
                data.password
            );

            // Update display name
            await updateProfile(credential.user, { displayName: data.fullName });

            // Create user document in Firestore
            const userData: Omit<User, 'id'> = {
                email: data.email,
                fullName: data.fullName,
                phone: data.phone,
                role: data.email.toLowerCase() === 'admin@rentstyle.com' ? 'admin' : data.role,
                isVerified: false,
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date()
            };

            await setDoc(doc(this.firestore, 'users', credential.user.uid), userData);

            // Redirect based on role
            this.redirectAfterAuth(data.role);
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    async login(data: LoginData): Promise<void> {
        try {
            const credential = await signInWithEmailAndPassword(
                this.auth,
                data.email,
                data.password
            );

            await this.loadUserData(credential.user.uid);

            const user = this.userSignal();
            if (user) {
                this.redirectAfterAuth(user.role);
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    async loginWithGoogle(): Promise<void> {
        try {
            const provider = new GoogleAuthProvider();
            const credential = await signInWithPopup(this.auth, provider);

            // Check if user exists
            const userDoc = await getDoc(doc(this.firestore, 'users', credential.user.uid));

            if (!userDoc.exists()) {
                // Create new user document
                const userData: Omit<User, 'id'> = {
                    email: credential.user.email!,
                    fullName: credential.user.displayName || 'User',
                    profileImageUrl: credential.user.photoURL || undefined,
                    role: 'renter', // Default role for Google sign-in
                    isVerified: true,
                    isActive: true,
                    createdAt: new Date(),
                    updatedAt: new Date()
                };

                await setDoc(doc(this.firestore, 'users', credential.user.uid), userData);
            }

            await this.loadUserData(credential.user.uid);

            const user = this.userSignal();
            if (user) {
                this.redirectAfterAuth(user.role);
            }
        } catch (error) {
            console.error('Google login error:', error);
            throw error;
        }
    }

    async logout(): Promise<void> {
        try {
            await signOut(this.auth);
            this.userSignal.set(null);
            this.router.navigate(['/']);
        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    }

    async resetPassword(email: string): Promise<void> {
        try {
            await sendPasswordResetEmail(this.auth, email);
        } catch (error) {
            console.error('Password reset error:', error);
            throw error;
        }
    }

    async updateUserProfile(data: Partial<User>): Promise<void> {
        const user = this.userSignal();
        if (!user) throw new Error('No authenticated user');

        try {
            await updateDoc(doc(this.firestore, 'users', user.id), {
                ...data,
                updatedAt: new Date()
            });

            await this.loadUserData(user.id);
        } catch (error) {
            console.error('Update profile error:', error);
            throw error;
        }
    }

    private redirectAfterAuth(role: UserRole): void {
        switch (role) {
            case 'admin':
                this.router.navigate(['/admin']);
                break;
            case 'vendor':
                this.router.navigate(['/vendor']);
                break;
            default:
                this.router.navigate(['/']);
        }
    }
}
