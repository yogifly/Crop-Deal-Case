import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'danger' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts = signal<ToastMessage[]>([]);
  private counter = 0;

  show(text: string, type: 'success' | 'danger' | 'warning' | 'info' = 'info') {
    const id = ++this.counter;
    this.toasts.update(current => [...current, { id, text, type }]);

    setTimeout(() => {
      this.remove(id);
    }, 4000);
  }

  success(text: string) {
    this.show(text, 'success');
  }

  error(text: string) {
    this.show(text, 'danger');
  }

  warning(text: string) {
    this.show(text, 'warning');
  }

  info(text: string) {
    this.show(text, 'info');
  }

  remove(id: number) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }
}

