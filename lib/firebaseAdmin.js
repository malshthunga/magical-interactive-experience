import {
  getApps,
  initializeApp,
  cert,
  applicationDefault,
} from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";

//intialise function
function init() {
  //prevent duplicate initialization
  if (getApps().length) return;
  //read firebase service account JSON from enviornment variable
  const svc = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (svc) {
    //parse the JSON key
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
