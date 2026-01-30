import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService, LanguageService, AuthService } from '../../../core/services';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive, TranslateModule],
    templateUrl: './header.component.html',
    styleUrl: './header.component.scss'
})
export class HeaderComponent {
    themeService = inject(ThemeService);
    languageService = inject(LanguageService);
    authService = inject(AuthService);

    mobileMenuOpen = signal(false);
    userMenuOpen = signal(false);
    isScrolled = signal(false);

    toggleMobileMenu(): void {
        this.mobileMenuOpen.update(value => !value);
    }

    toggleUserMenu(): void {
        this.userMenuOpen.update(value => !value);
    }

    closeMobileMenu(): void {
        this.mobileMenuOpen.set(false);
    }

    closeUserMenu(): void {
        this.userMenuOpen.set(false);
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
    }

    toggleLanguage(): void {
        this.languageService.toggleLanguage();
    }

    async logout(): Promise<void> {
        await this.authService.logout();
        this.closeUserMenu();
    }
}
