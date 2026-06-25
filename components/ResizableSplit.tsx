"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSplitRatio, setSplitRatio } from "@/lib/storage";

interface Props {
  left: React.ReactNode;
  right: React.ReactNode;
}

const DEFAULT_RATIO = 0.48;
const MIN_PX = 280;

export default function ResizableSplit({ left, right }: Props) {
  const [ratio, setRatio] = useState(DEFAULT_RATIO);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const saved = getSplitRatio();
    if (saved !== null && saved > 0 && saved < 1) setRatio(saved);
  }, []);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;

    const onMove = (me: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const totalWidth = rect.width - 8; // subtract handle
      const rawLeft = me.clientX - rect.left;
      const clampedLeft = Math.max(MIN_PX, Math.min(totalWidth - MIN_PX, rawLeft));
      const newRatio = clampedLeft / rect.width;
      setRatio(newRatio);
      setSplitRatio(newRatio);
    };

    const onUp = () => {
      dragging.current = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };

    document.body.style.userSelect = "none";
    document.body.style.cursor = "col-resize";
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, []);

  const leftPct = (ratio * 100).toFixed(2);
  const rightPct = ((1 - ratio) * 100 - (8 / (containerRef.current?.offsetWidth || 900)) * 100).toFixed(2);

  return (
    <div
      ref={containerRef}
      style={{
        display: "grid",
        gridTemplateColumns: `${leftPct}% 8px 1fr`,
        height: "100%",
        overflow: "hidden",
      }}
    >
      <div style={{ overflow: "hidden", height: "100%" }}>{left}</div>

      {/* Drag handle */}
      <div
        onMouseDown={onMouseDown}
        style={{
          cursor: "col-resize",
          background: "var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          userSelect: "none",
          flexShrink: 0,
          position: "relative",
        }}
        aria-hidden="true"
      >
        <div style={{
          width: "2px",
          height: "32px",
          background: "var(--faint)",
          borderRadius: "1px",
        }} />
      </div>

      <div style={{ overflow: "hidden", height: "100%" }}>{right}</div>
    </div>
  );
}
