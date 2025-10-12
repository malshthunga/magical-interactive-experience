import {
  getApps,
  initializeApp,
  cert,
  applicationDefault,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

function init() {
  if (getApps().length) return;
  const svc = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (svc) {
    const json = JSON.parse(svc);
    // Ensure newlines are correct in private key
    if (json.private_key && typeof json.private_key === "string") {
      json.private_key = json.private_key.replace(/\\n/g, "\n");
    }
    initializeApp({ credential: cert(json) });
  } else {
    // Fallback if running in GCP with default creds
    initializeApp({ credential: applicationDefault() });
  }
}
init();

export const adminDb = getFirestore();
export const adminAuth = getAuth();
