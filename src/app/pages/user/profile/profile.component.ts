import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, TranslateModule],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss'
})
export class ProfileComponent {
    authService = inject(AuthService);
    private fb = inject(FormBuilder);

    profileForm: FormGroup = this.fb.group({
        fullName: [this.authService.user()?.fullName || '', Validators.required],
        email: [{ value: this.authService.user()?.email || '', disabled: true }],
        phone: [this.authService.user()?.phone || ''],
        street: [this.authService.user()?.address?.street || ''],
        city: [this.authService.user()?.address?.city || ''],
        governorate: [this.authService.user()?.address?.governorate || '']
    });

    loading = signal(false);
    success = signal(false);

    async onSubmit(): Promise<void> {
        if (this.profileForm.invalid) return;

        this.loading.set(true);

        try {
            const { fullName, phone, street, city, governorate } = this.profileForm.value;
            await this.authService.updateUserProfile({
                fullName,
                phone,
                address: { street, city, governorate }
            });
            this.success.set(true);
            setTimeout(() => this.success.set(false), 3000);
        } catch (error) {
            console.error('Error updating profile:', error);
        } finally {
            this.loading.set(false);
        }
    }
}
