import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
    templateUrl: './login.component.html',
    styleUrl: './login.component.scss'
})
export class LoginComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);

    loginForm: FormGroup = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        rememberMe: [false]
    });

    loading = signal(false);
    error = signal<string | null>(null);
    showPassword = signal(false);

    async onSubmit(): Promise<void> {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.error.set(null);

        try {
            const { email, password } = this.loginForm.value;
            await this.authService.login({ email, password });
        } catch (err: any) {
            this.error.set(this.getErrorMessage(err.code));
        } finally {
            this.loading.set(false);
        }
    }

    async loginWithGoogle(): Promise<void> {
        try {
            await this.authService.loginWithGoogle();
        } catch (err: any) {
            this.error.set(this.getErrorMessage(err.code));
        }
    }

    togglePasswordVisibility(): void {
        this.showPassword.update(v => !v);
    }

    private getErrorMessage(code: string): string {
        const messages: Record<string, string> = {
            'auth/user-not-found': 'No account found with this email',
            'auth/wrong-password': 'Incorrect password',
            'auth/invalid-credential': 'Invalid email or password',
            'auth/too-many-requests': 'Too many attempts. Please try again later',
            'auth/user-disabled': 'This account has been disabled'
        };
        return messages[code] || 'An error occurred. Please try again';
    }

    get f() {
        return this.loginForm.controls;
    }
}
