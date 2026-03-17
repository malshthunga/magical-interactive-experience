"use client";

import Image from "next/image";
import "./indexpage.css";
import { Instagram } from "lucide-react";
import { useRef, useState } from "react";//to store the pin 
 import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";



export default function Page() {
  //navgiation between pages 
  const router = useRouter();

  //store the 4 digit PIN
  const [pin, setPin] = useState(["", "", "", ""]);

  //store references to input boxes
  const inputRefs = useRef([]);


  //handle typing in each box
  function handleChange(value, index) {
  if (!/^[0-9]?$/.test(value)) return; // read user input 

  //update pin array
  const newPin = [...pin];
  newPin[index] = value;
  setPin(newPin);

    //move to next box
  if (value && index < 3){
    inputRefs.current[index + 1]?.focus();
  }

    // if last digits entered then validate
  if (newPin.every((digit) => digit !== "")) {
    validatePin(newPin.join(""));
  }
} 
async function validatePin(enteredPin) {
  try {

    const showRef = doc(
      db,
      "Mirror-XR-AF26-poll-magical-item",
      enteredPin
    );

    const snap = await getDoc(showRef);
    //if show invalid or inactive
    if (!snap.exists() || snap.data().active !== true) {
      sessionStorage.clear();
      //redirect outside app
      window.location.href = 
        "https://www.creartdigitalmedia.com.au/fringe-2026"
      ;

      return;
    }

    // save show ID
    sessionStorage.setItem("eventId", enteredPin);

    // go to avatar page
    router.push("/user-id");

  } catch (error) {
    console.error("Error validating show:", error);
    alert("Something went wrong. Please try again.");
  }
}
  return (
    <main className="app-shell">

      {/* NAVBAR */}
      <nav className="nav-header"> 
        <div className="nav-logo">
          <Image src="/assets/logo.png" alt="Mirror XR Logo" width={120} height={40}/>

        </div>
        <ul className="nav-links">
          <li>
            <a href="https://www.instagram.com/mirror.xr/" target="_blank" rel="noopener noreferrer">
              <Instagram size={26} color="white"/>
            </a>
          </li>
        </ul>
      </nav>
      <section className="hero">
        {/*MIRA + CHAT */}
        <div className="mira-wrapper">
          <Image src="/assets/Mirror-X-OBS-Mira.png" alt="Mira" width={350} height={350} className="mira" />
          <Image src="/assets/Mirror-XR-OBS-Chat.png" alt="Chat Bubble" width={120} height={120} className="chat-bubble"/>
        </div>
        {/*SHOW PIN BOX*/}
        <div className="pin-section">
          <Image src="/assets/Mirror-XR-Show-Page-Box.png" alt="Pin Box" width={500} height={200} className="pin-box-bg"/>
      
        
          <div className="show-id-wrapper">
            <div className="show-id">
              {/* 4 pin boxes */}
              {pin.map((digit, index) => (
                <input key={index} 
                ref={(el) => (inputRefs.current[index] = el)} 
                value={digit} 
                maxLength={1} 
                onChange = {(e) => handleChange(e.target.value, index)} />
              ))}
            </div>
          </div>
        </div>
        {/*TEXT IMAGE*/}
        <Image src="/assets/Mirror-XR-Show-Page-Text.png" alt="Page Text" width={450} height={150} className="page-text"/>
      </section>
    </main>
  );
}