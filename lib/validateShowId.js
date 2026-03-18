import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebaseClient";

export async function validateShowId(showId){
    if (!showId) return false; 

    const showRef = doc(db, "shows", showId); 
    const snap = await getDoc(showRef);

    if (!snap.exists()) return false;

    const data = snap.data();
    const isActive = data.active === true;

    const notExpired = !data.expiresAt || data.expiresAt.toDate() > new Date();
    return isActive && notExpired;
}