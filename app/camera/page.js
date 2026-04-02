// opens camera, shows background and mirrors effect 
"use client";
import Image from "next/image";
import { useState } from "react";
import CameraBackground from "@/components/cameraBackground";
import ButterflyInput from "@/components/ButterflyInput";
import "./camera.css";

export default function Camera() {
  const [facingMode, setFacingMode] = useState("environment");

  return (
    <main>
      <CameraBackground facingMode={facingMode} mirror />
      <div className="overlay">
        <div className="c-logo-container">
          <Image
            className="c-logo"
            src={"/Mirror XR Logo White.png"}
            alt="Butterfly Wall"
            width={120}
            height={120}
          />
          <div className="text-white">Type one word only and press Enter</div>
        </div>
        {/* <h1 className="c-title">How are you doing today?</h1> */}
        <ButterflyInput />
      </div>
    </main>
  );
}
