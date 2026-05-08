import { Injectable, signal } from '@angular/core';

export interface NotificationMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private messagesSignal = signal<NotificationMessage[]>([]);
  public messages = this.messagesSignal.asReadonly();
  private nextId = 0;

  show(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const id = this.nextId++;
    this.messagesSignal.update(msgs => [...msgs, { id, message, type }]);
    
    setTimeout(() => {
      this.remove(id);
    }, 4000);
  }

  showSuccess(message: string) {
    this.show(message, 'success');
  }

  showError(message: string) {
    this.show(message, 'error');
  }

  remove(id: number) {
    this.messagesSignal.update(msgs => msgs.filter(m => m.id !== id));
  }
}
