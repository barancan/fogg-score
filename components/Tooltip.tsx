"use client";

import { useId, useState } from "react";

interface TooltipProps {
  text: string;
}

export default function Tooltip({ text }: TooltipProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <span
        tabIndex={0}
        role="button"
        aria-describedby={id}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setVisible((v) => !v);
          if (e.key === "Escape") setVisible(false);
        }}
        style={{
          cursor: "help",
          color: "var(--muted)",
          fontSize: "0.7rem",
          fontWeight: 600,
          border: "1px solid var(--border)",
          borderRadius: "50%",
          width: "1.1em",
          height: "1.1em",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
          flexShrink: 0,
        }}
      >
        ?
      </span>
      <span
        id={id}
        role="tooltip"
        style={{
          visibility: visible ? "visible" : "hidden",
          opacity: visible ? 1 : 0,
          position: "absolute",
          bottom: "calc(100% + 6px)",
          left: "50%",
          transform: "translateX(-50%)",
          backgroundColor: "var(--ink)",
          color: "#fff",
          fontSize: "0.75rem",
          lineHeight: 1.4,
          padding: "6px 10px",
          borderRadius: "4px",
          whiteSpace: "normal",
          width: "200px",
          zIndex: 100,
          pointerEvents: "none",
          transition: "opacity 0.12s",
          boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
        }}
      >
        {text}
      </span>
    </span>
  );
}
