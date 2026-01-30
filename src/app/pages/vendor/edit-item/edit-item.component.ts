import { Component } from '@angular/core'; import { CommonModule } from '@angular/common'; import { RouterLink } from '@angular/router';
@Component({ selector: 'app-edit-item', standalone: true, imports: [CommonModule, RouterLink], template: `<div class="page-container"><div class="container"><h1>Edit Item</h1><p>Edit item form coming soon...</p><a routerLink="/vendor/items" class="btn btn-secondary">Back to Items</a></div></div>`, styles: [`.page-container { padding: calc(72px + var(--space-8)) 0 var(--space-12); min-height: 100vh; }`] })
export class EditItemComponent { }
