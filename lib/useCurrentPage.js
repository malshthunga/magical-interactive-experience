"use client";

import { usePathname } from "next/navigation"; 

export function useCurrentPage() {
    const pathname = usePathname(); 

    const routeMap = {
        "/chat": "chat", 
        "/poll": "poll", 
        "/user-id": "userid", 
        "/" : "landing", 
        "/profile": "profile"
    };

    return routeMap[pathname] ?? "unknown";
}