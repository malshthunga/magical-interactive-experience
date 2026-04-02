"use client";

import { useEffect, useState, useRef } from "react";
import { db } from "@/lib/firebaseClient";
import {
  collection,
  query,
  where,
  onSnapshot,
  deleteDoc,
  doc
} from "firebase/firestore";
import "./chat-display.css";

const DISPLAY_DURATION = 20000;

const TOTAL_COLUMNS = 6;
const TOTAL_ROWS = 6;

const ALLOWED_COLUMNS = [1, 2, 5, 6];
const ALLOWED_ROWS = [2, 3, 4, 5, 6];

const SLOT_POSITIONS = [];
for (let row of ALLOWED_ROWS) {
  for (let col of ALLOWED_COLUMNS) {
    SLOT_POSITIONS.push({ row, col });
  }
}

export default function ChatDisplay() {
  const containerRef = useRef(null);
  const activeMessages = useRef([]);
  const currentSlotIndex = useRef(0);

  useEffect(() => {
    const showId = sessionStorage.getItem("showId");
    if (!showId) return;

    const chatQuery = collection(db, "chat_message_collection");

    const unsub = onSnapshot(chatQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const data = change.doc.data();

          if (!data.chat?.trim()) return;

          // prevent duplicates
          if (
            activeMessages.current.some(
              (m) => m.dataset.id === change.doc.id
            )
          ) return;

          showMessage(data, change.doc.id);
        }
      });
    });

    return () => unsub();
  }, []);

  function showMessage(data, messageId) {
    const container = containerRef.current;
    if (!container) return;

    const slot =
      SLOT_POSITIONS[
        currentSlotIndex.current % SLOT_POSITIONS.length
      ];
    currentSlotIndex.current++;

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

    requestAnimationFrame(() => {
      div.classList.add("visible");
    });

    activeMessages.current.push(div);

    // auto remove
    setTimeout(async () => {
      if (!div.isConnected) return;

      div.classList.remove("visible");

      setTimeout(() => {
        div.remove();
        activeMessages.current = activeMessages.current.filter(
          (el) => el !== div
        );
      }, 300);

      try {
        await deleteDoc(doc(db, "chat_message_collection", messageId));
      } catch (e) {
        console.error("delete error", e);
      }
    }, DISPLAY_DURATION);
  }

  return (
    <main className="chat-display">
      <div ref={containerRef} className="chat-container" />
    </main>
  );
}