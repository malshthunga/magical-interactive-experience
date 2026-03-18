"use client";

import Image from "next/image";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import { validateShowId } from "@/lib/validateShowId";
import "./indexpage.css"; // your CSS

export default function HomePage() {
  const router = useRouter();

  const [pin, setPin] = useState(["", "", "", ""]);
  const inputRefs = useRef([]);
  const [isValidating, setIsValidating] = useState(false);

  function handleChange(value, index) {
    if (!/^[0-9]?$/.test(value)) return;

    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);

    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newPin.every((d) => d !== "")) {
      validatePin(newPin.join(""));
    }
  }

  async function validatePin(enteredPin) {
    if (isValidating) return;
    setIsValidating(true);

    try {
      const showRef = doc(db, "shows", enteredPin);
      const snap = await getDoc(showRef);

      //INVALID PIN
      if (!snap.exists()) {
        alert("Invalid PIN. Please enter a valid show ID.");
        setPin(["", "", "", ""]);
        inputRefs.current[0]?.focus();
        return;
      }

      const data = snap.data();

      // SHOW INACTIVE
      if (data.active !== true) {
        window.location.href =
          "https://www.creartdigitalmedia.com.au/fringe-2026";
        return;
      }

      //VALID PIN
      sessionStorage.setItem("showId", enteredPin);
      router.push("/user-id");

    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setIsValidating(false);
    }
  }

  return (
    <main className="app-shell">
      {/* NAV */}
      <div className="app-content">

      <nav className="nav-header">
        <div className="nav-logo">
          <Image
            src="/assets/logo.png"
            alt="Mirror XR Logo"
            width={120}
            height={40}
          />
        </div>
      </nav>

      <section className="hero">
        {/* MIRA */}
        <div className="mira-wrapper">
          <Image
            src="/assets/Mirror-X-OBS-Mira.png"
            alt="Mira"
            width={350}
            height={350}
            className="mira"
          />
          <Image
            src="/assets/Mirror-XR-OBS-Chat.png"
            alt="Chat"
            width={120}
            height={120}
            className="chat-bubble"
          />
        </div>

        {/* PIN BOX */}
        <div className="pin-section">
          <Image
            src="/assets/Mirror-XR-Show-Page-Box.png"
            alt="Pin Box"
            width={500}
            height={200}
            className="pin-box-bg"
          />

          <div className="show-id-wrapper">
            <div className="show-id">
              {pin.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  value={digit}
                  maxLength={1}
                  onChange={(e) =>
                    handleChange(e.target.value, index)
                  }
                />
              ))}
            </div>
          </div>
        </div>

        {/* TEXT */}
        <Image
          src="/assets/Mirror-XR-Show-Page-Text.png"
          alt="Page Text"
          width={450}
          height={150}
          className="page-text"
        />
      </section>
    </div>
    </main>
  );
}