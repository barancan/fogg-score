"use client";

import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Label,
} from "recharts";
import { actionLine, passes, project } from "@/lib/fogg";
import type { Analysis, Suggestion } from "@/lib/schema";

interface Props {
  analysis: Analysis;
  applied: Suggestion[];
}

const PASS_COLOR = "#1D9E75";
const FAIL_COLOR = "#E24B4A";
const LINE_COLOR = "#639922";

export default function ActionLineChart({ analysis, applied }: Props) {
  const k = analysis.threshold;
  const lineData = actionLine(k);

  const proj = project(analysis.motivation, analysis.ability, applied);
  const hasProjected =
    applied.length > 0 &&
    (Math.abs(proj.M - analysis.motivation) > 0.001 ||
      Math.abs(proj.A - analysis.ability) > 0.001);

  const nowPasses = passes(analysis.motivation, analysis.ability, k);
  const nowColor = nowPasses ? PASS_COLOR : FAIL_COLOR;

  const connectorData = hasProjected
    ? [
        { A: analysis.ability, M: analysis.motivation },
        { A: proj.A, M: proj.M },
      ]
    : [];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <ComposedChart margin={{ top: 24, right: 24, bottom: 48, left: 48 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey="A"
          type="number"
          domain={[0, 1]}
          tickCount={6}
          tickFormatter={(v: number) => v.toFixed(1)}
        >
          <Label value="Ability (hard → easy)" position="insideBottom" offset={-28} style={{ fontSize: 11, fill: "var(--muted)" }} />
        </XAxis>
        <YAxis
          dataKey="M"
          type="number"
          domain={[0, 1.08]}
          tickCount={6}
          tickFormatter={(v: number) => v.toFixed(1)}
        >
          <Label value="Motivation" angle={-90} position="insideLeft" offset={18} style={{ fontSize: 11, fill: "var(--muted)" }} />
        </YAxis>

        {/* Action line */}
        <Line
          data={lineData}
          dataKey="M"
          dot={false}
          stroke={LINE_COLOR}
          strokeWidth={2.5}
          isAnimationActive={false}
          legendType="none"
        />

        {/* Dashed connector between current and projected */}
        {hasProjected && (
          <Line
            data={connectorData}
            dataKey="M"
            dot={false}
            stroke={LINE_COLOR}
            strokeDasharray="5 4"
            strokeWidth={1.5}
            isAnimationActive={false}
            legendType="none"
          />
        )}

        {/* Current point */}
        <ReferenceDot
          x={analysis.ability}
          y={analysis.motivation}
          r={7}
          fill={nowColor}
          stroke="#fff"
          strokeWidth={2}
          label={{ value: "now", position: "top", fontSize: 11, fill: "var(--muted)" }}
        />

        {/* Projected point */}
        {hasProjected && (
          <ReferenceDot
            x={proj.A}
            y={proj.M}
            r={7}
            fill="transparent"
            stroke={PASS_COLOR}
            strokeWidth={2.5}
            label={{ value: "after", position: "top", fontSize: 11, fill: "var(--muted)" }}
          />
        )}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
