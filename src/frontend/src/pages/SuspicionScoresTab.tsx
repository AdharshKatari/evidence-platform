import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  Filter,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { RiskLevel, Suspect } from "../types";

// ─── Config ──────────────────────────────────────────────────────────────────

const RISK_CONFIG: Record<
  RiskLevel,
  { color: string; label: string; bg: string; border: string; pulse: boolean }
> = {
  CRITICAL: {
    color: "#ff3b6b",
    label: "CRITICAL",
    bg: "rgba(255,59,107,0.15)",
    border: "rgba(255,59,107,0.4)",
    pulse: true,
  },
  HIGH: {
    color: "#f0b400",
    label: "HIGH",
    bg: "rgba(240,180,0,0.1)",
    border: "rgba(240,180,0,0.35)",
    pulse: false,
  },
  MEDIUM: {
    color: "#00e5ff",
    label: "MEDIUM",
    bg: "rgba(0,229,255,0.07)",
    border: "rgba(0,229,255,0.25)",
    pulse: false,
  },
  LOW: {
    color: "#4caf50",
    label: "LOW",
    bg: "rgba(76,175,80,0.07)",
    border: "rgba(76,175,80,0.25)",
    pulse: false,
  },
};

function getBarGradient(score: number): string {
  if (score >= 90) return "linear-gradient(90deg, #f0b400, #ff3b6b, #ff0000)";
  if (score >= 70) return "linear-gradient(90deg, #f0b400, #ff3b6b)";
  return "linear-gradient(90deg, #4caf50, #f0b400)";
}

function getBarGlow(score: number): string {
  if (score >= 90) return "0 0 12px rgba(255,0,0,0.6)";
  if (score >= 70) return "0 0 10px rgba(240,180,0,0.5)";
  return "0 0 8px rgba(76,175,80,0.4)";
}

// Fake previous scores for delta demo
const PREV_SCORES: Record<string, number> = {
  s1: 88,
  s2: 72,
  s3: 60,
  s4: 38,
  s5: 65,
  s6: 25,
  s7: 50,
};

type SortMode = "score" | "risk" | "alerts";
type FilterMode = "all" | "high-risk" | "critical";

const RISK_ORDER: Record<RiskLevel, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

// ─── Sub-components ──────────────────────────────────────────────────────────

function AnimatedBar({ score, delay }: { score: number; delay: number }) {
  return (
    <div
      className="relative h-3 w-full rounded-full overflow-hidden"
      style={{ background: "rgba(255,255,255,0.05)" }}
    >
      {/* Track glow */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)" }}
      />
      <motion.div
        className="h-full rounded-full"
        initial={{ width: "0%" }}
        animate={{ width: `${score}%` }}
        transition={{ duration: 1.4, delay, ease: [0.34, 1.56, 0.64, 1] }}
        style={{
          background: getBarGradient(score),
          boxShadow: getBarGlow(score),
        }}
      />
    </div>
  );
}

function RiskBadge({ level }: { level: RiskLevel }) {
  const cfg = RISK_CONFIG[level];
  return (
    <motion.span
      className="font-ev-mono text-[9px] font-bold tracking-[0.15em] px-2 py-1 rounded-sm relative overflow-hidden"
      style={{
        color: cfg.color,
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        textShadow: `0 0 8px ${cfg.color}80`,
      }}
      animate={
        cfg.pulse
          ? {
              boxShadow: [
                `0 0 6px ${cfg.color}30`,
                `0 0 14px ${cfg.color}70`,
                `0 0 6px ${cfg.color}30`,
              ],
            }
          : {}
      }
      transition={
        cfg.pulse
          ? {
              duration: 1.8,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }
          : {}
      }
    >
      {cfg.label}
    </motion.span>
  );
}

function InitialsAvatar({ name, level }: { name: string; level: RiskLevel }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const cfg = RISK_CONFIG[level];
  return (
    <motion.div
      className="w-14 h-14 rounded-full flex items-center justify-center shrink-0 relative"
      style={{
        background: `radial-gradient(circle, ${cfg.bg}, rgba(3,5,8,0.8))`,
        border: `2px solid ${cfg.color}60`,
      }}
      animate={{
        boxShadow: [
          `0 0 10px ${cfg.color}30`,
          `0 0 22px ${cfg.color}60`,
          `0 0 10px ${cfg.color}30`,
        ],
      }}
      transition={{
        duration: 2.4,
        repeat: Number.POSITIVE_INFINITY,
        ease: "easeInOut",
      }}
    >
      <span
        className="font-ev-heading text-base tracking-widest"
        style={{ color: cfg.color }}
      >
        {initials}
      </span>
    </motion.div>
  );
}

function DeltaBadge({ current, prev }: { current: number; prev: number }) {
  const delta = current - prev;
  if (delta === 0) return null;
  const up = delta > 0;
  return (
    <span
      className="font-ev-mono text-[10px] flex items-center gap-0.5 px-1.5 py-0.5 rounded"
      style={{
        color: up ? "#ff3b6b" : "#4caf50",
        background: up ? "rgba(255,59,107,0.12)" : "rgba(76,175,80,0.12)",
        border: `1px solid ${up ? "rgba(255,59,107,0.3)" : "rgba(76,175,80,0.3)"}`,
      }}
    >
      {up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {up ? "+" : ""}
      {delta}%
    </span>
  );
}

// ─── Accordion Detail Panel ───────────────────────────────────────────────────

const MOCK_CONTRADICTIONS: Record<string, string[]> = {
  s1: [
    "Location conflict: Prague vs Vienna same window",
    "Comms timestamp inconsistency +4h",
    "Device fingerprint mismatch on Jan 17",
  ],
  s2: [
    "Financial routing denies Warsaw leg",
    "Phone record gap Jan 14 00:00–06:00",
  ],
  s3: [
    "Alibi collapse: Kyiv vs Vienna same day",
    "Vehicle not registered to known associates",
  ],
  s4: [
    "Meeting log omits Café Braunau visit",
    "Contact network overlap undisclosed",
  ],
  s5: [
    "VPN activity precedes stated timeline",
    "16h comms blackout unexplained",
  ],
  s6: [
    "Encrypted cache ownership disputed",
    "Device at Café Braunau unregistered",
  ],
  s7: [
    "Role classification inconsistent across intercepts",
    "No confirmed location since Jan 14",
  ],
};

const MOCK_ANOMALIES: Record<string, string> = {
  s1: "AI threat model scores 94% exfiltration probability within 6-hour window. Pattern matches 3 prior cross-border operations.",
  s2: "Unusual financial velocity — 5 transfers in 72h exceeds baseline by 340%. Shell corp flagged in 2024 Interpol database.",
  s3: "Biometric mismatch probability 73%. Border surveillance confirms physical presence 400km from phone ping.",
  s4: "Social graph analysis reveals 6-degree separation to two sanctioned entities. Financial exposure: €1.2M unexplained.",
  s5: "Counter-surveillance behavior detected: 7 simultaneous VPN sessions, rotating Tor exit nodes, burner device rotation every 6h.",
  s6: "Passive intelligence role suspected. 4.2 GB encrypted archive not yet cracked — quantum-resistant cipher identified.",
  s7: "Ghost profile: minimal digital footprint pre-2024. Sudden activity spike suggests newly activated sleeper asset.",
};

function AccordionDetail({
  suspect,
  allSuspects,
}: { suspect: Suspect; allSuspects: Suspect[] }) {
  const contradictions = MOCK_CONTRADICTIONS[suspect.id] ?? [];
  const anomaly = MOCK_ANOMALIES[suspect.id] ?? "No additional anomaly data.";
  const cfg = RISK_CONFIG[suspect.riskLevel];

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div
        className="mt-3 pt-4 border-t grid grid-cols-1 gap-4"
        style={{ borderColor: `${cfg.color}20` }}
      >
        {/* Row: avatar + associates + timeline */}
        <div className="flex gap-4">
          <InitialsAvatar name={suspect.name} level={suspect.riskLevel} />
          <div className="flex-1 min-w-0 space-y-2">
            <div>
              <p
                className="font-ev-mono text-[9px] uppercase tracking-widest mb-1"
                style={{ color: "#6a8099" }}
              >
                Known Associates
              </p>
              <div className="flex flex-wrap gap-1.5">
                {suspect.connections.length > 0 ? (
                  suspect.connections.map((cid) => {
                    const assoc = allSuspects.find((s) => s.id === cid);
                    const label = assoc
                      ? assoc.name || assoc.alias || cid.toUpperCase()
                      : cid.toUpperCase();
                    return (
                      <span
                        key={cid}
                        className="font-ev-mono text-[10px] px-2 py-0.5 rounded"
                        style={{
                          background: "rgba(0,229,255,0.1)",
                          color: "#00e5ff",
                          border: "1px solid rgba(0,229,255,0.25)",
                        }}
                      >
                        {label}
                      </span>
                    );
                  })
                ) : (
                  <span
                    className="font-ev-mono text-[10px]"
                    style={{ color: "#6a8099" }}
                  >
                    No confirmed associates
                  </span>
                )}
              </div>
            </div>
            {suspect.lastSeen && (
              <div className="flex items-center gap-1.5">
                <Clock size={10} style={{ color: "#6a8099" }} />
                <span
                  className="font-ev-mono text-[10px]"
                  style={{ color: "#6a8099" }}
                >
                  Last seen:{" "}
                  <span style={{ color: "#e8edf5" }}>{suspect.lastSeen}</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Contradictions */}
        {contradictions.length > 0 && (
          <div>
            <p
              className="font-ev-mono text-[9px] uppercase tracking-widest mb-2"
              style={{ color: "#6a8099" }}
            >
              Detected Contradictions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {contradictions.map((c, i) => (
                <motion.span
                  key={c}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="font-ev-mono text-[10px] px-2 py-1 rounded flex items-center gap-1"
                  style={{
                    background: "rgba(255,59,107,0.12)",
                    color: "#ff3b6b",
                    border: "1px solid rgba(255,59,107,0.3)",
                  }}
                >
                  <AlertTriangle size={9} />
                  {c}
                </motion.span>
              ))}
            </div>
          </div>
        )}

        {/* Anomaly */}
        <div
          className="p-3 rounded-lg"
          style={{
            background: "rgba(0,0,0,0.3)",
            border: `1px solid ${cfg.color}18`,
          }}
        >
          <p
            className="font-ev-mono text-[9px] uppercase tracking-widest mb-1"
            style={{ color: "#6a8099" }}
          >
            Anomaly Analysis
          </p>
          <p
            className="font-ev-mono text-[11px] leading-relaxed"
            style={{ color: "#e8edf5" }}
          >
            {anomaly}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Score Row ────────────────────────────────────────────────────────────────

function SuspectRow({
  suspect,
  rank,
  delay,
  showDelta,
  allSuspects,
}: {
  suspect: Suspect;
  rank: number;
  delay: number;
  showDelta: boolean;
  allSuspects: Suspect[];
}) {
  const [expanded, setExpanded] = useState(false);
  const cfg = RISK_CONFIG[suspect.riskLevel];
  const prev = PREV_SCORES[suspect.id] ?? suspect.suspicionScore;

  return (
    <motion.div
      data-ocid={`suspicion.item.${rank}`}
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: delay * 0.08, ease: "easeOut" }}
      className="rounded-xl overflow-hidden"
      style={{
        background: expanded
          ? `linear-gradient(135deg, ${cfg.bg}, rgba(3,5,8,0.6))`
          : "rgba(12,20,32,0.7)",
        border: `1px solid ${expanded ? cfg.border : "rgba(255,255,255,0.07)"}`,
        boxShadow: expanded ? `0 0 24px ${cfg.color}15` : "none",
        transition: "background 0.3s, border-color 0.3s, box-shadow 0.3s",
      }}
    >
      {/* Main row */}
      <button
        type="button"
        data-ocid={`suspicion.toggle.${rank}`}
        className="w-full text-left p-4 group"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-3">
          {/* Rank */}
          <span
            className="font-ev-mono text-base w-7 shrink-0 text-center tabular-nums"
            style={{ color: cfg.color, textShadow: `0 0 8px ${cfg.color}60` }}
          >
            {String(rank).padStart(2, "0")}
          </span>

          {/* Name + alias + role */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center flex-wrap gap-2 mb-0.5">
              <span
                className="font-ev-heading tracking-wider text-sm"
                style={{ color: "#e8edf5" }}
              >
                {suspect.name}
              </span>
              {suspect.alias && (
                <span
                  className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded tracking-widest"
                  style={{
                    background: `${cfg.color}18`,
                    color: cfg.color,
                    border: `1px solid ${cfg.color}30`,
                  }}
                >
                  {suspect.alias}
                </span>
              )}
              {showDelta && (
                <DeltaBadge current={suspect.suspicionScore} prev={prev} />
              )}
            </div>
            <p
              className="font-ev-mono text-[10px]"
              style={{ color: "#6a8099" }}
            >
              {suspect.role}
            </p>
          </div>

          {/* Alert count */}
          <div className="shrink-0 flex items-center gap-1.5 mr-2">
            <span
              className="font-ev-mono text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1"
              style={{
                background: "rgba(240,180,0,0.1)",
                color: "#f0b400",
                border: "1px solid rgba(240,180,0,0.25)",
              }}
            >
              <AlertTriangle size={9} />
              {suspect.mentions}
            </span>
          </div>

          {/* Risk badge */}
          <div className="shrink-0">
            <RiskBadge level={suspect.riskLevel} />
          </div>

          {/* Score */}
          <div className="shrink-0 w-12 text-right">
            <span
              className="font-ev-heading text-xl tabular-nums"
              style={{
                color: cfg.color,
                textShadow: `0 0 10px ${cfg.color}70`,
              }}
            >
              {suspect.suspicionScore}
              <span
                className="text-xs font-ev-mono"
                style={{ color: `${cfg.color}80` }}
              >
                %
              </span>
            </span>
          </div>

          {/* Chevron */}
          <motion.div
            animate={{ rotate: expanded ? 180 : 0 }}
            transition={{ duration: 0.25 }}
            className="shrink-0 ml-1"
          >
            <ChevronDown size={14} style={{ color: "#6a8099" }} />
          </motion.div>
        </div>

        {/* Bar */}
        <div className="mt-3 pl-10">
          <AnimatedBar
            score={suspect.suspicionScore}
            delay={delay * 0.08 + 0.2}
          />
          <div className="flex justify-between mt-1">
            <span
              className="font-ev-mono text-[9px]"
              style={{ color: "#6a8099" }}
            >
              <Users size={8} className="inline mr-1" />
              {suspect.connections.length} connections · {suspect.mentions}{" "}
              mentions
            </span>
          </div>
        </div>
      </button>

      {/* Accordion */}
      <div className="px-4 pb-0">
        <AnimatePresence>
          {expanded && (
            <AccordionDetail suspect={suspect} allSuspects={allSuspects} />
          )}
        </AnimatePresence>
      </div>
      {expanded && <div className="h-4" />}
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function SuspicionScoresTab() {
  const { activeCase } = useCaseContext();
  const suspects = activeCase?.analysisResults?.suspects ?? [];

  const [sortMode, setSortMode] = useState<SortMode>("score");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [sortOpen, setSortOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = suspects.filter((s) => {
    if (filterMode === "critical") return s.riskLevel === "CRITICAL";
    if (filterMode === "high-risk")
      return s.riskLevel === "CRITICAL" || s.riskLevel === "HIGH";
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "score") return b.suspicionScore - a.suspicionScore;
    if (sortMode === "risk")
      return RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel];
    return b.mentions - a.mentions;
  });

  const criticalCount = suspects.filter(
    (s) => s.riskLevel === "CRITICAL",
  ).length;
  const highCount = suspects.filter((s) => s.riskLevel === "HIGH").length;
  const showDelta = suspects.length > 0;

  const SORT_LABELS: Record<SortMode, string> = {
    score: "By Score",
    risk: "By Risk",
    alerts: "By Alerts",
  };

  return (
    <motion.div
      data-ocid="suspicion.panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col h-full"
    >
      {suspects.length === 0 ? (
        <div
          data-ocid="suspicion.empty_state"
          className="flex-1 flex flex-col items-center justify-center gap-3 py-20"
        >
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(0,229,255,0.08)",
              border: "1px solid rgba(0,229,255,0.2)",
            }}
          >
            <Users size={20} style={{ color: "#00e5ff" }} />
          </div>
          <p className="font-ev-mono text-sm" style={{ color: "#6a8099" }}>
            Run AI analysis to compute suspicion scores
          </p>
        </div>
      ) : (
        <>
          {/* Summary header */}
          <div
            data-ocid="suspicion.summary"
            className="px-4 pt-4 pb-3 border-b flex items-center justify-between flex-wrap gap-3"
            style={{ borderColor: "rgba(255,255,255,0.06)" }}
          >
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span
                  className="font-ev-mono text-[10px] uppercase tracking-widest"
                  style={{ color: "#6a8099" }}
                >
                  Subjects
                </span>
                <span
                  className="font-ev-heading text-lg"
                  style={{ color: "#e8edf5" }}
                >
                  {suspects.length}
                </span>
              </div>
              <div
                className="w-px h-4"
                style={{ background: "rgba(255,255,255,0.1)" }}
              />
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: "#ff3b6b",
                    boxShadow: "0 0 6px #ff3b6b",
                  }}
                />
                <span
                  className="font-ev-mono text-[10px]"
                  style={{ color: "#ff3b6b" }}
                >
                  {criticalCount} CRITICAL
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#f0b400" }}
                />
                <span
                  className="font-ev-mono text-[10px]"
                  style={{ color: "#f0b400" }}
                >
                  {highCount} HIGH RISK
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              {/* Filter chips */}
              <div className="flex items-center gap-1">
                {(["all", "high-risk", "critical"] as FilterMode[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-ocid={`suspicion.filter.${f}`}
                    className="font-ev-mono text-[9px] uppercase tracking-widest px-2 py-1 rounded transition-all duration-200"
                    style={{
                      color: filterMode === f ? "#030508" : "#6a8099",
                      background:
                        filterMode === f
                          ? f === "critical"
                            ? "#ff3b6b"
                            : f === "high-risk"
                              ? "#f0b400"
                              : "#00e5ff"
                          : "rgba(255,255,255,0.05)",
                      border: `1px solid ${filterMode === f ? "transparent" : "rgba(255,255,255,0.1)"}`,
                    }}
                    onClick={() => setFilterMode(f)}
                  >
                    {f === "all"
                      ? "ALL"
                      : f === "high-risk"
                        ? "HIGH"
                        : "CRITICAL"}
                  </button>
                ))}
              </div>

              {/* Sort dropdown */}
              <div ref={dropRef} className="relative">
                <button
                  type="button"
                  data-ocid="suspicion.sort_button"
                  className="font-ev-mono text-[9px] uppercase tracking-widest px-2.5 py-1 rounded flex items-center gap-1.5 transition-all duration-200"
                  style={{
                    color: "#00e5ff",
                    background: sortOpen
                      ? "rgba(0,229,255,0.12)"
                      : "rgba(0,229,255,0.06)",
                    border: "1px solid rgba(0,229,255,0.25)",
                  }}
                  onClick={() => setSortOpen((v) => !v)}
                >
                  <Filter size={9} />
                  {SORT_LABELS[sortMode]}
                  <ChevronDown
                    size={9}
                    style={{
                      transform: sortOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s",
                    }}
                  />
                </button>
                <AnimatePresence>
                  {sortOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-8 z-50 rounded-lg overflow-hidden py-1 min-w-[120px]"
                      style={{
                        background: "#0c1420",
                        border: "1px solid rgba(0,229,255,0.2)",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
                      }}
                    >
                      {(["score", "risk", "alerts"] as SortMode[]).map((s) => (
                        <button
                          key={s}
                          type="button"
                          data-ocid={`suspicion.sort.${s}`}
                          className="w-full text-left px-3 py-2 font-ev-mono text-[10px] uppercase tracking-widest transition-colors duration-150"
                          style={{
                            color: sortMode === s ? "#00e5ff" : "#6a8099",
                            background:
                              sortMode === s
                                ? "rgba(0,229,255,0.08)"
                                : "transparent",
                          }}
                          onClick={() => {
                            setSortMode(s);
                            setSortOpen(false);
                          }}
                        >
                          {SORT_LABELS[s]}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Score list */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-2.5 scrollbar-thin"
            style={{ scrollbarColor: "rgba(0,229,255,0.2) transparent" }}
          >
            {sorted.length === 0 ? (
              <div className="py-10 text-center">
                <p
                  className="font-ev-mono text-[11px]"
                  style={{ color: "#6a8099" }}
                >
                  No suspects match this filter
                </p>
              </div>
            ) : (
              sorted.map((suspect, i) => (
                <SuspectRow
                  key={suspect.id}
                  suspect={suspect}
                  rank={i + 1}
                  delay={i}
                  showDelta={showDelta}
                  allSuspects={suspects}
                />
              ))
            )}

            {/* Footer sentinel */}
            <div className="pt-4 pb-2 text-center">
              <p
                className="font-ev-mono text-[9px] uppercase tracking-[0.2em]"
                style={{ color: "rgba(106,128,153,0.4)" }}
              >
                ◆ END OF RISK ASSESSMENT ◆
              </p>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
