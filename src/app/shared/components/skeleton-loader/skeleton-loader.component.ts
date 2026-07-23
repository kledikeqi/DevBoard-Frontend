import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton" [class]="variant" [style.width]="width" [style.height]="height">
      <div class="shimmer"></div>
    </div>
  `,
  styles: [`
    .skeleton {
      border-radius: 8px;
      background: #e2e8f0;
      position: relative;
      overflow: hidden;
    }
    :host-context(.dark-theme) .skeleton { background: #313244; }

    .shimmer {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%);
      animation: shimmer 1.5s infinite;
    }
    :host-context(.dark-theme) .shimmer {
      background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%);
    }

    .text { height: 14px; width: 80%; }
    .title { height: 24px; width: 60%; }
    .avatar { height: 40px; width: 40px; border-radius: 50%; }
    .card { height: 120px; width: 100%; }
    .rect { height: 200px; width: 100%; }

    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
  `]
})
export class SkeletonLoaderComponent {
  @Input() variant: 'text' | 'title' | 'avatar' | 'card' | 'rect' = 'text';
  @Input() width = '100%';
  @Input() height = '';
}
