import { Injectable, signal, computed, effect } from '@angular/core';

export type Theme = 'light' | 'dark';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    private readonly THEME_KEY = 'rentstyle-theme';

    private themeSignal = signal<Theme>(this.getStoredTheme());

    readonly theme = this.themeSignal.asReadonly();
    readonly isDark = computed(() => this.themeSignal() === 'dark');
    readonly isLight = computed(() => this.themeSignal() === 'light');

    constructor() {
        // Apply theme on initialization
        effect(() => {
            this.applyTheme(this.themeSignal());
        });
    }

    private getStoredTheme(): Theme {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(this.THEME_KEY) as Theme;
            if (stored) return stored;

            // Check system preference
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                return 'dark';
            }
        }
        return 'light';
    }

    private applyTheme(theme: Theme): void {
        if (typeof document !== 'undefined') {
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem(this.THEME_KEY, theme);
        }
    }

    toggleTheme(): void {
        this.themeSignal.update(current => current === 'light' ? 'dark' : 'light');
    }

    setTheme(theme: Theme): void {
        this.themeSignal.set(theme);
    }
}
