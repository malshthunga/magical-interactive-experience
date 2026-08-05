"use client"; 


import { useEffect, useState } from "react"; 
import { db } from "@/lib/firebaseClient"; 

import { collection, onSnapshot, query, orderBy } from "firebase/firestore"; 

import "./user-display.css"; 
export default function UserDisplay() {
    const[users, setUsers] = useState([]);

    useEffect(() => {
        const showId = sessionStorage.getItem("showId"); 
        if(!showId) return; 

        const q = query(
            collection(db, "shows", showId, "users"), 
            orderBy("joinedAt", "asc")
        );

        const unsub = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id, 
                ...doc.data()
            }));
            setUsers(list);
        });
        return () => unsub();
    }, []);

    return (
        <main className="user-display">
            {users.map((user) => (
                <div key={user.id} className="user-card">
                    <div className="avatar" style={{ background: user.avatarBgColor }}>
                        <img src={user.avatar}/>
                    </div>
                    <div className="username">{user.username}</div>
                </div>
            ))}
        </main>
    );
}