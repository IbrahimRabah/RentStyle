import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-not-found',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    template: `
    <div class="not-found">
      <div class="not-found__content">
        <span class="not-found__code">404</span>
        <h1>Page Not Found</h1>
        <p>The page you're looking for doesn't exist or has been moved.</p>
        <a routerLink="/" class="btn btn-primary btn-lg">
          <i class="fas fa-home"></i>
          Back to Home
        </a>
      </div>
    </div>
  `,
    styles: [`
    .not-found {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-8);
      text-align: center;
      
      &__content {
        max-width: 400px;
      }
      
      &__code {
        font-size: 8rem;
        font-weight: 700;
        line-height: 1;
        background: linear-gradient(135deg, var(--primary-500), var(--secondary-500));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      
      h1 {
        margin: var(--space-4) 0 var(--space-2);
      }
      
      p {
        color: var(--text-tertiary);
        margin-bottom: var(--space-6);
      }
    }
  `]
})
export class NotFoundComponent { }
