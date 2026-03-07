// import firestore functions from firebase SDK
import { doc, getDoc } from "firebase/firestore";
// import firestore database instance
import { db } from "@/lib/firebaseClient";

/* 
validateShow()
- to check whether the show ID is valid and active allowing 
- the user to continue to pages like chat, poll, avatar selection. 

Parameters:
- showId stored in sessionStorage
- next.js router used to redirect the users 
*/

export async function validateShow(showId, router) {
    if(!showId) {
        //redirect user back to show entry page
        router.push("/mirror-xr");

        return false;
    }

    try {
        // firestore structure
        const showRef = doc(
            db, 
            "Mirror-XR-AF26-poll-magical-item", 
            showId
        );


        // retrieve show document from firestore
        const snap = await getDoc(showRef);

        // if show does not exist
        if (!snap.exists()) {
            router.push("/mirror-xr");
            return false; 
        }

        // get the data stored in the show document
        const data = snap.data();

        // check if the show if currently active 
        // admin panel can toggle this value
        if (!data.isActive) {
            //if show has ended redirect users
            router.push("/mirror-xr");
            return false;
        }

        // if all checks pass
        return true;
    } catch (error) {
        //if something goes wrong
        console.error("show validation failed:",error);
        router.push("/mirror-xr");
        return false;
    }
}
