import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let msg of notificationService.messages()" 
           class="toast animate-slide-in"
           [ngClass]="'toast-' + msg.type">
        <div class="toast-icon">
          <span *ngIf="msg.type === 'success'">✅</span>
          <span *ngIf="msg.type === 'error'">❌</span>
          <span *ngIf="msg.type === 'info'">ℹ️</span>
        </div>
        <div class="toast-content">{{ msg.message }}</div>
        <button class="toast-close" (click)="notificationService.remove(msg.id)">✕</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      min-width: 300px;
      max-width: 400px;
      border-left: 4px solid var(--border-color);
    }

    .toast-success { border-left-color: var(--success); }
    .toast-error { border-left-color: var(--danger); }
    .toast-info { border-left-color: var(--primary-color); }

    .toast-content {
      flex: 1;
      font-size: 0.9rem;
      font-weight: 500;
      color: var(--text-main);
    }

    .toast-close {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: var(--text-muted);
      padding: 0 4px;
    }

    .toast-close:hover {
      color: var(--text-main);
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .animate-slide-in {
      animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
    }
  `]
})
export class NotificationComponent {
  notificationService = inject(NotificationService);
}
