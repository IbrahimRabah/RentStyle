import { Routes } from '@angular/router';
import { authGuard, guestGuard, vendorGuard, adminGuard } from './core/guards';

export const routes: Routes = [
    // Public Routes
    {
        path: '',
        loadComponent: () => import('./pages/home/home/home.component').then(m => m.HomeComponent)
    },
    {
        path: 'browse',
        loadComponent: () => import('./pages/browse/browse/browse.component').then(m => m.BrowseComponent)
    },
    {
        path: 'product/:id',
        loadComponent: () => import('./pages/product/product-details/product-details.component').then(m => m.ProductDetailsComponent)
    },
    {
        path: 'how-it-works',
        loadComponent: () => import('./pages/static/how-it-works/how-it-works.component').then(m => m.HowItWorksComponent)
    },

    // Auth Routes
    {
        path: 'auth',
        canActivate: [guestGuard],
        children: [
            {
                path: 'login',
                loadComponent: () => import('./pages/auth/login/login.component').then(m => m.LoginComponent)
            },
            {
                path: 'register',
                loadComponent: () => import('./pages/auth/register/register.component').then(m => m.RegisterComponent)
            },
            {
                path: 'forgot-password',
                loadComponent: () => import('./pages/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
            },
            { path: '', redirectTo: 'login', pathMatch: 'full' }
        ]
    },

    // Protected User Routes
    {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/user/profile/profile.component').then(m => m.ProfileComponent)
    },
    {
        path: 'my-rentals',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/user/my-rentals/my-rentals.component').then(m => m.MyRentalsComponent)
    },
    {
        path: 'wishlist',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/user/wishlist/wishlist.component').then(m => m.WishlistComponent)
    },
    {
        path: 'rental/request/:productId',
        canActivate: [authGuard],
        loadComponent: () => import('./pages/rental/rental-request/rental-request.component').then(m => m.RentalRequestComponent)
    },

    // Vendor Routes
    {
        path: 'vendor',
        canActivate: [vendorGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./pages/vendor/dashboard/dashboard.component').then(m => m.VendorDashboardComponent)
            },
            {
                path: 'items',
                loadComponent: () => import('./pages/vendor/my-items/my-items.component').then(m => m.MyItemsComponent)
            },
            {
                path: 'items/add',
                loadComponent: () => import('./pages/vendor/add-item/add-item.component').then(m => m.AddItemComponent)
            },
            {
                path: 'items/edit/:id',
                loadComponent: () => import('./pages/vendor/edit-item/edit-item.component').then(m => m.EditItemComponent)
            },
            {
                path: 'rentals',
                loadComponent: () => import('./pages/vendor/vendor-rentals/vendor-rentals.component').then(m => m.VendorRentalsComponent)
            },
            {
                path: 'earnings',
                loadComponent: () => import('./pages/vendor/earnings/earnings.component').then(m => m.EarningsComponent)
            }
        ]
    },

    // Admin Routes
    {
        path: 'admin',
        canActivate: [adminGuard],
        children: [
            {
                path: '',
                loadComponent: () => import('./pages/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent)
            },
            {
                path: 'pending-items',
                loadComponent: () => import('./pages/admin/pending-items/pending-items.component').then(m => m.PendingItemsComponent)
            },
            {
                path: 'all-items',
                loadComponent: () => import('./pages/admin/all-items/all-items.component').then(m => m.AllItemsComponent)
            },
            {
                path: 'users',
                loadComponent: () => import('./pages/admin/users/users.component').then(m => m.UsersComponent)
            },
            {
                path: 'rentals',
                loadComponent: () => import('./pages/admin/admin-rentals/admin-rentals.component').then(m => m.AdminRentalsComponent)
            },
            {
                path: 'reports',
                loadComponent: () => import('./pages/admin/reports/reports.component').then(m => m.ReportsComponent)
            }
        ]
    },

    // Static Pages
    {
        path: 'contact',
        loadComponent: () => import('./pages/static/contact/contact.component').then(m => m.ContactComponent)
    },
    {
        path: 'faq',
        loadComponent: () => import('./pages/static/faq/faq.component').then(m => m.FaqComponent)
    },
    {
        path: 'privacy',
        loadComponent: () => import('./pages/static/privacy/privacy.component').then(m => m.PrivacyComponent)
    },
    {
        path: 'terms',
        loadComponent: () => import('./pages/static/terms/terms.component').then(m => m.TermsComponent)
    },

    // Fallback
    {
        path: '**',
        loadComponent: () => import('./pages/static/not-found/not-found.component').then(m => m.NotFoundComponent)
    }
];
