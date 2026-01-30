import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-wishlist',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <div class="wishlist-page">
      <div class="container">
        <h1>My Wishlist</h1>
        <div class="empty-state">
          <div class="empty-state__icon"><i class="fas fa-heart"></i></div>
          <h3>Your wishlist is empty</h3>
          <p>Save items you love to your wishlist</p>
          <a routerLink="/browse" class="btn btn-primary">Browse Collection</a>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .wishlist-page { padding: calc(72px + var(--space-8)) 0 var(--space-12); min-height: 100vh; }
    h1 { margin-bottom: var(--space-6); }
    .empty-state { text-align: center; padding: var(--space-16); }
    .empty-state__icon { width: 80px; height: 80px; margin: 0 auto var(--space-6); display: flex; align-items: center; justify-content: center; background: var(--bg-secondary); border-radius: var(--radius-full); }
    .empty-state__icon i { font-size: 2rem; color: var(--primary-400); }
    h3 { margin-bottom: var(--space-2); }
    p { color: var(--text-tertiary); margin-bottom: var(--space-6); }
  `]
})
export class WishlistComponent { }
