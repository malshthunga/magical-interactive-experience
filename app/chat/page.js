"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebaseClient";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  Timestamp
} from "firebase/firestore";

import "./chat.css"; 

export default function ChatPage() {

  const router = useRouter();

  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [avatarBgColor, setAvatarBgColor] = useState("");
  const [message, setMessage] = useState("");
  const [bannedWords, setBannedWords] = useState([]);

  const showId = typeof window !== "undefined"
    ? sessionStorage.getItem("showId")
    : null;

//Load session data 
  useEffect(() => {
    if (!showId) return;

    setUsername(sessionStorage.getItem("username") || "");
    setAvatar(sessionStorage.getItem("avatar") || "");
    setAvatarBgColor(sessionStorage.getItem("avatarBgColor") || "");

  }, []);

//Load Bad Words 
  useEffect(() => {
    const loadBadWords = async () => {
      const snapshot = await getDocs(collection(db, "bad_words"));

      let words = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        if (data.word) {
          words.push(...data.word.toLowerCase().split(/\s+/));
        }
      });

      setBannedWords(words);
    };

    loadBadWords();
  }, []);
//Page direction 
  useEffect(() => {
    if (!showId) return;

    const showRef = doc(db, "shows", showId);

    const unsubscribe = onSnapshot(showRef, (snap) => {
      const data = snap.data();
      if (!data) return;

      if (data.currentPage === "poll") {
        router.push("/poll");
      }

      if (data.currentPage === "userid") {
        router.push("/user-id");
      }
    });

    return () => unsubscribe();
  }, [showId]);
//Validation
  const validateMessage = (text) => {
    if (text.length < 2) return false;
    if (text.length > 120) return false;

    if (/http|www/.test(text)) return false;

    return true;
  };
// Send Message
  const sendMessage = async () => {
    if (!message.trim()) return;
    if (!validateMessage(message)) return;

    await addDoc(collection(db, "chat_message_collection"), {
      showId,
      username,
      avatar,
      avatarBgColor,
      chat: message,
      createdAt: Timestamp.now()
    });

    setMessage("");
  };

//EMOJI SEND
  const sendEmoji = async (emoji) => {
    await addDoc(collection(db, "shows", showId, "emojis"), {
      emoji,
      showId,
      timestamp: Timestamp.now()
    });
  };

//  UI
  return (
    <>
      {/* NAV */}
      <nav className="nav-header">
        <div className="nav-logo">
          <img src="/assets/logo.png" className="logo" />
        </div>
      </nav>

      <main className="app-shell">
        <div className="app-content">

          {/* CHAT BOX */}
          <div className="chat-wrapper">
            <div className="message-box">
              <textarea
                maxLength={100}
                placeholder="Type message here"
                className="msg-text-box"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>

          {/* SEND */}
          <button className="send-button" onClick={sendMessage}>
            Send
          </button>

          {/* PROFILE */}
          <div className="user-profile-display">
            <div
              className="avatar-wrapper"
              style={{ backgroundColor: avatarBgColor }}
            >
              {avatar && <img src={avatar} />}
            </div>
            <span>{username}</span>
          </div>

          {/* EMOJIS */}
          <div className="emoji-container">
            {["😄","😭","☺️","😕","🥰"].map((emoji) => (
              <button
                key={emoji}
                className="emoji-button"
                onClick={() => sendEmoji(emoji)}
              >
                {emoji}
              </button>
            ))}
          </div>

        </div>
      </main>
    </>
  );
}