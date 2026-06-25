"use client";

import { useEffect, useState } from "react";
import LeftPane from "./LeftPane";
import RightPane from "./RightPane";
import ResizableSplit from "./ResizableSplit";
import { analyze } from "@/lib/providers";
import { AppError, type Creds } from "@/lib/types";
import type { Analysis, Suggestion } from "@/lib/schema";

interface Props {
  creds: Creds;
  onDisconnect: () => void;
  onChangeProvider: () => void;
}

const HEADER_HEIGHT = 0; // no top header bar in this design

export default function Workspace({ creds, onDisconnect, onChangeProvider }: Props) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [applied, setApplied] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [text, setText] = useState("");
  const [isDesktop, setIsDesktop] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(600);

  useEffect(() => {
    function check() {
      setIsDesktop(window.innerWidth >= 860);
      setViewportHeight(window.innerHeight);
    }
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  async function handleRun() {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyze(text.trim(), creds);
      setAnalysis(result);
      setApplied(new Set());
    } catch (e) {
      console.error("[fogg] analyze failed:", e);
      if (e instanceof AppError) {
        setError(e);
      } else {
        setError(new AppError("unknown", "Something went wrong reaching the provider. Check your connection and try again."));
      }
    } finally {
      setLoading(false);
    }
  }

  function handleToggle(i: number) {
    setApplied((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  const appliedSuggestions: Suggestion[] = analysis
    ? analysis.suggestions.filter((_, i) => applied.has(i))
    : [];

  const leftPane = (
    <LeftPane
      creds={creds}
      analysis={analysis}
      text={text}
      onTextChange={setText}
      applied={applied}
      onToggle={handleToggle}
      onRun={handleRun}
      onChangeProvider={onChangeProvider}
      onDisconnect={onDisconnect}
      loading={loading}
      error={error}
    />
  );

  const rightPane = (
    <RightPane
      analysis={analysis}
      applied={appliedSuggestions}
    />
  );

  if (isDesktop) {
    return (
      <div style={{ height: `${viewportHeight}px`, overflow: "hidden" }}>
        <ResizableSplit left={leftPane} right={rightPane} />
      </div>
    );
  }

  // Mobile: stacked, single column
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: "none" }}>{leftPane}</div>
      <div style={{ flex: 1 }}>{rightPane}</div>
    </div>
  );
}
