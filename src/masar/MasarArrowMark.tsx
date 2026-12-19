import React from "react";

/**
 * Masar cursor mark — drawn entirely as vector geometry.
 * No website image, video, black matte, or raster asset is used.
 * The compact mark follows the storyboard's pointed Masar symbol.
 */
export const MasarArrowMark: React.FC<{frame: number; angle?: number}> = ({frame, angle = 0}) => {
  const pulse = 1 + Math.sin(frame * 0.22) * 0.025;
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 100 112"
      role="img"
      aria-label="Masar arrow"
      style={{
        display: "block",
        overflow: "visible",
        transform: `rotate(${angle}deg) scale(${pulse})`,
        transformOrigin: "50% 50%",
        filter: "drop-shadow(0 5px 8px rgba(16,105,101,.22))",
      }}
    >
      <defs>
        <linearGradient id="masar-arrow-green" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#168878" />
          <stop offset="1" stopColor="#07564e" />
        </linearGradient>
      </defs>
      <path
        d="M50 7 C46 16 33 39 17 69
           C15 73 19 76 23 73
           L43 59
           C47 56 51 58 53 62
           L65 91
           C67 96 72 97 76 94
           L83 89
           C87 86 87 82 85 78
           L73 51
           C71 47 73 43 78 42
           L91 38
           C97 36 97 31 91 28
           L55 7
           C53 6 51 6 50 7 Z"
        fill="url(#masar-arrow-green)"
        stroke="#f7f4ec"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M50 18 C44 31 34 48 26 63"
        fill="none"
        stroke="rgba(255,255,255,.72)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M59 66 L70 88"
        fill="none"
        stroke="rgba(255,255,255,.42)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="7" r="3.2" fill="#e6bd73" />
    </svg>
  );
};
