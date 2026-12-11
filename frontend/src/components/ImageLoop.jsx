import { useState, useEffect } from "react";
import { SPRITE, SCENES } from "./dashScenes";

const INTERVAL_MS = 4000; // how long each image is shown

export default function ImageLoop({ large = false }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // People who ask their device to reduce motion get no automatic rotation
  const [reduceMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  // After INTERVAL_MS show the next image; after the last one go back to the first (the loop)
  useEffect(() => {
    if (paused || reduceMotion) return undefined;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % SCENES.length),
      INTERVAL_MS,
    );
    return () => clearTimeout(timer);
  }, [index, paused, reduceMotion]);

  return (
    <div
      className={`ch-loop ${large ? "large" : ""}`}
      role="img"
      aria-label="Illustrations about robotics, coding, computers, hackathons, gaming and cybersecurity"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <svg
        className="ch-svg-defs"
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: SPRITE }}
      />
      {SCENES.map(({ id }, i) => (
        <svg
          key={id}
          className={`ch-loop-scene ${i === index ? "active" : ""}`}
          viewBox="0 0 440 400"
          aria-hidden="true"
        >
          <use href={`#${id}`} />
        </svg>
      ))}
    </div>
  );
}
