import { ChevronLeft, PlusCircle, Search, Shield, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { Case } from "../types";

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#00e5ff",
  PENDING: "#f0b400",
  CLOSED: "#6a8099",
  ARCHIVED: "#6a8099",
};

const CLASS_COLORS: Record<string, string> = {
  CONFIDENTIAL: "#f0b400",
  SECRET: "#ff3b6b",
  "TOP SECRET": "#ff3b6b",
};

function CaseItem({
  cas,
  isActive,
  onClick,
}: { cas: Case; isActive: boolean; onClick: () => void }) {
  const suspectCount = cas.analysisResults?.suspects.length ?? 0;
  return (
    <motion.div
      data-ocid="sidebar.case_item"
      layout
      onClick={onClick}
      className={`cursor-pointer px-4 py-3 border-l-2 transition-smooth relative overflow-hidden ${
        isActive
          ? "border-l-[#00e5ff] bg-[rgba(0,229,255,0.08)]"
          : "border-l-transparent hover:border-l-[rgba(0,229,255,0.3)] hover:bg-[rgba(255,255,255,0.02)]"
      }`}
      whileHover={{ x: isActive ? 0 : 2 }}
    >
      {isActive && (
        <motion.div
          layoutId="active-case-bg"
          className="absolute inset-0 bg-[rgba(0,229,255,0.04)] pointer-events-none"
        />
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className="font-ev-heading text-[13px] tracking-wider truncate"
            style={{ color: isActive ? "#00e5ff" : "#e8edf5" }}
          >
            {cas.name.toUpperCase()}
          </p>
          <p
            className="font-ev-mono text-[11px] mt-0.5"
            style={{ color: "#6a8099" }}
          >
            {cas.id}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: STATUS_COLORS[cas.status] }}
            >
              {cas.status}
            </span>
            {suspectCount > 0 && (
              <span className="text-[10px]" style={{ color: "#6a8099" }}>
                · {suspectCount} suspects
              </span>
            )}
          </div>
        </div>
        <span
          className="text-[9px] font-bold uppercase tracking-wider mt-0.5 shrink-0 px-1.5 py-0.5 rounded"
          style={{
            color: CLASS_COLORS[cas.classification] || "#6a8099",
            background: `${CLASS_COLORS[cas.classification] || "#6a8099"}18`,
            border: `1px solid ${CLASS_COLORS[cas.classification] || "#6a8099"}30`,
          }}
        >
          {cas.classification === "TOP SECRET" ? "TS" : cas.classification[0]}
        </span>
      </div>
    </motion.div>
  );
}

export function Sidebar() {
  const { state, dispatch } = useCaseContext();
  const [search, setSearch] = useState("");
  const filtered = state.cases.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <motion.aside
      className="flex flex-col h-screen sticky top-0 shrink-0 overflow-hidden"
      style={{
        background: "#030508",
        borderRight: "1px solid rgba(0,229,255,0.15)",
      }}
      animate={{ width: state.sidebarOpen ? 280 : 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div style={{ width: 280 }} className="flex flex-col h-full">
        <div
          className="px-5 py-4"
          style={{ borderBottom: "1px solid rgba(0,229,255,0.12)" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Shield className="w-6 h-6" style={{ color: "#00e5ff" }} />
                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#00e5ff] animate-glow-pulse" />
              </div>
              <div>
                <h1
                  className="font-ev-heading text-xl tracking-widest text-glow-cyan"
                  style={{ color: "#00e5ff" }}
                >
                  EVIDENCE
                </h1>
                <p
                  className="text-[9px] tracking-[0.25em] uppercase"
                  style={{ color: "#6a8099" }}
                >
                  AI Forensic Intelligence
                </p>
              </div>
            </div>
            <button
              type="button"
              data-ocid="sidebar.close_button"
              onClick={() => dispatch({ type: "SET_SIDEBAR", open: false })}
              className="p-1 rounded transition-smooth hover:bg-[rgba(255,255,255,0.05)]"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4" style={{ color: "#6a8099" }} />
            </button>
          </div>
          <div className="flex items-center gap-1.5 mt-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] animate-glow-pulse" />
            <span
              className="font-ev-mono text-[10px]"
              style={{ color: "#00e5ff" }}
            >
              SYSTEM ONLINE
            </span>
            <span
              className="ml-auto font-ev-mono text-[10px]"
              style={{ color: "#6a8099" }}
            >
              {state.cases.length} CASES
            </span>
          </div>
        </div>

        <div
          className="px-4 py-3"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
        >
          <div className="relative">
            <Search
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
              style={{ color: "#6a8099" }}
            />
            <input
              data-ocid="sidebar.search_input"
              type="text"
              placeholder="Search cases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-[12px] rounded font-ev-mono outline-none"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(0,229,255,0.15)",
                color: "#e8edf5",
              }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-widest"
              style={{ color: "#6a8099" }}
            >
              Active Investigations
            </span>
          </div>
          <AnimatePresence initial={false}>
            {filtered.map((cas) => (
              <motion.div
                key={cas.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <CaseItem
                  cas={cas}
                  isActive={state.activeCaseId === cas.id}
                  onClick={() => dispatch({ type: "SELECT_CASE", id: cas.id })}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          {filtered.length === 0 && (
            <p
              className="px-4 py-6 text-center text-[12px]"
              style={{ color: "#6a8099" }}
            >
              No cases match your search.
            </p>
          )}
        </div>

        <div
          className="p-4"
          style={{ borderTop: "1px solid rgba(0,229,255,0.12)" }}
        >
          <button
            type="button"
            data-ocid="sidebar.create_case_button"
            onClick={() => dispatch({ type: "SHOW_CREATE_MODAL", show: true })}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded transition-smooth"
            style={{
              background: "rgba(0,229,255,0.08)",
              border: "1px solid rgba(0,229,255,0.3)",
              color: "#00e5ff",
            }}
          >
            <PlusCircle className="w-4 h-4" />
            <span className="font-ev-heading tracking-widest text-sm">
              NEW CASE
            </span>
          </button>
          <div className="mt-2 flex items-center gap-1.5 justify-center">
            <Zap className="w-3 h-3" style={{ color: "#6a8099" }} />
            <span
              className="font-ev-mono text-[10px]"
              style={{ color: "#6a8099" }}
            >
              EVD PLATFORM v4.7.2
            </span>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
