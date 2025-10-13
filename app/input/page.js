"use client";
import "./input.css";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { db } from "@/lib/firebaseClient";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { hasBadWords } from "@/lib/badWordFilter";

export default function InputPage() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("eventId") || "";
  const sectionId = searchParams.get("sectionId") || "";

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Firestore submission handler
  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");

    const newErrors = {};
    if (!title.trim() || !content.trim()) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }
    if (hasBadWords(title) || hasBadWords(content) || hasBadWords(name)) {
      setErrorMessage(
        "Your feedback contains inappropriate language. Please edit and try again."
      );
      return;
    }

    setLoading(true);
    try {
      console.log("Submitting feedback:", {
        title,
        content,
        name: name || "Anonymous",
        eventId,
        sectionId,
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
        title: title.trim(),
        content: content.trim(),
        name: name.trim() || "Anonymous",
        createdAt: serverTimestamp(),
        eventId,
        sectionId,
      });

      setSubmitted(true);
      setTitle("");
      setContent("");
      setName("");
      setTimeout(() => setSubmitted(false), 3000);
    } catch (err) {
      console.error("Error submitting feedback:", err);
      alert("Failed to submit feedback.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="input-background">
      <div className="input-form-container">
        <h1 className="input-title">Share Your Feedback</h1>

        <form className="input-form" onSubmit={handleSubmit}>
          <div>
            <input
              type="text"
              className="input-text"
              placeholder="Title (max 50 characters)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={50}
              required
            />
            <p className="char-count">{title.length}/50</p>
          </div>

          <textarea
            className="input-textarea"
            placeholder="Your feedback..."
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div>
            <input
              type="text"
              className="input-text"
              placeholder="Your name (optional, max 20 characters)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
            />
            <p className="char-count">{name.length}/20</p>
          </div>

          <button type="submit" className="input-submit" disabled={loading}>
            {loading ? "Submitting..." : "Send Feedback"}
          </button>

          {errorMessage && <p className="input-error">{errorMessage}</p>}

          {submitted && (
            <p className="submit-success">Feedback sent successfully!</p>
          )}
        </form>
      </div>
    </main>
  );
}
