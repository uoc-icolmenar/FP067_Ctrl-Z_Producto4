// SDK de Cloud Functions para crear triggers y escribir logs.
const {logger} = require("firebase-functions");
const {onRequest} = require("firebase-functions/https");
const {onDocumentCreated} = require("firebase-functions/firestore");

// SDK de Firebase Admin para acceder a Firestore, Messaging y al resto de Firebase.
const {initializeApp} = require("firebase-admin/app");
const {getFirestore} = require("firebase-admin/firestore");

initializeApp();
