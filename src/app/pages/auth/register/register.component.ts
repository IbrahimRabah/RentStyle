import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services';
import { UserRole } from '../../../core/models';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
    templateUrl: './register.component.html',
    styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnInit {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private route = inject(ActivatedRoute);

    registerForm: FormGroup = this.fb.group({
        role: ['renter' as UserRole],
        fullName: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.pattern(/^01[0125][0-9]{8}$/)]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
        agreeTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });

    loading = signal(false);
    error = signal<string | null>(null);
    showPassword = signal(false);
    showConfirmPassword = signal(false);

    ngOnInit(): void {
        // Check URL for role parameter
        const role = this.route.snapshot.queryParams['role'];
        if (role === 'vendor') {
            this.registerForm.patchValue({ role: 'vendor' });
        }
    }

    async onSubmit(): Promise<void> {
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.error.set(null);

        try {
            const { role, fullName, email, phone, password } = this.registerForm.value;
            await this.authService.register({ role, fullName, email, phone, password });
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

    togglePasswordVisibility(field: 'password' | 'confirm'): void {
        if (field === 'password') {
            this.showPassword.update(v => !v);
        } else {
            this.showConfirmPassword.update(v => !v);
        }
    }

    private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
        const password = control.get('password');
        const confirmPassword = control.get('confirmPassword');

        if (password && confirmPassword && password.value !== confirmPassword.value) {
            confirmPassword.setErrors({ passwordMismatch: true });
            return { passwordMismatch: true };
        }
        return null;
    }

    private getErrorMessage(code: string): string {
        const messages: Record<string, string> = {
            'auth/email-already-in-use': 'An account with this email already exists',
            'auth/invalid-email': 'Invalid email address',
            'auth/weak-password': 'Password is too weak',
            'auth/operation-not-allowed': 'Registration is currently disabled'
        };
        return messages[code] || 'An error occurred. Please try again';
    }

    get f() {
        return this.registerForm.controls;
    }
}
