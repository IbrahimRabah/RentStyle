import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
    selector: 'app-add-item',
    standalone: true,
    imports: [CommonModule, RouterLink, ReactiveFormsModule],
    template: `
    <div class="page-container">
      <div class="container container-lg">
        <div class="page-header"><a routerLink="/vendor/items" class="back-link"><i class="fas fa-arrow-left"></i> Back to Items</a><h1>Add New Item</h1></div>
        <div class="form-card">
          <form [formGroup]="form">
            <h3>Basic Information</h3>
            <div class="form-group"><label class="form-label">Title</label><input type="text" class="form-input" formControlName="title" placeholder="e.g., Elegant Black Evening Gown"></div>
            <div class="form-group"><label class="form-label">Description</label><textarea class="form-input" formControlName="description" rows="4" placeholder="Describe your item in detail..."></textarea></div>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Category</label><select class="form-input" formControlName="category"><option value="dress">Dress</option><option value="suit">Suit</option></select></div>
              <div class="form-group"><label class="form-label">Type</label><select class="form-input" formControlName="type"><option value="evening_dress">Evening Dress</option><option value="wedding_dress">Wedding Dress</option><option value="formal_suit">Formal Suit</option></select></div>
            </div>
            <h3>Pricing</h3>
            <div class="form-row">
              <div class="form-group"><label class="form-label">Price per Day (EGP)</label><input type="number" class="form-input" formControlName="pricePerDay" placeholder="150"></div>
              <div class="form-group"><label class="form-label">Deposit (EGP)</label><input type="number" class="form-input" formControlName="deposit" placeholder="300"></div>
            </div>
            <h3>Photos</h3>
            <div class="upload-area"><i class="fas fa-cloud-upload-alt"></i><p>Drag and drop photos here, or click to browse</p><input type="file" multiple accept="image/*"></div>
            <div class="form-actions"><button type="button" class="btn btn-secondary">Save as Draft</button><button type="submit" class="btn btn-primary">Submit for Review</button></div>
          </form>
        </div>
      </div>
    </div>
  `,
    styles: [`.page-container { padding: calc(72px + var(--space-8)) 0 var(--space-12); min-height: 100vh; } .back-link { display: inline-flex; align-items: center; gap: var(--space-2); color: var(--text-tertiary); text-decoration: none; margin-bottom: var(--space-4); } .back-link:hover { color: var(--primary-500); } h1 { margin-bottom: var(--space-6); } .form-card { background: var(--bg-card); border: 1px solid var(--border-light); border-radius: var(--radius-xl); padding: var(--space-8); } h3 { font-size: 1.125rem; margin: var(--space-6) 0 var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--border-light); } h3:first-of-type { border-top: none; padding-top: 0; margin-top: 0; } .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); } textarea.form-input { resize: vertical; } .upload-area { border: 2px dashed var(--border-color); border-radius: var(--radius-lg); padding: var(--space-8); text-align: center; position: relative; cursor: pointer; } .upload-area:hover { border-color: var(--primary-400); } .upload-area i { font-size: 3rem; color: var(--primary-400); margin-bottom: var(--space-4); } .upload-area p { color: var(--text-tertiary); margin: 0; } .upload-area input { position: absolute; inset: 0; opacity: 0; cursor: pointer; } .form-actions { display: flex; gap: var(--space-4); justify-content: flex-end; margin-top: var(--space-8); }`]
})
export class AddItemComponent {
    form: FormGroup;
    constructor(private fb: FormBuilder) {
        this.form = this.fb.group({ title: ['', Validators.required], description: ['', Validators.required], category: ['dress'], type: ['evening_dress'], pricePerDay: ['', Validators.required], deposit: [''] });
    }
}
