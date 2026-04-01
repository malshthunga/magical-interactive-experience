  "use client"; 

  import { use, useEffect, useState } from "react"; 
  import { doc, onSnapshot, updateDoc, increment, addDoc, collection, Timestamp } from "firebase/firestore"; 
  import { db } from "@/lib/firebaseClient"; 
  import { useRouter } from "next/navigation";
  import { POLL_CONFIG } from "@/lib/pollConfig"; 
  import "./poll.css";

  export default function PollPage() {
    const router = useRouter();
    const [showId, setShowId] = useState(null);
    const [userId, setUserId] = useState(null);
    const [currentPoll, setCurrentPoll] = useState(null);
    const [selectedSet, setSelectedSet] = useState(null); 
    const [poll2Winner, setPoll2Winner] = useState(null); 
    const [poll3Winner, setPoll3Winner] = useState(null);
    const [options, setOptions] = useState([]);
    const [hasSubmitted, setHasSubmitted] = useState(false);


    useEffect(() => {
      const storedShowId = sessionStorage.getItem("showId"); 
      let storedUserId = sessionStorage.getItem("userId"); 

      if(!storedShowId) {
        router.push("/");
        return;
      }

      if (!storedUserId) {
        storedUserId = crypto.randomUUID();
        sessionStorage.setItem("userId", storedUserId);
      }

      setShowId(storedShowId); 
      setUserId(storedUserId);
    }, []);

    //----FIRESTORE LISTENER ----//
    useEffect(() => {
      if (!showId || !userId) return; 
      
      const showRef = doc(db, "shows", showId); 
      const unsub = onSnapshot(showRef, (snap) => {
        const data = snap.data();
        if (!data) return; 

        //navigation control 
        if (data.active === false) {
          localStorage.clear(); 
          router.push("/");
          return;
        }

        if (data.currentPage === "chat") router.push("/chat"); 
        if (data.currentPage === "userid") router.push("/user-id");
        if (data.currentPage === "fringe") window.location.href = "https://www.creartdigitalmedia.com.au/fringe-2026";
        if (data.currentPage !=="poll") return;
        //state updates
        setCurrentPoll(data.currentPoll); 
        setSelectedSet(data.selectedSet);
        setPoll2Winner(data.poll2Winner); 

        const voted = data.votedUsers?.[data.currentPoll]?.[userId] || false; 

        setHasSubmitted(voted);
        // poll logic 

        if (data.currentPoll === "p1") {
          setOptions(POLL_CONFIG.p1.options);
        }

        const mapSet = {
          Tea: "A", 
          Kintsugi: "B", 
          Jar:"C", 
          Pen:"D"
        };

        if (data.currentPoll === "p2" && data.selectedSet) {

          let setKey = data.selectedSet;
          if (["Tea", "Kintsugi", "Jar", "Pen"].includes(setKey)) {
            setKey = mapSet[setKey];
          }
          const pollData = POLL_CONFIG.p2[setKey];
          setOptions(pollData?.options || []);
        }

        if (data.currentPoll === "p3" && data.poll2Winner) {
          const setKey = mapSet[data.selectedSet]; 
          const key = setKey + data.poll2Winner.toUpperCase(); 
          setOptions(POLL_CONFIG.p3[key] || []);
        }

        // P4 depends ONLY on p1
        if (data.currentPoll === "p4" && data.selectedSet) {
          const setKey = mapSet[data.selectedSet];
          setOptions(POLL_CONFIG.p4[setKey] || []);
        }
      });

      return () => unsub();
    }, [showId, userId]);
    //vote 
    const handleVote = async (optionId) => {
      if (hasSubmitted) return; 

      setHasSubmitted(true); 
      const showRef = doc(db, "shows", showId); 

      await updateDoc(showRef, {
        [`counts.${currentPoll}.${optionId}`]: increment(1),
        [`votedUsers.${currentPoll}.${userId}`]: true
      });
    };

    ///emoji
    const sendEmoji = async (emoji) => {
      await addDoc(collection(db, "shows", showId, "emojis"), {
        showId,
        emoji,
        timestamp: Timestamp.now(),
        pageType: "poll"
      });
    };


    //UI
    return (
      <main className="app-shell">
        <div className="app-content">

          {/* -------- P1 -------- */}
          {currentPoll === "p1" && (
            <div className="poll-container active">
              <div className="poll-bars">
                {options.map((opt) => (
                  <button
                    key={opt.id}
                    className="poll-option"
                    onClick={() => handleVote(opt.id)}
                  >
                    <img src={opt.img} alt={opt.label} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* -------- P2 / P3 / P4 -------- */}
          {["p2", "p3", "p4"].includes(currentPoll) && (
            <div className="poll-container active">
              <div className="options-container">

                {options.map((opt) => (
                  <div
                    key={opt.id}
                    className="poll-option-row"
                    onClick={() => handleVote(opt.id)}
                  >
                    <div className="option-image">
                      {opt.key && (
                        <img
                          src={`/assets/P2/${opt.key}.png`}
                          className="poll-avatar"
                        />
                      )}
                    </div>

                    <div className="option-text">
                      {opt.text || ""}
                    </div>

                  </div>
                ))}

              </div>
            </div>
          )}

          <div className="emoji-container">
            {["😄", "😭", "☺️", "😕", "🥰"].map((e) => (
              <button key={e} onClick={() => sendEmoji(e)}>
                {e}
              </button>
            ))}
          </div>

        </div>
      </main>
    );
  } 

