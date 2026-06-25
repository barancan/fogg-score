"use client";

import { useState } from "react";
import Tooltip from "./Tooltip";
import type { Analysis } from "@/lib/schema";
import type { Creds, AppError } from "@/lib/types";

const EXAMPLES = [
  "One-tap reorder of a past purchase from the order-history screen.",
  "A six-step KYC identity-verification flow requiring passport upload and a liveness selfie before a user can make their first withdrawal.",
  "Add a sharing feature so people can share stuff with their friends and get more people onto the app.",
  "A push notification sent at the user's usual app-open time saying they're one day from a 30-day streak, with a single 'Keep it going' button that opens straight to the streak action.",
  "To make a first deposit, a new user must install a browser-extension wallet, write down a 12-word seed phrase, buy ETH on a centralized exchange, withdraw it on-chain to their new address, then return to the app and approve a token-spending allowance.",
];

interface Props {
  creds: Creds;
  analysis: Analysis | null;
  text: string;
  onTextChange: (t: string) => void;
  applied: Set<number>;
  onToggle: (i: number) => void;
  onRun: () => void;
  onChangeProvider: () => void;
  onDisconnect: () => void;
  loading: boolean;
  error: AppError | null;
}

const LEVER_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  ability: { bg: "#E6F1FB", color: "#0C447C", label: "+ability" },
  motivation: { bg: "#FAEEDA", color: "#854F0B", label: "+motivation" },
};

export default function LeftPane({
  creds,
  analysis,
  text,
  onTextChange,
  applied,
  onToggle,
  onRun,
  onChangeProvider,
  onDisconnect,
  loading,
  error,
}: Props) {
  const [exampleIndex, setExampleIndex] = useState(0);

  function loadExample() {
    onTextChange(EXAMPLES[exampleIndex % EXAMPLES.length]);
    setExampleIndex((i) => (i + 1) % EXAMPLES.length);
  }

  const PROVIDER_LABELS: Record<string, string> = {
    anthropic: "Anthropic",
    openai: "OpenAI",
    ollama: "Ollama",
  };

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      overflow: "hidden",
      background: "var(--panel)",
    }}>
      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 24px 0 24px" }}>
        <h1 style={{
          fontSize: "1.1rem",
          fontWeight: 700,
          color: "var(--ink)",
          margin: "0 0 20px 0",
          letterSpacing: "-0.01em",
        }}>
          Fogg Behavior Scorer
        </h1>

        {/* Intro card */}
        <div style={{
          background: "var(--paper)",
          border: "1px solid var(--border)",
          borderRadius: "6px",
          padding: "14px 16px",
          marginBottom: "20px",
          display: "flex",
          gap: "8px",
          alignItems: "flex-start",
        }}>
          <Tooltip text="A behavior fires when Motivation × Ability clears a threshold (B = M·A ≥ k). The curve is the action line — points above it should convert when prompted." />
          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--muted)", lineHeight: 1.5 }}>
            Describe a feature or user action. The model scores it on Fogg's Behavior Model — behavior fires when motivation × ability meets the threshold — and suggests targeted improvements.
          </p>
        </div>

        {/* Feature input */}
        <label style={{ display: "block", marginBottom: "6px" }}>
          <span style={{
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "var(--ink)",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}>
            Feature
            <Tooltip text="Be specific: one action, who does it, and what it takes." />
          </span>
        </label>
        <textarea
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder="Describe one feature or user action in as much detail as possible…"
          rows={6}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "10px 12px",
            border: "1px solid var(--border)",
            borderRadius: "6px",
            background: "var(--paper)",
            color: "var(--ink)",
            fontSize: "0.875rem",
            lineHeight: 1.5,
            resize: "vertical",
            fontFamily: "inherit",
            outline: "none",
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = "var(--pass)")}
          onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
        />

        {/* Error */}
        {error && (
          <div style={{
            marginTop: "8px",
            padding: "10px 12px",
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            borderRadius: "6px",
            fontSize: "0.82rem",
            color: "#B91C1C",
            lineHeight: 1.4,
          }}>
            {error.message}
          </div>
        )}

        {/* Button row */}
        <div style={{ display: "flex", gap: "8px", marginTop: "12px", marginBottom: "24px" }}>
          <button
            onClick={loadExample}
            style={{
              padding: "8px 14px",
              border: "1px solid var(--border)",
              borderRadius: "6px",
              background: "var(--paper)",
              color: "var(--muted)",
              fontSize: "0.82rem",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Example feature
          </button>
          <button
            onClick={onRun}
            disabled={loading || !text.trim()}
            style={{
              flex: 1,
              padding: "8px 14px",
              border: "none",
              borderRadius: "6px",
              background: loading || !text.trim() ? "var(--border)" : "var(--ink)",
              color: loading || !text.trim() ? "var(--muted)" : "#fff",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: loading || !text.trim() ? "default" : "pointer",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Analyzing…" : "Run analysis"}
          </button>
        </div>

        <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0 0 20px 0" }} />

        {/* Suggestions */}
        <div style={{ marginBottom: "20px" }}>
          <p style={{
            fontSize: "0.8rem",
            fontWeight: 600,
            color: "var(--ink)",
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            margin: "0 0 12px 0",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}>
            Improvements
            <Tooltip text="Toggle a fix to apply its estimated lift and watch the point move on the curve." />
          </p>

          {!analysis ? (
            <p style={{ fontSize: "0.82rem", color: "var(--faint)", margin: 0 }}>
              Suggestions appear after the first analysis.
            </p>
          ) : (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
              {analysis.suggestions.map((s, i) => {
                const isApplied = applied.has(i);
                const style = LEVER_STYLES[s.lever];
                return (
                  <li
                    key={i}
                    onClick={() => onToggle(i)}
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "flex-start",
                      padding: "10px 12px",
                      border: `1px solid ${isApplied ? "var(--pass)" : "var(--border)"}`,
                      borderRadius: "6px",
                      background: isApplied ? "#F0FAF5" : "var(--paper)",
                      cursor: "pointer",
                      transition: "border-color 0.15s, background 0.15s",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={isApplied}
                      onChange={() => onToggle(i)}
                      onClick={(e) => e.stopPropagation()}
                      style={{ marginTop: "2px", flexShrink: 0, cursor: "pointer" }}
                      aria-label={s.title}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap", marginBottom: "4px" }}>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--ink)" }}>
                          {s.title}
                        </span>
                        <span style={{
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          padding: "1px 6px",
                          borderRadius: "3px",
                          background: style.bg,
                          color: style.color,
                          fontFamily: "var(--mono)",
                          whiteSpace: "nowrap",
                        }}>
                          {style.label} +{s.delta.toFixed(2)}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--muted)", lineHeight: 1.4 }}>
                        {s.why}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Sticky footer */}
      <div style={{
        flexShrink: 0,
        borderTop: "1px solid var(--border)",
        padding: "10px 24px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "0.78rem",
        color: "var(--muted)",
        background: "var(--panel)",
      }}>
        <span style={{
          width: "7px",
          height: "7px",
          borderRadius: "50%",
          background: "var(--pass)",
          flexShrink: 0,
        }} />
        <span>{PROVIDER_LABELS[creds.provider] ?? creds.provider} · <span style={{ fontFamily: "var(--mono)", fontSize: "0.72rem" }}>{creds.model}</span></span>
        <span style={{ flex: 1 }} />
        <button
          onClick={onChangeProvider}
          style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", padding: 0, fontSize: "0.78rem", textDecoration: "underline" }}
        >
          Change
        </button>
        <span style={{ color: "var(--border)" }}>·</span>
        <button
          onClick={onDisconnect}
          style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", padding: 0, fontSize: "0.78rem", textDecoration: "underline" }}
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
