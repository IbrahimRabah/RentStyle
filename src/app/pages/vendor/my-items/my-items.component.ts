import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-my-items',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="page-container">
      <div class="container">
        <div class="page-header"><h1>My Items</h1><a routerLink="/vendor/items/add" class="btn btn-primary"><i class="fas fa-plus"></i> Add New Item</a></div>
        <div class="empty-state"><div class="empty-state__icon"><i class="fas fa-box"></i></div><h3>No items yet</h3><p>Start listing your items for rent</p><a routerLink="/vendor/items/add" class="btn btn-primary">Add Your First Item</a></div>
      </div>
    </div>
  `,
    styles: [`.page-container { padding: calc(72px + var(--space-8)) 0 var(--space-12); min-height: 100vh; } .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-6); } .empty-state { text-align: center; padding: var(--space-16); } .empty-state__icon { width: 80px; height: 80px; margin: 0 auto var(--space-6); display: flex; align-items: center; justify-content: center; background: var(--bg-secondary); border-radius: var(--radius-full); } .empty-state__icon i { font-size: 2rem; color: var(--text-tertiary); } h3 { margin-bottom: var(--space-2); } p { color: var(--text-tertiary); margin-bottom: var(--space-6); }`]
})
export class MyItemsComponent { }
