import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../../core/services';

@Component({
    selector: 'app-footer',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './footer.component.html',
    styleUrl: './footer.component.scss'
})
export class FooterComponent {
    languageService = inject(LanguageService);

    currentYear = new Date().getFullYear();

    socialLinks = [
        { icon: 'fab fa-facebook-f', url: 'https://facebook.com', label: 'Facebook' },
        { icon: 'fab fa-instagram', url: 'https://instagram.com', label: 'Instagram' },
        { icon: 'fab fa-twitter', url: 'https://twitter.com', label: 'Twitter' },
        { icon: 'fab fa-tiktok', url: 'https://tiktok.com', label: 'TikTok' }
    ];
}
