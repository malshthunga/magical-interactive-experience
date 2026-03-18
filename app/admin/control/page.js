"use client";

import { useEffect, useState } from "react";
import "./admin.css";

import { db } from "@/lib/firebaseClient";
import {
  onSnapshot,
  getDoc,
  updateDoc,
  doc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
} from "firebase/firestore";

export default function AdminPage() {
  const COLLECTION_NAME = "shows";

  const [showId, setShowId] = useState("");
  const [audienceSize, setAudienceSize] = useState("");
  const [currentShowId, setCurrentShowId] = useState(null);
  const [projectionMode, setProjectionMode] = useState(false);
  const [unsubscribe, setUnsubscribe] = useState(null);

  const [counts, setCounts] = useState({});
  const [activePoll, setActivePoll] = useState("p1");
  const [currentPageState, setCurrentPageState] = useState("userid");

  const ITEM_TO_SET = {
    a: "Tea",
    b: "Kintsugi",
    c: "Jar",
    d: "Pen",
  };

  //load show
  const handleShow = async () => {
    if (!showId) return alert("Enter show ID");
    if (!audienceSize) return alert("Enter audience Size");

    const parsedSize = parseInt(audienceSize, 10);
    setCurrentShowId(showId);

    const showRef = doc(db, COLLECTION_NAME, showId);

    await setDoc(
      showRef,
      {
        active: true,
        currentPoll: "p1",
        currentPage: "userid",
        audienceSize: parsedSize,
        counts: {},
      },
      { merge: true }
    );

    if (unsubscribe) unsubscribe();

    const unsub = onSnapshot(showRef, (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      setCounts(data.counts || {});
      setActivePoll(data.currentPoll || "p1");
      setCurrentPageState(data.currentPage || "userid");
    });

    setUnsubscribe(() => unsub);
  };

  // reset show
  const handleReset = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);

    await setDoc(
      showRef,
      {
        currentPoll: "p1",
        currentPage: "userid",
        audienceSize: parseInt(audienceSize, 10),
        counts: {},
        votedUsers: {},
        selectedSet: null,
        poll1Winner: null,
        poll2Winner: null,
        poll3Winner: null,
      },
      { merge: true }
    );

    const chatQuery = query(
      collection(db, "chat_message_collection"),
      where("showId", "==", currentShowId)
    );

    const snap = await getDocs(chatQuery);
    snap.forEach(async (d) => await deleteDoc(d.ref));

    alert("Reset Complete");
  };

  // page control
  const updatePage = async (page, poll = null) => {
    if (!currentShowId) return alert("Load Show first");

    const showRef = doc(db, COLLECTION_NAME, currentShowId);
    const data = { currentPage: page };

    if (poll) data.currentPoll = poll;

    await updateDoc(showRef, data);
  };

  // advance story
  const advanceStory = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, COLLECTION_NAME, currentShowId);
    const snap = await getDoc(showRef);
    const data = snap.data();

    const currentPoll = data.currentPoll;
    const pollCounts = data.counts?.[currentPoll] || {};
    const options = ["a", "b", "c", "d"];

    let max = -1;
    let winners = [];

    options.forEach((opt) => {
      const val = pollCounts[opt] || 0;
      if (val > max) {
        max = val;
        winners = [opt];
      } else if (val === max) {
        winners.push(opt);
      }
    });

    const winning =
      winners.length === 0
        ? options[Math.floor(Math.random() * options.length)]
        : winners[Math.floor(Math.random() * winners.length)];

    let nextPoll = "p2";
    if (currentPoll === "p1") nextPoll = "p2";
    else if (currentPoll === "p2") nextPoll = "p3";
    else if (currentPoll === "p3") nextPoll = "p4";

    await updateDoc(showRef, {
      currentPoll: nextPoll,
      [`counts.${nextPoll}`]: { a: 0, b: 0, c: 0, d: 0 },
      selectedSet: ITEM_TO_SET[winning],

      ...(currentPoll === "p1" && { poll1Winner: winning }),
      ...(currentPoll === "p2" && { poll2Winner: winning }),
      ...(currentPoll === "p3" && { poll3Winner: winning }),
    });
  };

  // projection mode
  useEffect(() => {
    if (projectionMode) {
      document.body.classList.add("projection-mode");
    } else {
      document.body.classList.remove("projection-mode");
    }
  }, [projectionMode]);

  // cleanup listener
  useEffect(() => {
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [unsubscribe]);

  return (
    <main className="app-shell">
      <div className="app-content">

        {projectionMode && (
          <button className="exit-btn" onClick={() => setProjectionMode(false)}>
            Exit Projection
          </button>
        )}

        <div id="adminControls">
          <div className="admin-topbar">

            <img src="/poll/assets/logo/logo.png" className="logo" />

            <div className="show-controls">
              <input
                type="number"
                placeholder="Audience Size"
                value={audienceSize}
                onChange={(e) => setAudienceSize(e.target.value)}
              />

              <input
                placeholder="Show ID"
                value={showId}
                onChange={(e) => setShowId(e.target.value)}
              />

              <button onClick={handleShow}>Load</button>
              <button onClick={handleReset}>Reset</button>
            </div>

            {/* NAV */}
            <div className="program-nav">
              <button onClick={() => updatePage("userid")}>User</button>
              <button onClick={() => updatePage("chat")}>Chat</button>
              <button onClick={() => updatePage("poll", "p1")}>Poll</button>

              
              <button onClick={() => updatePage("poll", "p2")}>P2</button>
              <button onClick={() => updatePage("poll", "p3")}>P3</button>
              <button onClick={() => updatePage("fringe")}>Fringe</button>

              <button onClick={advanceStory}>Next</button>
              <button onClick={() => setProjectionMode(true)}>Project</button>
            </div>

          </div>
        </div>

        {/* POLL */}
        <div id="main-container">
          {currentPageState === "poll" && (
            <div className="poll-container active">
              <h2>{activePoll.toUpperCase()}</h2>

              {["a", "b", "c", "d"].map((opt) => (
                <div className="option-row" key={opt}>
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(counts?.[activePoll]?.[opt] || 0) * 5}%`,
                    }}
                  />

                  <div className="option-content">
                    <img
                      src={`/poll/assets/P1/${opt.toUpperCase()}.png`}
                      className="item-img"
                    />

                    Option {opt.toUpperCase()}

                    <span className="vote-count">
                      {counts?.[activePoll]?.[opt] || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}