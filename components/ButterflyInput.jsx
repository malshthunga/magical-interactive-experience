"use client";
import { useState } from "react";
import { db } from "@/lib/firebaseClient";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { hasBadWords } from "@/lib/badWordFilter";
import "./ButterflyInput.css";

export default function ButterflyInput({ content }) {
  const [inputValue, setInputValue] = useState(content || "");
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [vanish, setVanish] = useState(false);
  const eventId = "sxsw-sydney-2025";
  const sectionId = "discovery";

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");

    if (!inputValue.trim()) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }
    if (hasBadWords(inputValue)) {
      setErrorMessage(
        "Your answer contains inappropriate language. Please edit and try again."
      );
      return;
    }

    try {
      console.log("Submitting feedback:", {
        content: inputValue.trim(),
        eventId: eventId,
        sectionId: sectionId,
      });
      const ref = collection(
        db,
        "events",
        eventId,
        "sections",
        sectionId,
        "feedbacks"
      );
      await addDoc(ref, {
        content: inputValue.trim(),
        createdAt: serverTimestamp(),
        eventId,
        sectionId,
      });

      setSubmitted(true);
      setErrorMessage("");
      setInputValue("");
      setTimeout(() => setSubmitted(false), 6000);
      setTimeout(() => setVanish(true), 1000);
      setTimeout(() => setVanish(false), 5000);
    } catch (err) {
      console.error("Error submitting:", err);
      alert("Failed to submit.");
    }
  }

  return (
    <div className="butterfly-input-outer">
      <div className={`butterfly-input-inner ${vanish ? "vanish" : ""}`}>
        <form className="" onSubmit={handleSubmit}>
          <input
            type="text"
            className="butterfly-input"
            placeholder="Type one word only"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSubmit(e);
              }
            }}
            maxLength={10}
            required
          />
        </form>
      </div>

      {errorMessage && <p className="input-error">{errorMessage}</p>}

      {submitted && (
        <p className="submit-success">Feedback sent successfully!</p>
      )}
    </div>
  );
}
