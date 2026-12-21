import { Injectable, Injector, NgZone, inject } from '@angular/core';
import { Functions, httpsCallable } from '@angular/fire/functions';
import {
    Messaging,
    getToken,
    isSupported,
    onMessage
} from '@angular/fire/messaging';
import { Subject } from 'rxjs';

import { environment } from '../../environments/environment';

export interface PushNotice {
    title: string;
    body: string;
}

export type ActivationResult = 'enabled' | 'denied' | 'unsupported';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    
    private readonly injector = inject(Injector);
    private readonly functions = inject(Functions);
    private readonly zone = inject(NgZone);

    private readonly noticeSubject = new Subject<PushNotice>();
    /** Mensajes recibidos con la app en primer plano. */
    readonly notices$ = this.noticeSubject.asObservable();

    private listening = false;

    /** Si el permiso ya estaba concedido, reactiva las notificaciones sin preguntar. */
    async restore(): Promise<boolean> {
        if (!(await isSupported()) || Notification.permission !== 'granted') return false;
        await this.connect();
        return true; 
    }

    /** Pide permiso al usuario. Debe llamarse desde un clic. */
    async enable(): Promise<ActivationResult> {
        if (!(await isSupported())) return 'unsupported';

        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return 'denied';

        await this.connect();
        return 'enabled';
    }  

    private async connect(): Promise<void> {
        // Se inyecta aqui porque Messaging no existe en navegadores no compatibles.
        const messaging = this.injector.get(Messaging);

        await navigator.serviceWorker.register('/firebase-messaging-sw.js');
        const serviceWorkerRegistration = await navigator.serviceWorker.ready;

        const token = await getToken(messaging, {
            vapidKey: environment.vapidKey,
            serviceWorkerRegistration
        });

        // El servidor suscribe el token al topic "players".
        await httpsCallable(this.functions, 'registerWebToken')({ token });

        this.listen(messaging);
    }

    private listen(messaging: Messaging): void {
        if (this.listening) return;
        this.listening = true;

        onMessage(messaging, payload => {
            this.zone.run(() => this.noticeSubject.next({
                title: payload.notification?.title ?? payload.data?.['title'] ?? 'Ctrl + Z',
                body: payload.notification?.body ?? payload.data?.['body'] ?? ''
            }));
        });
    }
}
