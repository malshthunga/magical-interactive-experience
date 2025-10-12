"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/firebaseClient";
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
} from "firebase/firestore";
import Butterfly from "../components/Butterfly";
import UserViewModal from "@/components/UserViewModal";

export default function Home() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("eventId") || "";
  const sectionId = searchParams.get("sectionId") || "";
  const [feedbacks, setFeedbacks] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let unsub = () => {};
    // 1) Specific section: /?eventId=...&sectionId=...
    if (eventId && sectionId) {
      const ref = collection(
        db,
        "events",
        eventId,
        "sections",
        sectionId,
        "feedbacks"
      );
      const q = query(ref, orderBy("createdAt", "desc"), limit(10));
      unsub = onSnapshot(q, (snap) => {
        setFeedbacks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
    }
    // 2) Whole event (all sections): /?eventId=...
    else if (eventId && !sectionId) {
      const q = query(
        collectionGroup(db, "feedbacks"),
        where("eventId", "==", eventId),
        orderBy("createdAt", "desc"),
        limit(10)
      );
      unsub = onSnapshot(q, (snap) => {
        setFeedbacks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
    }
    // 3) No params → all feedback (collectionGroup)
    else {
      const q = query(
        collectionGroup(db, "feedbacks"),
        orderBy("createdAt", "desc"),
        limit(10)
      );
      unsub = onSnapshot(q, (snap) => {
        setFeedbacks(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      });
    }
    return () => unsub();
  }, [eventId, sectionId]);

  const seedsRef = useRef({});
  const seeds = useMemo(() => {
    const s = seedsRef.current;
    feedbacks.forEach((f) => {
      if (!s[f.id]) {
        s[f.id] = {
          x: Math.random(),
          y: Math.random(),
          rot: (Math.random() - 0.5) * 14,
          speed: 5000 + Math.random() * 5000,
        };
      }
    });
    return s;
  }, [feedbacks]);

  return (
    <main className="background">
      <div id="container">
        {feedbacks.map((f) => (
          <Butterfly
            key={f.id}
            title={f.title || "Untitled"}
            seed={seeds[f.id]}
            onClick={() => setSelected(f)}
          />
        ))}

        {selected && (
          <UserViewModal
            open={open}
            onClose={() => setSelected(null)}
            feedback={selected}
          >
            <div className="h-full text-purple-900 text-[15px] leading-6 text-center whitespace-pre-wrap break-words [overflow-wrap:anywhere] [word-break:break-word]">
              {selected.content}
              {selected.name && (
                <div className="mt-3 text-[13px] italic text-purple-900/85">
                  <span className="font-semibold text-purple-700">From:</span>{" "}
                  {selected.name}
                </div>
              )}
            </div>
          </UserViewModal>
        )}
      </div>
    </main>
  );
}
