import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ButtonComponent } from '../../atoms/button/button.component';
import {
  NotificationService,
  PushNotice,
} from '../../../services/notification.service';

@Component({
  selector: 'app-push-notifications',
  standalone: true,
  imports: [ButtonComponent],
  templateUrl: './push-notifications.component.html',
  styleUrl: './push-notifications.component.css',
})
export class PushNotificationsComponent {
  enabled = false;
  activating = false;
  errorMessage: string | null = null;
  notice: PushNotice | null = null;

  private noticeTimer?: ReturnType<typeof setTimeout>;
  private readonly notificationService = inject(NotificationService);

  constructor() {
    this.notificationService.notices$
      .pipe(takeUntilDestroyed())
      .subscribe((notice) => this.showNotice(notice));

    this.restore();
  }

  async enable(): Promise<void> {
    this.errorMessage = null;
    this.activating = true;
    try {
      const result = await this.notificationService.enable();
      this.enabled = result === 'enabled';
      if (result === 'denied') {
        this.errorMessage =
          'El navegador no ha concedido el permiso de notificaciones.';
      } else if (result === 'unsupported') {
        this.errorMessage = 'El navegador no admite notificaciones push.';
      }
    } catch (error) {
      console.error('Error activando las notificaciones:', error);
      this.errorMessage =
        'No se han podido activar las notificaciones. Inténtalo de nuevo.';
    } finally {
      this.activating = false;
    }
  }

  private async restore(): Promise<void> {
    try {
      this.enabled = await this.notificationService.restore();
    } catch (error) {
      console.error('Error reactivando las notificaciones:', error);
    }
  }

  private showNotice(notice: PushNotice): void {
    this.notice = notice;
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => (this.notice = null), 6000);
  }
}
