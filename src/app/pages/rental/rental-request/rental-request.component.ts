import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-rental-request',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule, TranslateModule],
    template: `
    <div class="rental-request-page">
      <div class="container container-md">
        <h1>Complete Your Rental Request</h1>
        <div class="rental-form-card">
          <form [formGroup]="form" class="rental-form">
            <h3>Delivery Information</h3>
            
            <div class="form-group">
              <label class="form-label">Street Address</label>
              <input type="text" class="form-input" formControlName="street" placeholder="Enter your street address">
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">City</label>
                <input type="text" class="form-input" formControlName="city">
              </div>
              <div class="form-group">
                <label class="form-label">Governorate</label>
                <input type="text" class="form-input" formControlName="governorate">
              </div>
            </div>
            
            <h3>Verification</h3>
            
            <div class="form-group">
              <label class="form-label">National ID Image</label>
              <div class="file-upload">
                <input type="file" accept="image/*" id="nationalId">
                <label for="nationalId" class="file-upload__label">
                  <i class="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload your ID</span>
                </label>
              </div>
            </div>
            
            <div class="form-group">
              <label class="form-label">Additional Notes (Optional)</label>
              <textarea class="form-textarea" formControlName="notes" rows="3" placeholder="Any special requests?"></textarea>
            </div>
            
            <button type="submit" class="btn btn-primary btn-lg btn-block">
              <i class="fas fa-paper-plane"></i>
              Submit Rental Request
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .rental-request-page { padding: calc(72px + var(--space-8)) 0 var(--space-12); min-height: 100vh; }
    h1 { text-align: center; margin-bottom: var(--space-8); }
    .rental-form-card { background: var(--bg-card); border: 1px solid var(--border-light); border-radius: var(--radius-xl); padding: var(--space-8); }
    h3 { font-size: 1.125rem; margin-bottom: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--border-light); }
    h3:first-of-type { border-top: none; padding-top: 0; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
    .form-textarea { width: 100%; padding: var(--space-3) var(--space-4); border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-secondary); color: var(--text-primary); resize: vertical; }
    .file-upload { position: relative; }
    .file-upload input { position: absolute; opacity: 0; width: 100%; height: 100%; cursor: pointer; }
    .file-upload__label { display: flex; flex-direction: column; align-items: center; gap: var(--space-2); padding: var(--space-6); background: var(--bg-secondary); border: 2px dashed var(--border-color); border-radius: var(--radius-lg); cursor: pointer; transition: all var(--transition-fast); }
    .file-upload__label:hover { border-color: var(--primary-400); }
    .file-upload__label i { font-size: 2rem; color: var(--primary-400); }
    .btn-block { width: 100%; margin-top: var(--space-6); }
  `]
})
export class RentalRequestComponent {
    form: FormGroup;

    constructor(private fb: FormBuilder, private route: ActivatedRoute) {
        this.form = this.fb.group({
            street: ['', Validators.required],
            city: ['', Validators.required],
            governorate: ['', Validators.required],
            notes: ['']
        });
    }
}
