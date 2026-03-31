"use client";

import { useEffect } from "react"; 
import { useRouter } from "next/navigation"; 
import { doc, onSnapshot } from "firebase/firestore"; 
import { db } from "@/lib/firebaseClient"; 
import { useCurrentPage } from "@/lib/useCurrentPage"; 


export default function PageListener() {
    const router = useRouter(); 
    const currentPage = useCurrentPage(); 

    useEffect(() => {
        const showId = sessionStorage.getItem("showId");

        if (!showId) return;
        const showRef = doc(db, "shows", showId);

        const unsubscribe = onSnapshot(showRef, (docSnap) => {
            if (!docSnap.exists()) return;

            if (currentPage === "profile") return;

            const data = docSnap.data();
            const targetPage = data.currentPage;      
            if (!targetPage || targetPage === "fringe") return;

            //prevent redirect loop
            if (currentPage === targetPage) return;

            console.log("Redirecting to:", targetPage);

            const routeMap = {
                chat: "/chat",
                poll: "/poll",
                userid: "/user-id",
                landing: "/",
            };

            const targetRoute = routeMap[targetPage];
            if (!targetRoute) return;

            router.push(targetRoute);
        });

        return () => unsubscribe();
    }, [currentPage, router]);

    return null;
}  
