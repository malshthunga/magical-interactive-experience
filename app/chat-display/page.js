"use client";

import { useEffect } from "react";
import "./chat-display.css";
import "./webapp.css";

import { db } from "@/lib/firebaseClient";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc
} from "firebase/firestore";

export default function ChatDisplayPage() {

  useEffect(() => {

    const params = new URLSearchParams(window.location.search);
    const showId = params.get("showId");

    if (!showId) {
      console.error("No showId provided");
      return;
    }

    const DISPLAY_DURATION = 20000;

    const TOTAL_COLUMNS = 6;
    const TOTAL_ROWS = 6;

    const ALLOWED_COLUMNS = [1, 2, 5, 6];
    const ALLOWED_ROWS = [2, 3, 4, 5, 6];

    const SLOT_POSITIONS = [];
    let activeMessages = [];
    let currentSlotIndex = 0;

    for (let row of ALLOWED_ROWS) {
      for (let col of ALLOWED_COLUMNS) {
        SLOT_POSITIONS.push({ row, col });
      }
    }

    const chatQuery = query(
      collection(db, "chat_message_collection"),
      where("showId", "==", showId)
    );

    const unsubscribe = onSnapshot(chatQuery, (snapshot) => {

      snapshot.docChanges().forEach((change) => {

        if (change.type === "added") {
          const data = change.doc.data();

          if (!data.chat?.trim()) return;

          if (activeMessages.some(m => m.dataset.id === change.doc.id)) return;

          showMessage(data, change.doc.id);
        }
      });
    });

    function showMessage(data, messageId) {
      const container = document.querySelector(".chat-container");
      if (!container) return;

      const slot = SLOT_POSITIONS[currentSlotIndex % SLOT_POSITIONS.length];
      currentSlotIndex++;

      const columnWidth = 100 / TOTAL_COLUMNS;
      const rowWidth = 100 / TOTAL_ROWS;

      const div = document.createElement("div");
      div.className = "floating-message";
      div.dataset.id = messageId;

      div.innerHTML = `
        <div class="bubble-content">
          <div class="chat-text">${data.chat}</div>
          <div class="username">${data.username}</div>
          <div class="avatar-wrapper" style="background:${data.avatarBgColor}">
            <img src="${data.avatar}" />
          </div>
        </div>
      `;

      div.style.left =
        (slot.col - 1) * columnWidth + columnWidth * 0.15 + "%";
      div.style.top =
        (slot.row - 1) * rowWidth + rowWidth * 0.3 + "%";

      container.appendChild(div);

      setTimeout(async () => {
        div.remove();
        activeMessages = activeMessages.filter(el => el !== div);

        try {
          await deleteDoc(doc(db, "chat_message_collection", messageId));
        } catch (err) {
          console.error(err);
        }
      }, DISPLAY_DURATION);

      requestAnimationFrame(() => {
        div.classList.add("visible");
      });

      activeMessages.push(div);
    }

    return () => unsubscribe();

  }, []);

    return (
    <>
        <div className="overlay-wrapper">
        <div className="chat-container"></div>
        </div>

        <button className="clear-btn">
        Clear Messages
        </button>
    </>
    );
}