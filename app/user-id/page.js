"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, doc, onSnapshot, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import "./userid.css";


export default function UserIdPage() {

  const router = useRouter();

  //State
  const [selectedAvatar, setSelectedAvatar] = useState(null);
  const [defaultAvatar, setDefaultAvatar] = useState(null);
  const [username, setUsername] = useState("");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [isWaiting, setIsWaiting] = useState(false);
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [showId, setShowId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  //USERNAME GENERATION
  const adjectives = ["Bouncy","Zippy","Snappy","Wiggly","Sparkly"];
  const nouns = ["Orb","Boost","Zap","Token","Pad"];

  const generateUsername = () => {
    return (
      adjectives[Math.floor(Math.random() * adjectives.length)] +
      nouns[Math.floor(Math.random() * nouns.length)] +
      Math.floor(Math.random() * 10)
    );
  };
  //LOAD SHOWID

  useEffect(() => { 
    const id = sessionStorage.getItem("showId");
    
    if(!id) {router.push("/"); 
    } else {
        setShowId(id)
      }

      setLoading(false);
    }, []);

  //FIRESTORE LISTENER
  useEffect(() => {
      if(!showId) return; 

      const showRef = doc(db, "shows", showId);

      const unsubscribe = onSnapshot(showRef, (docSnap) => {
          if(!docSnap.exists()) return;

          const data = docSnap.data();

          if(data.active === false) {
              sessionStorage.clear();
              window.location.href="https://www.creartdigitalmedia.com.au/fringe-2026";
              return;
          }

          const targetPage = data.currentPage;
          const currentPath = window.location.pathname;

          if(targetPage === "chat" && currentPath !== "/chat") {
              router.push("/chat");
          }

          if(targetPage === "poll" && currentPath !== "/poll") {
            router.push("/poll");
          }

          if(targetPage === "userid" && currentPath !== "/user-id"){
            router.push("/user-id");
          }
        }); 

        return () => unsubscribe();
    }, [showId]);

  //RESTORE SESSION DATA
  useEffect(() => {
    const hasRealAvatar =
      sessionStorage.getItem("realAvatarSelected") === "true";

    const savedAvatar = sessionStorage.getItem("avatar");
    const savedUsername = sessionStorage.getItem("username");
    const savedBg = sessionStorage.getItem("avatarBgColor");

    // restore avatar
    if (savedAvatar) {
      setSelectedAvatar(savedAvatar);
    }

    // restore username
    if (savedUsername) {
      setUsername(savedUsername);
    } else{
      const name = generateUsername();
      setUsername(name);
      sessionStorage.setItem("username", name);
    }
    // restore color
    if (savedBg) setBgColor(savedBg);

    // assign default avatar if none
    if (!hasRealAvatar && !savedAvatar) {
      const defaults = [
        "/assets/avatars/iPad-IU-Dewdrop.png",
        "/assets/avatars/iPad-IU-Pebble.png",
        "/assets/avatars/iPad-IU-Twinkle.png",
        "/assets/avatars/iPad-IU-Whimsy.png"
      ];

      const random =
        defaults[Math.floor(Math.random() * defaults.length)];

      setDefaultAvatar(random);
      setSelectedAvatar(random);

      sessionStorage.setItem("avatar", random);
      sessionStorage.setItem("isDefaultAvatar", "true");
    }

    //MARK READY 
    setIsReady(true);
  }, []);

  //COLOR CHANGE
  useEffect(() => {
    sessionStorage.setItem("avatarBgColor", bgColor);
  }, [bgColor]);

  //AVATAR CLICK
  const handleAvatarClick = (id) => {
    const path = `/assets/avatars/${String(id).padStart(2, "0")}.png`;

    setSelectedAvatar(path);
    sessionStorage.setItem("avatar",path);
    sessionStorage.setItem("selectedAvatar", path);
    sessionStorage.setItem("realAvatarSelected", "true");
    sessionStorage.removeItem("isDefaultAvatar");

    // auto username once
    if (!username) {
      const name = generateUsername();
      setUsername(name);
      sessionStorage.setItem("username", name);
    }
  };

  //BUTTON STATE
  useEffect(() => {
    const hasUsername = username.trim().length >= 2 && username.length <= 15;

    const hasAvatar = sessionStorage.getItem("realAvatarSelected") === "true" || sessionStorage.getItem("isDefaultAvatar") === "true";

    setIsButtonDisabled(!(hasUsername && hasAvatar));
  }, [username, selectedAvatar]);

  //SUBMIT
  const handleSubmit = async () => {
    const finalUsername = username.trim();
    const finalAvatar = sessionStorage.getItem("avatar");
    const finalBgColor = sessionStorage.getItem("avatarBgColor");

    const userId = sessionStorage.getItem("userId") || crypto.randomUUID();
    sessionStorage.setItem("userId", userId);

    setIsWaiting(true);

    await setDoc(
      doc(db, "shows", showId, "users", userId),
      {
        username: finalUsername,
        avatar: finalAvatar,
        avatarBgColor: finalBgColor,
        timestamp: Date.now()
      });
  };

  if (loading || !isReady ) return null;

  return (
    <main className="app-shell">      
      <nav className="nav-header">
        <img src="/assets/logo.png" className="logo" />
      </nav>

      <div className="app-content">
        <div className="profile-container">
          <h2 className="choose-title">Choose Your Avatar</h2>
          <div className="avatar-grid">
            {[...Array(20)].map((_, i) => {
              const id = i + 1;
              const path = `/assets/avatars/${String(id).padStart(2, "0")}.png`;

              return (
                <div
                  key={id}
                  className={`avatar ${selectedAvatar === path ? "selected" : ""}`}
                  onClick={() => handleAvatarClick(id)}
                >
                  <img src={path} />
                </div>
              );
            })}
          </div>

          {/* COLOR PICKER */}
          <div className="avatar-background">
            <div className="color-swatch">
                <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                />
            </div>
          </div>

          {/* BOTTOM BAR */}
          <div className="bottom-bar">

            {/* AVATAR PREVIEW */}
            <div
                className="selected-avatar"
                style={{ backgroundColor: bgColor }}
            >
                <img src={selectedAvatar || defaultAvatar} />
            </div>

            {/* USERNAME */}
            <input
                id="usernameInput"
                value={username}
                placeholder="Choose a Username"
                onChange={(e) => {
                const clean = e.target.value.replace(/[^a-zA-Z0-9]/g, "");
                setUsername(clean);
                sessionStorage.setItem("username", clean);
                }}
            />

            {/* BUTTON */}
            <button
              className="next-button"
              disabled={isButtonDisabled}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>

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