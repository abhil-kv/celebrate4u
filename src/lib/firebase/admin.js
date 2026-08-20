// Firebase ADMIN SDK — server-only. Import this only from Route Handlers
// (src/app/api/**) or Server Components, never from a "use client" file.
//
// Migration note: this module has zero Next.js-specific code. When you
// move to Node + Express, copy it into the Express project unchanged and
// import it from your route files there.
import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) {
    throw new Error(
      "FIREBASE_SERVICE_ACCOUNT_KEY is not set. Add it to .env.local (see .env.local.example)."
    );
  }
  return JSON.parse(raw);
}

function getAdminApp() {
  if (getApps().length) return getApps()[0];
  return initializeApp({
    credential: cert(loadServiceAccount()),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

export const adminApp = getAdminApp();
export const adminDb = getFirestore(adminApp);
export const adminBucket = getStorage(adminApp).bucket();
