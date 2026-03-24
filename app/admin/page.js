"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebaseClient";
import {
  doc,
  setDoc,
  onSnapshot,
  updateDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc
} from "firebase/firestore";
import { POLL_CONFIG } from "@/lib/pollConfig";
import "./admin.css";

export default function AdminPage() {

  const COLLECTION_NAME = "events";

  const [showId, setShowId] = useState("");
  const [audienceSize, setAudienceSize] = useState("");
  const [currentShowId, setCurrentShowId] = useState(null);

  const [counts, setCounts] = useState({});
  const [currentPoll, setCurrentPoll] = useState("p1");
  const [currentPage, setCurrentPage] = useState("userid");
  const [projection, setProjection] = useState(false);
  const [selectedSet, setSelectedSet] = useState(null);
  const [poll2Winner, setPoll2Winner] = useState(null);
  const [poll3Winner, setPoll3Winner] = useState(null);

  const ITEM_TO_SET = {
    a: "Tea",
    b: "Kintsugi",
    c: "Jar",
    d: "Pen"
  };

  // load show
  const loadShow = async () => {
    if (!showId || !audienceSize) {
      alert("Enter show ID + audience size");
      return;
    }

    const showRef = doc(db, COLLECTION_NAME, showId);

    await setDoc(showRef, {
      currentPoll: "p1",
      currentPage: "userid",
      audienceSize: parseInt(audienceSize)
    }, { merge: true });

    setCurrentShowId(showId);
  };

  // real time
  useEffect(() => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);

    const unsubscribe = onSnapshot(showRef, (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      setCounts(data.counts || {});
      setCurrentPoll(data.currentPoll);
      setCurrentPage(data.currentPage);
      setSelectedSet(data.selectedSet);
      setPoll2Winner(data.poll2Winner);
      setPoll3Winner(data.poll3Winner);
    });

    return () => unsubscribe();
  }, [currentShowId]);

  // reset
  const resetShow = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);

    await setDoc(showRef, {
      currentPoll: "p1",
      currentPage: "userid",
      counts: {},
      votedUsers: {},
      selectedSet: null,
      poll1Winner: null,
      poll2Winner: null,
      poll3Winner: null
    }, { merge: true });

    const chatQuery = query(
      collection(db, "chat_message_collection"),
      where("showId", "==", currentShowId)
    );

    const snapshot = await getDocs(chatQuery);
    snapshot.forEach(async (docSnap) => {
      await deleteDoc(docSnap.ref);
    });

    alert("Show reset");
  };

  // navigation
  const updatePage = async (page, poll = null) => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);

    const updateData = { currentPage: page };
    if (poll) updateData.currentPoll = poll;

    await updateDoc(showRef, updateData);
  };

  // advance story
  const advanceStory = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);
    const snapshot = await getDoc(showRef);
    const data = snapshot.data();

    if (!data) return;

    const currentPoll = data.currentPoll;
    const pollCounts = data.counts?.[currentPoll] || {};

    const options = ["a","b","c","d"];

    let max = -1;
    let winners = [];

    options.forEach(opt => {
      const value = pollCounts[opt] || 0;
      if (value > max) {
        max = value;
        winners = [opt];
      } else if (value === max) {
        winners.push(opt);
      }
    });

    const winningOption =
      winners.length === 0
        ? options[Math.floor(Math.random() * options.length)]
        : winners[Math.floor(Math.random() * winners.length)];

    let nextPoll;
    let updateData = {};

    if (currentPoll === "p1") {
      nextPoll = "p2";
      updateData = {
        currentPoll: nextPoll,
        selectedSet: ITEM_TO_SET[winningOption],
        poll1Winner: winningOption
      };
    } else if (currentPoll === "p2") {
      nextPoll = "p3";
      updateData = {
        currentPoll: nextPoll,
        poll2Winner: winningOption
      };
    } else if (currentPoll === "p3") {
      nextPoll = "p4";
      updateData = {
        currentPoll: nextPoll,
        poll3Winner: winningOption
      };
    } else {
      nextPoll = "p2";
      updateData = { currentPoll: nextPoll };
    }

    updateData[`counts.${nextPoll}`] = { a:0,b:0,c:0,d:0 };

    await updateDoc(showRef, updateData);
  };
  const getPollOptions = () => {
    if (!currentPoll) return [];

    // P1
    if (currentPoll === "p1") {
      return POLL_CONFIG.p1.options;
    }

    // P2 (depends on selectedSet)
    if (currentPoll === "p2") {
      return POLL_CONFIG.p2[selectedSet]?.options || [];
    }

    // P3 (depends on poll2Winner)
    if (currentPoll === "p3") {
      return POLL_CONFIG.p3[poll2Winner] || [];
    }

    // P4 (depends on poll3Winner)
    if (currentPoll === "p4") {
      return POLL_CONFIG.p4[poll3Winner] || [];
    }

    return [];
  };
  // UI
  return (
    <div className={projection ? "projection-mode" : ""}>

      <button className="exit-btn" onClick={() => setProjection(false)}>
        Exit Projection
      </button>

      <div id="adminControls">

        <div className="admin-topbar">

          <img src="/assets/logo.png" className="logo" />

          <div className="show-controls">
            <input
              type="number"
              placeholder="Audience Size"
              value={audienceSize}
              onChange={(e) => setAudienceSize(e.target.value)}
            />

            <input
              type="text"
              placeholder="Enter Show ID"
              value={showId}
              onChange={(e) => setShowId(e.target.value)}
            />

            <button onClick={loadShow}>Load Show</button>
            <button onClick={resetShow}>Reset</button>
          </div>

        </div>

        {/* NAV */}
        <nav className="program-nav">
          <ul className="program-menu">

            <li className="dropdown">
              <a href="#">Fringe</a>

              <ul className="dropdown-content">

                <li><button onClick={() => updatePage("userid")}>User Setup</button></li>
                <li><button onClick={() => updatePage("chat")}>Chat</button></li>
                <li><button onClick={() => updatePage("poll","p1")}>Poll</button></li>

                <li><button onClick={() => setProjection(true)}>Projector</button></li>

                <li><hr /></li>

                <li><button onClick={() => updatePage("poll","p1")}>Back P1</button></li>
                <li><button onClick={() => updatePage("poll","p2")}>Back P2</button></li>
                <li><button onClick={() => updatePage("poll","p3")}>Back P3</button></li>

                <li><button onClick={advanceStory}>Advance Story</button></li>

              </ul>
            </li>

          </ul>
        </nav>
      </div>

      {/* POLL UI */}
      <div id="main-container">

        {currentPage === "poll" && (
          <div className="poll-container">

            <h2>Poll {currentPoll}</h2>

            const options = getPollOptions();

            {options.map((opt) => {
              const value = counts?.[currentPoll]?.[opt.id] || 0;

              const total = Object.values(counts?.[currentPoll] || {})
                .reduce((a, b) => a + b, 0);

              const percent = total ? (value / total) * 100 : 0;

              return (
                <div key={opt.id} className="option-row">

                  <div
                    className="bar-fill"
                    style={{ width: `${percent}%` }}
                  />

                  <div className="option-content">

                    {/* IMAGE (ONLY P1 HAS IT) */}
                    {opt.img && (
                      <img src={opt.img} className="item-img" />
                    )}

                    {/* TEXT / LABEL */}
                    <span>{opt.label || opt.text}</span>

                    {/* COUNT */}
                    <span className="vote-count">{value}</span>

                  </div>

                </div>
              );
            })}

          </div>
        )}

      </div>

    </div>
  );
}