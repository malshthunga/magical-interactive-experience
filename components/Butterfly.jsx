"use client";
import "./Butterfly.css";
import { useEffect, useRef, useState } from "react";

function randomWaypoint() {
  const pad = 20;
  const vw = Math.max(
    document.documentElement.clientWidth,
    window.innerWidth || 0
  );
  const vh = Math.max(
    document.documentElement.clientHeight,
    window.innerHeight || 0
  );
  return {
    x: pad + Math.random() * (vw - pad * 2),
    y: pad + Math.random() * (vh - pad * 2),
  };
}

export default function Butterfly({ title, onClick, seed }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(() => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 1;
    const vh = typeof window !== "undefined" ? window.innerHeight : 1;
    return {
      x: (seed?.x ?? Math.random()) * vw,
      y: (seed?.y ?? Math.random()) * vh,
    };
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const duration = Math.max(4000, seed?.speed ?? 7000);
    el.style.setProperty("--drift", `${duration}ms`);

    let timer,
      running = true;
    const drift = () => {
      if (!running) return;
      setPos(randomWaypoint());
      timer = window.setTimeout(drift, duration);
    };

    timer = window.setTimeout(drift, 0);
    return () => {
      running = false;
      window.clearTimeout(timer);
    };
  }, [seed]);

  const style = {
    left: `${pos.x}px`,
    top: `${pos.y}px`,
    transform: `translate(-50%, -50%) rotate(${seed?.rot ?? 0}deg)`,
  };

  return (
    <div
      className="butterfly-outer"
      ref={ref}
      style={style}
      onClick={onClick}
      title={title}
      aria-label={title}
    >
      <div className="butterfly-inner">
        <div className="butterfly-title">{title}</div>
      </div>
    </div>
  );
}
