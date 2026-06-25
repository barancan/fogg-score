"use client";

import ActionLineChart from "./ActionLineChart";
import Tooltip from "./Tooltip";
import { confidenceLabel, passes, score, project } from "@/lib/fogg";
import type { Analysis, Suggestion } from "@/lib/schema";

interface Props {
  analysis: Analysis | null;
  applied: Suggestion[];
}

export default function RightPane({ analysis, applied }: Props) {
  if (!analysis) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        background: "var(--page-bg)",
        color: "var(--faint)",
        fontSize: "0.875rem",
        padding: "24px",
        textAlign: "center",
      }}>
        Run an analysis to see the chart.
      </div>
    );
  }

  const k = analysis.threshold;
  const proj = project(analysis.motivation, analysis.ability, applied);
  const nowPasses = passes(analysis.motivation, analysis.ability, k);
  const nowScore = score(analysis.motivation, analysis.ability);
  const projScore = score(proj.M, proj.A);
  const hasProjected = applied.length > 0 && (
    Math.abs(proj.M - analysis.motivation) > 0.001 ||
    Math.abs(proj.A - analysis.ability) > 0.001
  );

  const conf = confidenceLabel(analysis.confidence);
  const confColor = conf.tone === "ok" ? "var(--pass)" : conf.tone === "warn" ? "#CA8A04" : "var(--faint)";

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100%",
      overflowY: "auto",
      background: "var(--page-bg)",
      padding: "24px",
      gap: "20px",
    }}>
      {/* Verdict banner */}
      <div style={{
        padding: "14px 18px",
        borderRadius: "8px",
        background: nowPasses ? "#ECFDF5" : "#FEF2F2",
        border: `1px solid ${nowPasses ? "#A7F3D0" : "#FECACA"}`,
        color: nowPasses ? "#065F46" : "#B91C1C",
        fontSize: "0.88rem",
        fontWeight: 600,
        lineHeight: 1.4,
      }}>
        {nowPasses
          ? "Above the action line — a well-timed prompt should convert."
          : "Below the action line — a prompt alone won't trigger this. Close the gap first."}
      </div>

      {/* Confidence chip */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{
          fontSize: "0.75rem",
          fontWeight: 600,
          padding: "3px 10px",
          borderRadius: "12px",
          border: `1px solid ${confColor}`,
          color: confColor,
        }}>
          {conf.label}
        </span>
        <Tooltip text="How sure the model is, given how specific your description was." />
      </div>

      {/* Stats grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
      }}>
        <StatCell
          label="Motivation"
          tooltip="How much the user wants the outcome."
          value={analysis.motivation.toFixed(2)}
          reason={analysis.motivationReason}
        />
        <StatCell
          label="Ability"
          tooltip="How easy the action is to perform."
          value={analysis.ability.toFixed(2)}
          reason={analysis.abilityReason}
        />
        <StatCell
          label="Combined M·A"
          tooltip={`Needs ≥ ${k.toFixed(3)} to pass.`}
          value={nowScore.toFixed(3)}
          highlight={nowPasses ? "pass" : "fail"}
          extra={hasProjected ? `→ ${projScore.toFixed(3)}` : undefined}
        />
        <StatCell
          label="Threshold k"
          tooltip="Behavioral cost bar for this specific action."
          value={k.toFixed(3)}
        />
      </div>

      {/* Chart */}
      <div style={{
        background: "var(--paper)",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "16px 8px 8px 8px",
      }}>
        <ActionLineChart analysis={analysis} applied={applied} />
      </div>

      {/* Now vs After comparison */}
      {hasProjected && (
        <div style={{
          fontSize: "0.82rem",
          color: "var(--muted)",
          display: "flex",
          gap: "16px",
          alignItems: "center",
        }}>
          <span>
            Now: <span className="mono" style={{ color: nowPasses ? "var(--pass)" : "var(--fail)" }}>{nowScore.toFixed(3)}</span>
          </span>
          <span style={{ color: "var(--faint)" }}>→</span>
          <span>
            After: <span className="mono" style={{ color: passes(proj.M, proj.A, k) ? "var(--pass)" : "var(--fail)" }}>{projScore.toFixed(3)}</span>
          </span>
          <span style={{ color: "var(--faint)" }}>·</span>
          <span>
            k = <span className="mono">{k.toFixed(3)}</span>
          </span>
        </div>
      )}
    </div>
  );
}

interface StatCellProps {
  label: string;
  tooltip: string;
  value: string;
  reason?: string;
  highlight?: "pass" | "fail";
  extra?: string;
}

function StatCell({ label, tooltip, value, reason, highlight, extra }: StatCellProps) {
  const valueColor =
    highlight === "pass" ? "var(--pass)" :
    highlight === "fail" ? "var(--fail)" :
    "var(--ink)";

  return (
    <div style={{
      background: "var(--paper)",
      border: "1px solid var(--border)",
      borderRadius: "6px",
      padding: "14px 16px",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
        <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
          {label}
        </span>
        <Tooltip text={tooltip} />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
        <span className="mono" style={{ fontSize: "1.5rem", fontWeight: 700, color: valueColor, lineHeight: 1 }}>
          {value}
        </span>
        {extra && (
          <span className="mono" style={{ fontSize: "0.85rem", color: "var(--pass)", fontWeight: 600 }}>
            {extra}
          </span>
        )}
      </div>
      {reason && (
        <p style={{ margin: "6px 0 0 0", fontSize: "0.75rem", color: "var(--muted)", lineHeight: 1.4 }}>
          {reason}
        </p>
      )}
    </div>
  );
}
