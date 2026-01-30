import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type Language = 'en' | 'ar';
export type Direction = 'ltr' | 'rtl';

@Injectable({
    providedIn: 'root'
})
export class LanguageService {
    private readonly LANG_KEY = 'rentstyle-language';
    private translate = inject(TranslateService);

    private languageSignal = signal<Language>(this.getStoredLanguage());

    readonly language = this.languageSignal.asReadonly();
    readonly direction = computed<Direction>(() =>
        this.languageSignal() === 'ar' ? 'rtl' : 'ltr'
    );
    readonly isArabic = computed(() => this.languageSignal() === 'ar');
    readonly isEnglish = computed(() => this.languageSignal() === 'en');

    constructor() {
        // Configure translate service
        this.translate.setDefaultLang('en');
        this.translate.addLangs(['en', 'ar']);

        // Apply language on initialization
        effect(() => {
            this.applyLanguage(this.languageSignal());
        });
    }

    private getStoredLanguage(): Language {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(this.LANG_KEY) as Language;
            if (stored && ['en', 'ar'].includes(stored)) return stored;

            // Check browser language
            const browserLang = navigator.language.slice(0, 2);
            if (browserLang === 'ar') return 'ar';
        }
        return 'en';
    }

    private applyLanguage(lang: Language): void {
        if (typeof document !== 'undefined') {
            const dir = lang === 'ar' ? 'rtl' : 'ltr';
            document.documentElement.setAttribute('lang', lang);
            document.documentElement.setAttribute('dir', dir);
            localStorage.setItem(this.LANG_KEY, lang);
            this.translate.use(lang);
        }
    }

    setLanguage(lang: Language): void {
        this.languageSignal.set(lang);
    }

    toggleLanguage(): void {
        this.languageSignal.update(current => current === 'en' ? 'ar' : 'en');
    }

    instant(key: string, params?: object): string {
        return this.translate.instant(key, params);
    }
}
