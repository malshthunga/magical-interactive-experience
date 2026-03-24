"use client";
import "./chat.css";
import "./webapp.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { db } from "@/lib/firebaseClient"; 
import { validateShowId } from "@/lib/validateShowId";
import { collection,addDoc,getDocs,doc,Timestamp,onSnapshot } from "firebase/firestore";

export default function ChatPage() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState("");
  const [avatarBgColor, setAvatarBgColor] = useState("");
  const [showId, setShowId] = useState("");
  const [bannedWords, setBannedWords] = useState([]);
  const [lastMessageTime, setLastMessageTime] = useState(0);

  // initial load
  useEffect(() => {
    let unsubscribe;

    const init = async () => {
      const storedShowId = sessionStorage.getItem("showId");
      const storedUsername = sessionStorage.getItem("username");
      const storedAvatar = sessionStorage.getItem("avatar");
      const storedColor = sessionStorage.getItem("avatarBgColor");

      if (!storedShowId || !storedUsername) {
        router.push("/");
        return;
      }

      const valid = await validateShowId(storedShowId);
      if (!valid) {
        sessionStorage.clear();
        router.push("/");
        return;
      }

      setShowId(storedShowId);
      setUsername(storedUsername);
      setAvatar(storedAvatar);
      setAvatarBgColor(storedColor);

      await loadBadWords();
      unsubscribe = listenToShowChanges(storedShowId);
    };

    init();

    return () => {
      if(unsubscribe) unsubscribe();
    };
  },[]);

  async function loadBadWords() {
    try{
      const snapshot = await getDocs(collection(db, "bad_words"));
      const words=[];

      snapshot.forEach((doc)=> {
        const data = doc.data();
        if(data.word) {
          const split = data.word.toLowerCase().split(/\s+/).filter(Boolean);words.push(...split);        }
      });

      setBannedWords(words);
    } catch (err) {
      console.error("Failed to load bad words", err);
    }
  }
  function listenToShowChanges(showId) {
    const ref = doc(db, "shows", showId);

    const unsubscribe = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;

      const data = snap.data();

      if (!data.active) {
        sessionStorage.clear();
        router.push("/");
        return;
      }

      const currentPath = window.location.pathname; 

      if(data.currentPage === "poll" && currentPath !== "/poll"){
        router.push("/poll");
      }

      if (data.currentPage === "userid" && currentPath !== "/user-id"){
        router.push("/user-id");
      }

      if (data.currentPage ==="chat" && currentPath !== "/chat" ){
        router.push("/chat");
      }
    });
    return unsubscribe;
  }
  function normalizeText(text) {
    return text
      .toLowerCase()
      .replace(/[@4]/g, "a")
      .replace(/[!1]/g, "i")
      .replace(/3/g, "e")
      .replace(/0/g, "o")
      .replace(/5/g, "s")
      .replace(/7/g, "t")
      .replace(/\$/g, "s")
      .replace(/[^a-z]/g, "")
      .replace(/(.)\1+/g, "$1");
  }

  function containsHarmfulContent(text) {
    if (!text) return false;
    
    const normalized = normalizeText(text);

    for (let word of bannedWords) {
      if (normalized.includes(word)) return true;
    }

    return false;
  }

  function validateMessage(text) {
    const trimmed = text.trim();

    const now = Date.now();
    if (now - lastMessageTime < 3000) {
      alert("Wait before sending another message");
      return false;
    }

    if (trimmed.length < 2 || trimmed.length > 120) return false;

    if (containsHarmfulContent(trimmed)) {
      alert("Inappropriate content");
      return false;
    }

    setLastMessageTime(now);
    return true;
  }

  //send message
  async function handleSend() {
    if (!message.trim()) return;
    if (!validateMessage(message)) return;

    await addDoc(collection(db, "chat_message_collection"), {
      showId,
      username,
      avatar,
      avatarBgColor,
      chat: message,
      timestamp: Timestamp.now(),
    });

    setMessage("");
  }

  //send emoji
  async function sendEmoji(emoji) {
    await addDoc(collection(db, "emoji"), {
      emoji,
      showId,
      timestamp: Timestamp.now(),
    });
  }

  return (
    <main className="app-shell">
      <div className="app-content">

        {/* NAV */}
        <nav className="nav-header">
          <Image src="/assets/logo.png" width={120} height={40} alt="logo" />
        </nav>

        {/* CHAT BOX */}
        <div className="chat-wrapper">
          <div className="message-box">
            <textarea
              className="msg-text-box"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type message here"
              maxLength={100}
            />
          </div>
        </div>

        <button className="send-button" onClick={handleSend}>
          Send
        </button>

        {/* USER DISPLAY */}
        <div className="user-profile-display">
          <div
            className="avatar-wrapper"
            style={{ backgroundColor: avatarBgColor }}
          >
            <img src={avatar || "/assets/avatar/default.png"} alt="avatar" />
          </div>
          <span>{username}</span>
        </div>

        {/* EMOJIS */}
        <div className="emoji-container">
          {["😄", "😭", "☺️", "😕", "🥰"].map((e) => (
            <button
              key={e}
              className="emoji-button"
              onClick={() => sendEmoji(e)}
            >
              {e}
            </button>
          ))}
        </div>

      </div>
    </main>
  );
}