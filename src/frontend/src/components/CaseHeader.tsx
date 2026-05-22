import { Calendar, ChevronDown, Hash, Menu } from "lucide-react";
import { motion } from "motion/react";
import { useCaseContext } from "../context/CaseContext";
import type { CaseStatus } from "../types";

const STATUS_OPTIONS: CaseStatus[] = [
  "ACTIVE",
  "PENDING",
  "CLOSED",
  "ARCHIVED",
];

const STATUS_STYLE: Record<
  CaseStatus,
  { color: string; bg: string; border: string }
> = {
  ACTIVE: {
    color: "#00e5ff",
    bg: "rgba(0,229,255,0.1)",
    border: "rgba(0,229,255,0.3)",
  },
  PENDING: {
    color: "#f0b400",
    bg: "rgba(240,180,0,0.1)",
    border: "rgba(240,180,0,0.3)",
  },
  CLOSED: {
    color: "#6a8099",
    bg: "rgba(106,128,153,0.1)",
    border: "rgba(106,128,153,0.3)",
  },
  ARCHIVED: {
    color: "#6a8099",
    bg: "rgba(106,128,153,0.1)",
    border: "rgba(106,128,153,0.3)",
  },
};

const CLASS_STYLE: Record<
  string,
  { color: string; bg: string; border: string; glow: string }
> = {
  CONFIDENTIAL: {
    color: "#f0b400",
    bg: "rgba(240,180,0,0.1)",
    border: "rgba(240,180,0,0.35)",
    glow: "0 0 12px rgba(240,180,0,0.3)",
  },
  SECRET: {
    color: "#ff3b6b",
    bg: "rgba(255,59,107,0.1)",
    border: "rgba(255,59,107,0.35)",
    glow: "0 0 12px rgba(255,59,107,0.3)",
  },
  "TOP SECRET": {
    color: "#ff3b6b",
    bg: "rgba(255,59,107,0.12)",
    border: "rgba(255,59,107,0.4)",
    glow: "0 0 18px rgba(255,59,107,0.4)",
  },
};

export function CaseHeader() {
  const { state, activeCase, dispatch } = useCaseContext();
  if (!activeCase) {
    return (
      <div className="case-header">
        <button
          type="button"
          data-ocid="header.sidebar_toggle"
          onClick={() => dispatch({ type: "TOGGLE_SIDEBAR" })}
          className="p-1.5 rounded transition-smooth hover:bg-[rgba(255,255,255,0.05)]"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" style={{ color: "#6a8099" }} />
        </button>
        <span className="font-ev-mono text-sm" style={{ color: "#6a8099" }}>
          No case selected
        </span>
      </div>
    );
  }
  const classStyle = CLASS_STYLE[activeCase.classification];
  const statusStyle = STATUS_STYLE[activeCase.status];
  return (
    <motion.div
      className="case-header"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      key={activeCase.id}
    >
      {!state.sidebarOpen && (
        <button
          type="button"
          data-ocid="header.sidebar_toggle"
          onClick={() => dispatch({ type: "SET_SIDEBAR", open: true })}
          className="p-1.5 rounded transition-smooth hover:bg-[rgba(255,255,255,0.05)] mr-1"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" style={{ color: "#6a8099" }} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h2
          className="font-ev-heading text-lg tracking-widest truncate"
          style={{ color: "#e8edf5", lineHeight: 1.2 }}
        >
          {activeCase.name.toUpperCase()}
        </h2>
        <div className="flex items-center gap-3 mt-0.5">
          <span
            className="font-ev-mono text-[11px] flex items-center gap-1"
            style={{ color: "#6a8099" }}
          >
            <Hash className="w-3 h-3" />
            {activeCase.id}
          </span>
          <span
            className="font-ev-mono text-[11px] flex items-center gap-1"
            style={{ color: "#6a8099" }}
          >
            <Calendar className="w-3 h-3" />
            {activeCase.createdAt.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
      <motion.div
        className="shrink-0 px-3 py-1.5 rounded"
        style={{
          color: classStyle.color,
          background: classStyle.bg,
          border: `1px solid ${classStyle.border}`,
          boxShadow: classStyle.glow,
          fontSize: "10px",
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
        animate={{
          boxShadow: [
            classStyle.glow,
            classStyle.glow.replace(/0\.3\)/, "0.6)").replace(/0\.4\)/, "0.8)"),
            classStyle.glow,
          ],
        }}
        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
      >
        ⬡ {activeCase.classification}
      </motion.div>
      <div className="relative shrink-0">
        <select
          data-ocid="header.status_select"
          aria-label="Case Status"
          value={activeCase.status}
          onChange={(e) =>
            dispatch({
              type: "UPDATE_CASE_STATUS",
              id: activeCase.id,
              status: e.target.value as CaseStatus,
            })
          }
          className="appearance-none cursor-pointer font-ev-mono text-[11px] pl-3 pr-6 py-1.5 rounded outline-none"
          style={{
            color: statusStyle.color,
            background: statusStyle.bg,
            border: `1px solid ${statusStyle.border}`,
          }}
        >
          {STATUS_OPTIONS.map((s) => (
            <option
              key={s}
              value={s}
              style={{ background: "#0c1420", color: "#e8edf5" }}
            >
              {s}
            </option>
          ))}
        </select>
        <ChevronDown
          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none"
          style={{ color: statusStyle.color }}
        />
      </div>
    </motion.div>
  );
}
