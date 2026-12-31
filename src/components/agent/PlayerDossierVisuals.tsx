import React from "react";

export interface RadarStats {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

interface PlayerAttributeRadarProps {
  stats: RadarStats;
  /** Optional uncertainty band (+/- points) for partially scouted prospects */
  uncertainty?: number;
  /** Optional subtitle badge inside the header */
  scoutingLabel?: string;
}

const AXES: Array<{ key: keyof RadarStats; label: string; short: string }> = [
  { key: "pace", label: "Pace", short: "PAC" },
  { key: "shooting", label: "Shooting", short: "SHO" },
  { key: "passing", label: "Passing", short: "PAS" },
  { key: "dribbling", label: "Dribbling", short: "DRI" },
  { key: "defending", label: "Defending", short: "DEF" },
  { key: "physical", label: "Physical", short: "PHY" },
];

function polarPoint(cx: number, cy: number, radius: number, angleIndex: number, total: number) {
  const angle = -Math.PI / 2 + (angleIndex * 2 * Math.PI) / total;
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}

export const PlayerAttributeRadar: React.FC<PlayerAttributeRadarProps> = ({
  stats,
  uncertainty = 0,
  scoutingLabel,
}) => {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 78;
  const rings = [25, 50, 75, 100];

  const getPolygonPoints = (offset = 0) =>
    AXES.map((axis, idx) => {
      const raw = Math.max(15, Math.min(99, (stats[axis.key] ?? 65) + offset));
      const pt = polarPoint(cx, cy, (raw / 100) * maxR, idx, AXES.length);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(" ");

  const mainPoints = AXES.map((axis, idx) => {
    const val = Math.max(15, Math.min(99, stats[axis.key] ?? 65));
    const pt = polarPoint(cx, cy, (val / 100) * maxR, idx, AXES.length);
    const labelPt = polarPoint(cx, cy, maxR + 24, idx, AXES.length);
    return { ...axis, val, pt, labelPt };
  });

  return (
    <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
            Attribute Radar
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            {uncertainty > 0
              ? `Estimated profile (±${uncertainty} fog-of-war range)`
              : "6-pillar technical & athletic profile"}
          </p>
        </div>
        {scoutingLabel && (
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)]">
            {scoutingLabel}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-4">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-[215px] h-[215px] shrink-0 overflow-visible select-none"
          role="img"
          aria-label="Six axis player attribute radar chart"
        >
          {/* Grid rings */}
          {rings.map((ring) => {
            const pts = AXES.map((_, idx) => {
              const p = polarPoint(cx, cy, (ring / 100) * maxR, idx, AXES.length);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(" ");
            return (
              <polygon
                key={ring}
                points={pts}
                fill="none"
                stroke="var(--border-color)"
                strokeWidth={ring === 100 ? 1.25 : 0.85}
                strokeDasharray={ring === 50 ? "3 3" : undefined}
                opacity={ring === 100 ? 0.95 : 0.65}
              />
            );
          })}

          {/* Spokes */}
          {AXES.map((axis, idx) => {
            const outer = polarPoint(cx, cy, maxR, idx, AXES.length);
            return (
              <line
                key={axis.key}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="var(--border-color)"
                strokeWidth={0.85}
                opacity={0.7}
              />
            );
          })}

          {/* Fog-of-war uncertainty outer band */}
          {uncertainty > 0 && (
            <polygon
              points={getPolygonPoints(uncertainty)}
              fill="var(--theme-accent)"
              fillOpacity={0.09}
              stroke="var(--theme-accent)"
              strokeWidth={1}
              strokeDasharray="4 3"
              strokeOpacity={0.5}
            />
          )}

          {/* Main stat polygon */}
          <polygon
            points={getPolygonPoints(0)}
            fill="var(--theme-accent)"
            fillOpacity={0.22}
            stroke="var(--theme-accent)"
            strokeWidth={2.25}
            strokeLinejoin="round"
          />

          {/* Vertices + axis labels */}
          {mainPoints.map((item) => (
            <g key={item.key}>
              <circle
                cx={item.pt.x}
                cy={item.pt.y}
                r={3.5}
                fill="var(--theme-accent)"
                stroke="var(--bg-primary)"
                strokeWidth={1.5}
              />
              <text
                x={item.labelPt.x}
                y={item.labelPt.y - 4}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="700"
                style={{ letterSpacing: "0.06em" }}
              >
                {item.short}
              </text>
              <text
                x={item.labelPt.x}
                y={item.labelPt.y + 9}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--text-primary)"
                fontSize="11"
                fontWeight="800"
                className="font-mono"
              >
                {uncertainty > 0 ? `~${item.val}` : item.val}
              </text>
            </g>
          ))}
        </svg>

        {/* Compact Stat Bars Breakdown */}
        <div className="flex-1 w-full space-y-2">
          {mainPoints.map((item) => (
            <div key={item.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-secondary)]">{item.label}</span>
                <span className="font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
                  {uncertainty > 0
                    ? `${Math.max(20, item.val - uncertainty)}–${Math.min(99, item.val + uncertainty)}`
                    : item.val}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(8, item.val))}%`,
                    backgroundColor:
                      item.val >= 82
                        ? "#10b981"
                        : item.val >= 70
                        ? "var(--theme-accent)"
                        : "#94a3b8",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface CareerArcChartProps {
  age: number;
  ovr: number;
  potential: number;
  position: string;
  /** Optional fog-of-war potential band [min, max] when exact ceiling is hidden */
  potentialRange?: [number, number];
  /** Optional past growth deltas from client.growthHistory */
  growthHistory?: Array<{ year: number; ovrDelta: number }>;
}

export const CareerArcChart: React.FC<CareerArcChartProps> = ({
  age,
  ovr,
  potential,
  position,
  potentialRange,
  growthHistory = [],
}) => {
  const isGK = position === "GK";
  const peakAge = isGK ? 30 : 27;
  const retireAge = isGK ? 38 : 35;
  const startAge = Math.min(age, Math.max(16, age - Math.min(4, growthHistory.length || 2)));
  const endAge = Math.max(age + 4, retireAge);

  const ceilingMid = potentialRange
    ? Math.round((potentialRange[0] + potentialRange[1]) / 2)
    : Math.max(ovr, potential);

  // Build age -> projected OVR trajectory points
  const points: Array<{ age: number; ovr: number; isPast: boolean; isCurrent: boolean }> = [];
  for (let a = startAge; a <= endAge; a++) {
    if (a < age) {
      const yearsBack = age - a;
      const estimatedPast = Math.max(52, Math.round(ovr - yearsBack * (a < 22 ? 2.4 : 1.1)));
      points.push({ age: a, ovr: estimatedPast, isPast: true, isCurrent: false });
    } else if (a === age) {
      points.push({ age: a, ovr, isPast: false, isCurrent: true });
    } else {
      let projected = ovr;
      if (a <= peakAge) {
        const span = Math.max(1, peakAge - age);
        const progress = Math.min(1, (a - age) / span);
        // Smooth ease-out curve toward ceiling
        const eased = 1 - Math.pow(1 - progress, 1.7);
        projected = Math.round(ovr + (ceilingMid - ovr) * eased);
      } else {
        const yearsPastPeak = a - Math.max(age, peakAge);
        const peakVal = age >= peakAge ? ovr : ceilingMid;
        const declineRate = isGK ? 1.15 : 1.55;
        projected = Math.max(58, Math.round(peakVal - Math.pow(yearsPastPeak, 1.18) * declineRate));
      }
      points.push({ age: a, ovr: Math.min(99, projected), isPast: false, isCurrent: false });
    }
  }

  const width = 340;
  const height = 165;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minVal = Math.max(45, Math.min(...points.map((p) => p.ovr)) - 6);
  const maxVal = Math.min(99, Math.max(ceilingMid, ...(potentialRange || [ceilingMid])) + 4);
  const valSpan = Math.max(10, maxVal - minVal);
  const ageSpan = Math.max(1, endAge - startAge);

  const mapX = (a: number) => padL + ((a - startAge) / ageSpan) * plotW;
  const mapY = (v: number) => padT + plotH - ((v - minVal) / valSpan) * plotH;

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${mapX(p.age).toFixed(1)} ${mapY(p.ovr).toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${mapX(endAge).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${mapX(startAge).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const currentPt = points.find((p) => p.isCurrent) || points[0];
  const currentX = mapX(currentPt.age);
  const currentY = mapY(currentPt.ovr);
  const ceilingY = mapY(ceilingMid);

  const yTicks = [minVal, Math.round((minVal + maxVal) / 2), maxVal];
  const xTickAges = [startAge, age, peakAge, endAge].filter(
    (v, i, arr) => v >= startAge && v <= endAge && arr.indexOf(v) === i
  );

  const stageLabel =
    age <= 20
      ? "Development Runway"
      : age <= 24
      ? "Breakout Trajectory"
      : age <= peakAge + 2
      ? "Peak Prime Window"
      : "Veteran Experience";

  return (
    <div className="p-4 sm:p-5 rounded-2xl paper-bg border border-[var(--border-color)] flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
            Career Arc & Projection
          </h3>
          <p className="text-[11px] text-[var(--text-muted)]">
            {stageLabel} · Peak around age {peakAge}
          </p>
        </div>
        <div className="text-right shrink-0">
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">
            Ceiling
          </span>
          <span className="text-xs font-mono font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            {potentialRange ? `${potentialRange[0]}–${potentialRange[1]} POT` : `${ceilingMid} POT`}
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[165px] overflow-visible select-none"
        role="img"
        aria-label="Player career rating projection curve"
      >
        <defs>
          <linearGradient id="careerArcGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines + Y labels */}
        {yTicks.map((tick) => {
          const y = mapY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border-color)"
                strokeWidth={0.8}
                opacity={0.65}
              />
              <text
                x={padL - 6}
                y={y}
                textAnchor="end"
                dominantBaseline="central"
                fill="var(--text-muted)"
                fontSize="9.5"
                className="font-mono"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Potential ceiling reference line */}
        <line
          x1={padL}
          y1={ceilingY}
          x2={width - padR}
          y2={ceilingY}
          stroke="#10b981"
          strokeWidth={1.1}
          strokeDasharray="4 4"
          opacity={0.7}
        />

        {/* Area fill & Curve */}
        <path d={areaPath} fill="url(#careerArcGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="var(--theme-accent)"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Current Age vertical guide + marker */}
        <line
          x1={currentX}
          y1={padT}
          x2={currentX}
          y2={padT + plotH}
          stroke="var(--theme-accent)"
          strokeWidth={1}
          strokeDasharray="2 3"
          opacity={0.6}
        />
        <circle
          cx={currentX}
          cy={currentY}
          r={5}
          fill="var(--theme-accent)"
          stroke="var(--bg-primary)"
          strokeWidth={2}
        />
        <text
          x={Math.min(width - padR - 22, Math.max(padL + 22, currentX))}
          y={Math.max(10, currentY - 11)}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="10"
          fontWeight="800"
          className="font-mono"
        >
          Now {ovr}
        </text>

        {/* X axis age ticks */}
        {xTickAges.map((tickAge) => (
          <text
            key={tickAge}
            x={mapX(tickAge)}
            y={height - 6}
            textAnchor="middle"
            fill={tickAge === age ? "var(--text-primary)" : "var(--text-muted)"}
            fontSize="9.5"
            fontWeight={tickAge === age ? "800" : "600"}
            className="font-mono"
          >
            Age {tickAge}
          </text>
        ))}
      </svg>

      {/* Bottom Trajectory Footnotes */}
      <div className="grid grid-cols-3 divide-x divide-[var(--border-color)] border-t border-[var(--border-color)] pt-2.5 text-center">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Now</span>
          <span className="text-xs font-mono font-extrabold tabular-nums text-[var(--text-primary)]">{ovr} OVR</span>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Headroom</span>
          <span className="text-xs font-mono font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
            {potentialRange
              ? `+${Math.max(0, potentialRange[0] - ovr)}–${Math.max(0, potentialRange[1] - ovr)}`
              : `+${Math.max(0, ceilingMid - ovr)}`}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold block">Prime Yrs</span>
          <span className="text-xs font-mono font-extrabold tabular-nums text-[var(--text-primary)]">
            {Math.max(0, peakAge + 3 - age)}y left
          </span>
        </div>
      </div>
    </div>
  );
};
