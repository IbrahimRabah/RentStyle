import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-forgot-password',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
    template: `
    <div class="auth-page">
      <div class="auth-container" style="justify-content: center;">
        <div class="auth-form-wrapper">
          <div class="auth-form-content">
            <a routerLink="/" class="back-link">
              <i class="fas fa-arrow-left"></i>
              Back to Home
            </a>
            
            <div class="auth-form-header">
              <h2>{{ 'AUTH.FORGOT_PASSWORD' | translate }}</h2>
              <p>Enter your email address and we'll send you a reset link.</p>
            </div>
            
            @if (submitted) {
              <div class="alert alert-success">
                <i class="fas fa-check-circle"></i>
                <span>Password reset email sent! Check your inbox.</span>
              </div>
            }
            
            <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
              <div class="form-group">
                <label class="form-label" for="email">{{ 'AUTH.EMAIL' | translate }}</label>
                <div class="input-wrapper">
                  <i class="fas fa-envelope"></i>
                  <input 
                    type="email" 
                    id="email" 
                    formControlName="email"
                    class="form-input"
                    placeholder="name&#64;example.com"
                  >
                </div>
              </div>
              
              <button type="submit" class="btn btn-primary btn-lg btn-block" [disabled]="loading">
                @if (loading) {
                  <i class="fas fa-spinner fa-spin"></i>
                } @else {
                  <i class="fas fa-paper-plane"></i>
                }
                Send Reset Link
              </button>
            </form>
            
            <div class="auth-links">
              <a routerLink="/auth/login">Back to Login</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    @import '../auth-shared';
    
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--text-tertiary);
      text-decoration: none;
      font-size: 0.875rem;
      margin-bottom: var(--space-8);
      
      &:hover {
        color: var(--primary-500);
      }
    }
    
    .auth-links {
      text-align: center;
      margin-top: var(--space-6);
      
      a {
        color: var(--primary-500);
        text-decoration: none;
        
        &:hover {
          text-decoration: underline;
        }
      }
    }
  `]
})
export class ForgotPasswordComponent {
    form: FormGroup;
    loading = false;
    submitted = false;

    constructor(private fb: FormBuilder) {
        this.form = this.fb.group({
            email: ['', [Validators.required, Validators.email]]
        });
    }

    onSubmit(): void {
        if (this.form.invalid) return;

        this.loading = true;
        // TODO: Implement password reset
        setTimeout(() => {
            this.loading = false;
            this.submitted = true;
        }, 1500);
    }
}
