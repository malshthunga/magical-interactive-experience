"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, onSnapshot, setDoc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import "./userid.css";

export default function UserIdPage() {

  const router = useRouter();

  // 🔹 STATE (replaces ALL DOM queries)
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [defaultAvatar, setDefaultAvatar] = useState(null);
  const [username, setUsername] = useState("");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [isWaiting, setIsWaiting] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);

  const showId = typeof window !== "undefined" ? sessionStorage.getItem("showId") : null;

  // 🔥 FIRESTORE VALIDATION + REALTIME LISTENER
  useEffect(() => {
    if (!showId) {
      window.location.replace("https://www.creartdigitalmedia.com.au/fringe-2026");
      return;
    }

    const showRef = doc(db, "Mirror-XR-AF26-poll-magical-item", showId);

    const init = async () => {
      const snap = await getDoc(showRef);

      if (!snap.exists() || snap.data().active !== true) {
        sessionStorage.clear();
        window.location.replace("https://www.creartdigitalmedia.com.au/fringe-2026");
      }
    };

    init();

    const unsubscribe = onSnapshot(showRef, (docSnap) => {
      if (!docSnap.exists()) return;

      const data = docSnap.data();

      if (data.active === false) {
        sessionStorage.clear();
        window.location.replace("https://www.creartdigitalmedia.com.au/fringe-2026");
      }

      if (data.currentPage === "chat") {
        router.push("/chat"); // ⚠️ adjust if needed
      }
    });

    return () => unsubscribe();
  }, []);

  // 🎲 DEFAULT AVATAR
  useEffect(() => {
    const hasRealAvatar = sessionStorage.getItem("realAvatarSelected") === "true";

    if (!hasRealAvatar) {
      const defaults = [
        "/assets/default-avatars/Dewdrop.png",
        "/assets/default-avatars/Pebble.png",
        "/assets/default-avatars/Twinkle.png",
        "/assets/default-avatars/Whimsy.png"
      ];

      const random = defaults[Math.floor(Math.random() * defaults.length)];
      setDefaultAvatar(random);

      sessionStorage.setItem("avatar", random);
      sessionStorage.setItem("isDefaultAvatar", "true");
    }

    const savedUsername = sessionStorage.getItem("username");
    if (savedUsername) setUsername(savedUsername);

    const savedBg = sessionStorage.getItem("avatarBgColor");
    if (savedBg) setBgColor(savedBg);

  }, []);

  // 🎨 COLOR CHANGE
  useEffect(() => {
    sessionStorage.setItem("avatarBgColor", bgColor);
  }, [bgColor]);

  // 🔤 USERNAME GENERATION
  const adjectives = ["Bouncy","Zippy","Snappy","Wiggly","Sparkly"];
  const nouns = ["Orb","Boost","Zap","Token","Pad"];

  const generateUsername = () => {
    return (
      adjectives[Math.floor(Math.random() * adjectives.length)] +
      nouns[Math.floor(Math.random() * nouns.length)] +
      Math.floor(Math.random() * 10)
    );
  };

  // 🎯 AVATAR CLICK
  const handleAvatarClick = (id) => {
    const path = `/assets/${String(id).padStart(2, "0")}.png`;

    setSelectedAvatar(path);
    sessionStorage.setItem("selectedAvatar", path);
    sessionStorage.setItem("realAvatarSelected", "true");
    sessionStorage.setItem("avatar", path);
    sessionStorage.removeItem("isDefaultAvatar");

    // auto username once
    if (!username) {
      const name = generateUsername();
      setUsername(name);
      sessionStorage.setItem("username", name);
    }
  };

  // 🔘 BUTTON STATE
  useEffect(() => {
    const hasUsername = username.trim().length >= 2 && username.length <= 15;
    const hasAvatar =
      sessionStorage.getItem("realAvatarSelected") === "true" ||
      sessionStorage.getItem("isDefaultAvatar") === "true";

    setIsButtonDisabled(!(hasUsername && hasAvatar));
  }, [username, selectedAvatar]);

  // 🚀 SUBMIT
  const handleSubmit = async () => {
    const finalUsername = username.trim();
    const finalAvatar = sessionStorage.getItem("avatar");
    const finalBgColor = sessionStorage.getItem("avatarBgColor");

    const userId = sessionStorage.getItem("userId") || crypto.randomUUID();
    sessionStorage.setItem("userId", userId);

    setIsWaiting(true);

    await setDoc(
      doc(db, "Mirror-XR-AF26-poll-magical-item", showId, "users", userId),
      {
        username: finalUsername,
        avatar: finalAvatar,
        avatarBgColor: finalBgColor,
        timestamp: Date.now()
      }
    );
  };

  return (
    <main className="app-shell">

      {/* NAV */}
      <nav className="nav-header">
        <img src="/assets/logo/logo.png" className="logo" />
      </nav>

      <div className="app-content">
        <div className="profile-container">

          <h2>Choose Your Avatar</h2>

          {/* AVATAR GRID */}
          <div className="avatar-grid">
            {[...Array(20)].map((_, i) => {
              const id = i + 1;
              return (
                <button key={id} onClick={() => handleAvatarClick(id)}>
                  <img src={`/assets/${String(id).padStart(2, "0")}.png`} />
                </button>
              );
            })}
          </div>

          {/* COLOR */}
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
          />

          {/* PREVIEW */}
          <div style={{ background: bgColor }}>
            <img src={selectedAvatar || defaultAvatar} />
          </div>

          {/* USERNAME */}
          <input
            value={username}
            onChange={(e) => {
              const clean = e.target.value.replace(/[^a-zA-Z0-9]/g, "");
              setUsername(clean);
              sessionStorage.setItem("username", clean);
            }}
          />

          {/* BUTTON */}
          <button disabled={isButtonDisabled} onClick={handleSubmit}>
            Submit
          </button>

          {/* OVERLAY */}
          {isWaiting && (
            <div className="waiting-overlay">
              <h2>You're In!</h2>
              <p>Waiting for the game to begin…</p>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}