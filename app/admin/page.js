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

  const COLLECTION_NAME = "shows";

  const [showId, setShowId] = useState("");
  const [audienceSize, setAudienceSize] = useState("");
  const [currentShowId, setCurrentShowId] = useState(null);

  const [counts, setCounts] = useState({});
  const [currentPoll, setCurrentPoll] = useState("p1");
  const [currentPage, setCurrentPage] = useState("userid");
  const [projection, setProjection] = useState(false);
  const [selectedSet, setSelectedSet] = useState(null);
  const [poll1Winner, setPoll1Winner] = useState(null);
  const [poll2Winner, setPoll2Winner] = useState(null);
  const [poll3Winner, setPoll3Winner] = useState(null);

  const ITEM_TO_SET = {
    A: "Tea",
    B: "Kintsugi",
    C: "Jar",
    D: "Pen"
  };

  // load show
  const loadShow = async () => {
    if (!showId || !audienceSize) {
      alert("Enter show ID + audience size");
      return;
    }


    const showRef = doc(db, "shows", showId);

    await setDoc(showRef, {
      currentPoll: "p1",
      audienceSize: parseInt(audienceSize), 
      counts: {
        p1: { a: 0, b: 0, c: 0, d: 0}
      }
    }, { merge: true });

    setCurrentShowId(showId);
  };

  // real time
  useEffect(() => {
    if (!currentShowId) return;

    const showRef = doc(db, "shows", currentShowId);

    const unsubscribe = onSnapshot(showRef, (snapshot) => {
      const data = snapshot.data();
      if (!data) return;

      setCounts(data.counts || {});
      setCurrentPoll(data.currentPoll);
      setCurrentPage(data.currentPage);

      setSelectedSet(data.selectedSet);
      setPoll1Winner(data.poll1Winner);
      setPoll2Winner(data.poll2Winner);
      setPoll3Winner(data.poll3Winner);
    });

    return () => unsubscribe();
  }, [currentShowId]);

  useEffect(() => {
    console.log("STATE DEBUG →");
    console.log("currentPoll:", currentPoll);
    console.log("selectedSet:", selectedSet);
    console.log("poll1Winner:", poll1Winner);
    console.log("poll2Winner:", poll2Winner);
    console.log("poll3Winner:", poll3Winner);
  }, [currentPoll, selectedSet, poll1Winner, poll2Winner, poll3Winner]);
  // reset
  const resetShow = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, "shows", currentShowId);

    await setDoc(showRef, {
      currentPoll: "p1",
      currentPage: "userid",
      counts: { p1: { a:0, b:0, c:0, d:0 }},
      votedUsers: {},
      selectedSet: null,
      poll1Winner: null,
      poll2Winner: null,
      poll3Winner: null
    }, { merge: true });

    alert("show reset");
  };
    //navigation
    const updatePage = async (page, poll = null) => {
      console.log("currentShowId:", currentShowId);
      if (!currentShowId) return;

      if (!currentShowId) {
        console.log("NO SHOW LOADED");
        return;
      }

      const showRef = doc(db, "shows", currentShowId);

      const updateData = { currentPage: page };
      if (poll) updateData.currentPoll = poll;
      console.log("UPDATING TO:", page);
      await updateDoc(showRef, updateData);
    };

    //advance story 
    const advanceStory = async () => {
    if (!currentShowId) return;

    const showRef = doc(db, "shows", currentShowId);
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

      const selectedSet = winningOption.toUpperCase();

      updateData = {
        currentPoll: nextPoll,
        selectedSet: winningOption.toUpperCase(),
        poll1Winner: winningOption
      };
    } else if (currentPoll === "p2") {
      nextPoll = "p3";

      const poll2Options = POLL_CONFIG.p2[data.selectedSet]?.options || [];
      const selectedOption = poll2Options.find(
        opt => opt.id.toLowerCase() === winningOption.toLowerCase()
      );
      const poll2Winner = selectedOption?.key;

      updateData = {
        currentPoll: nextPoll,
        poll2Winner: poll2Winner,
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

    if (currentPoll === "p1") {
      return POLL_CONFIG.p1.options;
    }

    if (currentPoll === "p2") {
      if (!selectedSet) return [];
      return POLL_CONFIG.p2[selectedSet]?.options || [];
    }

    if (currentPoll === "p3") {
      if (!poll2Winner) return [];
      return POLL_CONFIG.p3[poll2Winner] || [];
    }
    if (currentPoll === "p4") {
      if (!selectedSet) return [];

      return POLL_CONFIG.p4[selectedSet]?.options || [];
    }

    return [];
  };

  const options = getPollOptions() || [];

//UI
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
            <button onClick={() => updatePage("poll", "p1")}>Start Poll</button>
            <button onClick={advanceStory}>Next Question</button>
            <button onClick={() => setProjection(true)}>Projection Mode</button>
          </div>
        </div>
          <nav className="program-nav">
            <ul className="program-menu">

              <li className="dropdown">
                <a href="#">Mirror XR Seed</a>
                <ul className="dropdown-content">
                  <li><button>Button1</button></li>
                  <li><button>Button2</button></li>
                  <li><button>Button3</button></li>
                </ul>
              </li>

              <li className="dropdown">
                <a href="#">Mirror XR Quest</a>
                <ul className="dropdown-content">
                  <li><button>Button4</button></li>
                  <li><button>Button5</button></li>
                  <li><button>Button6</button></li>
                </ul>
              </li>

              <li className="dropdown">
                <a href="#">Mirror XR Horizons</a>
                <ul className="dropdown-content">
                  <li><button>Button7</button></li>
                  <li><button>Button8</button></li>
                  <li><button>Button9</button></li>
                </ul>
              </li>

              <li className="dropdown">
                <a href="#">Fringe</a>
                <ul className="dropdown-content">

                  <li><button onClick={() => updatePage("userid")}>User Setup</button></li>
                  <li><button onClick={() => updatePage("chat")}>Start Chat</button></li>
                  <li><button onClick={() => updatePage("poll","p1")}>Go To Poll</button></li>
                  <li><button onClick={() => updatePage("chat")}>Go To Chat</button></li>
                  <li><button onClick={() => setProjection(true)}>Projector</button></li>

                  <li><hr /></li>

                  <li><button onClick={() => updatePage("poll","p1")}>Back To P1</button></li>
                  <li><button onClick={() => updatePage("poll","p2")}>Back To P2</button></li>
                  <li><button onClick={() => updatePage("poll","p3")}>Back To P3</button></li>
                  <li><button onClick={() => updatePage("chat")}>Back To Chat</button></li>
                  <li><button onClick={() => updatePage("userid")}>Back To User</button></li>

                  <li><hr /></li>

                  <li><button onClick={advanceStory}>Advance Story</button></li>

                </ul>
              </li>

            </ul>
          </nav>
                </div>

      {/* POLL UI */}
      <div id="main-container">

        {(currentPage === "poll" || currentPoll === "p1") && (
          <div className="poll-container active">

            <h2>Poll {currentPoll}</h2>

              {/* ---------- POLL 1 ---------- */}
              {currentPoll === "p1" ? (

                <div className="poll-bars">
                  {options.map((opt) => {
                    const value = counts?.[currentPoll]?.[opt.id] || 0;

                    return (
                      <div key={opt.id} className="poll-option-row admin-p1">
                        <img src={opt.img} className="p1-image" />
                        <div className="vote-count">{value}</div>
                        <div className="option-text">{opt.label}</div>
                      </div>
                    );
                  })}
                </div>

              ) : (
                <div className="options-container">
                  {options.map((opt) => {
                    const value = counts?.[currentPoll]?.[opt.id] || 0;
                    const name = opt.label || opt.text?.split(":")[0];
                    return (
                      <div key={opt.id} className="poll-option-row admin-row">


                      <img
                        src={`/assets/avatars/iPad-IU-${name}.png`}
                        className="poll-avatar"
                      />

                        <div className="option-text">
                          {opt.text || opt.label}
                        </div>

                        <div className="vote-count">
                          {value}
                        </div>
                      </div>
                    );
                  })}
                </div>

              )}

          </div>
        )}
      </div>
    </div>
  );
}