"use client";
import { useEffect, useRef } from "react";
import "./cameraBackground.css";

export default function CameraBackground({
  facingMode = "environment", // "user" (front) or "environment" (rear)
  mirror = true,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    async function start() {
      try {
        // iOS/Safari needs playsInline + muted + autoplay true on the element.
        const constraints = {
          audio: false,
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        console.error("Camera error:", err);
        alert(
          "Couldn't access the camera. Check site permissions, use HTTPS, and try again."
        );
      }
    }
    start();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode]);

  return (
    <div className="camera-wrap">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          transform:
            mirror && facingMode === "user"
              ? "translate(-50%, -50%) scaleX(-1)"
              : "translate(-50%, -50%)",
        }}
      />
    </div>
  );
}
