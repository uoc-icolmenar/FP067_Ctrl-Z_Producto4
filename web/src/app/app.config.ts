import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import {
  provideFirebaseApp,
  initializeApp,
  getApp
} from '@angular/fire/app';

import {
  provideFirestore,
  getFirestore
} from '@angular/fire/firestore';

import {
  provideStorage,
  getStorage
} from '@angular/fire/storage';

import {
  provideMessaging,
  getMessaging
} from '@angular/fire/messaging';

import {
  provideFunctions,
  getFunctions
} from '@angular/fire/functions';

import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),

    provideFirebaseApp(() =>
      initializeApp(environment.firebase)
    ),

    provideFirestore(() =>
      getFirestore()
    ),

    provideStorage(() =>
      getStorage()
    ),

    provideMessaging(() =>
      getMessaging()
    ),
    
    // Misma región que las Cloud Functions desplegadas
    provideFunctions(() => 
      getFunctions(getApp(), 'europe-southwest1')
    )
  ]
};