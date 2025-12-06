import { Component, input } from '@angular/core';

import { ProgressSpinner } from 'primeng/progressspinner';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  imports: [ProgressSpinner],
  template: `
     <div class="loading-container">
        <p-progressSpinner strokeWidth="3" animationDuration="1s"></p-progressSpinner>
        @if (loadingText()) {
            <p>{{ loadingText() }}</p>
        }
    </div>
  `,
  styles: [`
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      gap: 1rem;
    }
  `]
})
export class LoadingSpinnerComponent {
    loadingText = input<string>();
}
