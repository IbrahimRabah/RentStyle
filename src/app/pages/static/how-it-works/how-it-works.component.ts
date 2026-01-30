import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
    selector: 'app-how-it-works',
    standalone: true,
    imports: [CommonModule, RouterLink, TranslateModule],
    templateUrl: './how-it-works.component.html',
    styleUrl: './how-it-works.component.scss'
})
export class HowItWorksComponent {
    steps = [
        {
            number: '01',
            icon: 'fas fa-search',
            title: 'Browse Our Collection',
            description: 'Explore our wide range of designer dresses and suits. Filter by size, color, style, and occasion to find your perfect match.'
        },
        {
            number: '02',
            icon: 'fas fa-calendar-alt',
            title: 'Choose Your Dates',
            description: 'Select the dates you need the outfit. Choose from 1-7 day rental periods. Check real-time availability.'
        },
        {
            number: '03',
            icon: 'fas fa-user-check',
            title: 'Submit Your Request',
            description: 'Provide your details and preferred delivery location. Upload your ID for verification. Secure payment processing.'
        },
        {
            number: '04',
            icon: 'fas fa-truck',
            title: 'We Deliver to You',
            description: 'Your outfit arrives at your doorstep, pressed and ready to wear. Free delivery in Cairo and Alexandria.'
        },
        {
            number: '05',
            icon: 'fas fa-star',
            title: 'Shine at Your Event',
            description: 'Look stunning in designer fashion. No need to worry about storage or cleaning. Just enjoy your special occasion.'
        },
        {
            number: '06',
            icon: 'fas fa-undo',
            title: 'Easy Returns',
            description: 'Simply schedule a pickup when you\'re done. No cleaning required - we handle everything for you.'
        }
    ];

    faqs = [
        {
            question: 'What if the item doesn\'t fit?',
            answer: 'We provide detailed size guides and measurements for each item. If there\'s a sizing issue, contact us immediately and we\'ll work to find a solution.'
        },
        {
            question: 'How do I pay?',
            answer: 'We accept cash on delivery, credit/debit cards, and mobile wallet payments. A security deposit is required and will be refunded upon safe return.'
        },
        {
            question: 'What if I damage the item?',
            answer: 'Minor wear is expected. For significant damage, repair costs may be deducted from your deposit. Always handle items with care.'
        },
        {
            question: 'Can I extend my rental?',
            answer: 'Yes! Contact us before your return date to extend your rental, subject to availability.'
        }
    ];
}
