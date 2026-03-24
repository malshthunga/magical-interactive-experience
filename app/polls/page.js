"use client"; 

import { useEffect, useState } from "react";
import { doc, onSnapshot, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebasClient"; 
import { useRouter } from "next/navigation";
import {POLL_CONFIG} from "@/lib/pollConfig"; 
import { POLL_TEXT } from "@/lib/pollText";
import "./poll.css"; 

export default function PollPage() {
    const router = useRouter();

    const[showId, setShowId] = useState(null);
    const[userId, setUserId] = useState(null);
    const [currentPoll, setCurrentPoll] = useState("p1");
    const [selectedSet, setSelectedSet] = useState(null);
    const [poll1Winner, setPoll1Winner] = useState(null);
    const [poll2Winner, setPoll2Winner] = useState(null);
    // const[questions, setQuestions] = useState([]);
    const[hasSubmitted, setHasSubmitted ] = useState(false);

    useEffect(() => {
        const storedShowId = localStorage.getItem("showId");
        let storedUserId = localStorage.getItem("userId");
        if(!storedShowId) {
            router.push("/");
            return;
        }

        if(!storedUserId) {
            storedUserId = crypto.randomUUID();
            localStorage.setItem("userId", storedUserId);
        }

        setShowId(storedShowId);
        setUserId(storedUserId);
        }, []);

        //firestore listener
        useEffect(() => {
            const showRef = doc(db, "shows", showId);

            const unsub = onSnapshot(showRef, (snap) => {
                const data = snap.data();
                if(!data) return;

                if(data.active === false){
                    localStorage.clear();
                    router.push("/");
                    return; 
                }

                if(data.currentPage === "chat") router.push("/chat");
                if(data.currentPage === "userid") router.push("/user-id");
                if(data.currentPage === "fringe") window.location.href = "https://www.creartdigitalmedia.com.au/fringe-2026";

                setCurrentPoll(data.currentPoll);
                setCurrentPage(data.currentPage);

                setSelectedSet(data.selectedSet);
                setPoll2Winner(data.poll2Winner);
                setPoll3Winner(data.poll3Winner);

                const voted = data.votedUsers?.[data.currentPoll]?.[userId]|| false;
                setHasSubmitted(voted);

            }); 
            return() => unsub();

        }, [showId, userId]);

        //vote
        const handleVote = async (option) => {
            if (hasSubmitted) return; 
            setHasSubmitted(true);

            const showRef = doc(db, "shows", showId); 

            await updateDoc(showRef, {
                [`counts.${currentPoll}.${option}`]: increment(1),
                [`votedUsers.${currentPoll}.${userId}`]: true,
            });
        };

        //emoji
        const sendEmoji = async (emoji) => {
            await addDoc(collection(db, "emoji"), {
                showId, emoji, timestamp: Timestamp.now(), pageType:"poll"
            });
        };

        //render
        return ( 
    <main className="app-shell">
      <div className="app-content">

        {/* POLL 1 */}
        {currentPoll === "p1" && (
          <div className="poll-container active">
            <div className="poll-bars">
              {POLL_CONFIG.p1.options.map((opt) => (
                <button
                  key={opt.id}
                  className="poll-option"
                  onClick={() => handleVote(opt.id)}
                >
                  <img src={opt.img} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* POLL 2-4 */}
        {["p2", "p3", "p4"].includes(currentPoll) && (
          <div className="poll-container active">
            <div className="options-container">
              {["a", "b", "c", "d"].map((opt, i) => (
                <div
                  key={opt}
                  className="poll-option"
                  onClick={() => handleVote(opt)}
                >
                  <img
                    src={`/poll/assets/P2/${opt.toUpperCase()}1.png`}
                    className="poll-avatar"
                  />
                  <div className="option-text">
                    {questions[i]}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EMOJI */}
        <div className="emoji-container">
          {["😄","😭","☺️","😕","🥰"].map((e) => (
            <button key={e} onClick={() => sendEmoji(e)}>
              {e}
            </button>
          ))}
        </div>

      </div>
    </main>
  );
}