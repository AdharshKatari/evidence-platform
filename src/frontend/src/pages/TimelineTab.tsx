import {
  Activity,
  AlertTriangle,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Filter,
  MessageSquare,
  Shield,
  Tag,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { TimelineEvent } from "../types";

// ─── Filter types ───────────────────────────────────────────────────────────
type FilterType =
  | "ALL"
  | "CONTRADICTIONS"
  | "COMMUNICATIONS"
  | "SURVEILLANCE"
  | "ANOMALIES";

const FILTERS: { id: FilterType; label: string }[] = [
  { id: "ALL", label: "ALL" },
  { id: "CONTRADICTIONS", label: "CONTRADICTIONS" },
  { id: "COMMUNICATIONS", label: "COMMUNICATIONS" },
  { id: "SURVEILLANCE", label: "SURVEILLANCE" },
  { id: "ANOMALIES", label: "ANOMALIES" },
];

// ─── Derived event classification ────────────────────────────────────────────
type EventClass = "document" | "cctv" | "comms" | "anomaly" | "witness";

function classifyEvent(event: TimelineEvent): EventClass {
  const t = `${event.title.toLowerCase()} ${event.description.toLowerCase()}`;
  if (
    t.includes("cctv") ||
    t.includes("surveillance") ||
    t.includes("footage") ||
    t.includes("vehicle") ||
    t.includes("spotted")
  )
    return "cctv";
  if (
    t.includes("comms") ||
    t.includes("channel") ||
    t.includes("signal") ||
    t.includes("message") ||
    t.includes("contact established") ||
    t.includes("resurface") ||
    t.includes("burner")
  )
    return "comms";
  if (
    t.includes("anomal") ||
    t.includes("dark") ||
    t.includes("blackout") ||
    t.includes("vpn") ||
    t.includes("critical")
  )
    return "anomaly";
  if (t.includes("witness") || t.includes("testimony")) return "witness";
  return "document";
}

function matchesFilter(event: TimelineEvent, filter: FilterType): boolean {
  if (filter === "ALL") return true;
  if (filter === "CONTRADICTIONS") return event.isContradiction;
  const cls = classifyEvent(event);
  if (filter === "COMMUNICATIONS") return cls === "comms";
  if (filter === "SURVEILLANCE") return cls === "cctv";
  if (filter === "ANOMALIES") return cls === "anomaly";
  return true;
}

// ─── Icon per event class ─────────────────────────────────────────────────────
function EventIcon({
  cls,
  isContradiction,
}: { cls: EventClass; isContradiction: boolean }) {
  const color = isContradiction ? "#ff3b6b" : "#00e5ff";
  const iconProps = { style: { color }, className: "w-4 h-4" };
  if (cls === "cctv") return <Camera {...iconProps} />;
  if (cls === "comms") return <MessageSquare {...iconProps} />;
  if (cls === "anomaly") return <Activity {...iconProps} />;
  if (cls === "witness") return <User {...iconProps} />;
  return <FileText {...iconProps} />;
}

// ─── Entity pill styles ───────────────────────────────────────────────────────
const ENTITY_COLOR: Record<string, string> = {
  PERSON: "#00e5ff",
  LOCATION: "#f0b400",
  TIME: "#ff3b6b",
  CONTACT: "#4caf50",
  ORGANIZATION: "#a78bfa",
  VEHICLE: "#fb923c",
};

// ─── Fake evidence ref badge ──────────────────────────────────────────────────
const EVIDENCE_LABELS: Record<string, string[]> = {
  e1: ["SIGNAL_LOG_001.txt"],
  e2: ["FINANCIAL_TRANSFER_7741.pdf", "NEXVIRA_RECORDS.xlsx"],
  e3: ["CCTV_BRAUNAU_0110.mp4", "PHONE_RECORDS_SOKOLOV.pdf"],
  e4: ["ENCRYPTED_ARCHIVE.7z", "LAPTOP_FORENSICS.pdf"],
  e5: ["VPN_SESSION_LOG.csv"],
  e6: ["BORDER_CHECKPOINT_CAM.mp4", "VEHICLE_REGISTRY_KH8821.pdf"],
  e7: ["BURNER_INTERCEPT_0117.wav", "PRAGUE_CCTV_GHOST.mp4"],
  e8: ["FINAL_SIGNAL_TRACE.txt", "AI_THREAT_ASSESSMENT.pdf"],
};

// ─── Individual timeline card ─────────────────────────────────────────────────
function TimelineCard({
  event,
  index,
  entities,
}: {
  event: TimelineEvent;
  index: number;
  entities: Array<{ id: string; text: string; type: string }>;
}) {
  const [expanded, setExpanded] = useState(false);
  const cls = classifyEvent(event);
  const evidenceRefs = EVIDENCE_LABELS[event.id] ?? [];
  const relatedEntities = entities.filter((e) =>
    event.entityIds.includes(e.id),
  );

  const cardBorderColor = event.isContradiction
    ? "rgba(255,59,107,0.4)"
    : "rgba(0,229,255,0.12)";
  const cardBg = event.isContradiction
    ? "rgba(255,59,107,0.05)"
    : "rgba(12,20,32,0.7)";
  const dotColor = event.isContradiction ? "#ff3b6b" : "#00e5ff";
  const dotGlow = event.isContradiction
    ? "rgba(255,59,107,0.7)"
    : "rgba(0,229,255,0.7)";

  return (
    <motion.div
      data-ocid={`timeline.item.${index + 1}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
      className="flex gap-0"
    >
      {/* Left: timestamp + connector */}
      <div className="flex flex-col items-center" style={{ width: 80 }}>
        <div className="text-right pr-3 pt-1" style={{ minWidth: 72 }}>
          <span
            className="block font-ev-mono text-[10px] leading-tight"
            style={{ color: "#6a8099", letterSpacing: "0.05em" }}
          >
            {event.timestamp.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <span
            className="block font-ev-mono text-[9px] leading-tight"
            style={{ color: "rgba(106,128,153,0.6)" }}
          >
            {event.timestamp.toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
            })}
          </span>
        </div>
      </div>

      {/* Center: dot */}
      <div
        className="flex flex-col items-center shrink-0"
        style={{ width: 20 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            delay: index * 0.1 + 0.15,
            type: "spring",
            stiffness: 300,
          }}
          className="w-3 h-3 rounded-full border-2 mt-2 shrink-0 relative z-10"
          style={{
            background: event.isContradiction
              ? "rgba(255,59,107,0.25)"
              : "rgba(0,229,255,0.25)",
            borderColor: dotColor,
            boxShadow: `0 0 10px ${dotGlow}, 0 0 20px ${dotGlow.replace("0.7", "0.3")}`,
          }}
        />
      </div>

      {/* Right: card */}
      <div className="flex-1 min-w-0 pb-6 pl-3">
        <motion.div
          onClick={() => setExpanded(!expanded)}
          whileHover={{
            scale: 1.005,
            borderColor: event.isContradiction
              ? "rgba(255,59,107,0.6)"
              : "rgba(0,229,255,0.3)",
          }}
          transition={{ duration: 0.2 }}
          className="rounded-lg cursor-pointer"
          style={{
            background: cardBg,
            border: `1px solid ${cardBorderColor}`,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
        >
          {/* Card header */}
          <div className="flex items-start gap-3 p-3">
            {/* Icon badge */}
            <div
              className="w-7 h-7 rounded flex items-center justify-center shrink-0 mt-0.5"
              style={{
                background: event.isContradiction
                  ? "rgba(255,59,107,0.12)"
                  : "rgba(0,229,255,0.08)",
                border: `1px solid ${event.isContradiction ? "rgba(255,59,107,0.3)" : "rgba(0,229,255,0.2)"}`,
              }}
            >
              <EventIcon cls={cls} isContradiction={event.isContradiction} />
            </div>

            {/* Title + description */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className="font-ev-heading tracking-wider text-sm"
                  style={{
                    color: event.isContradiction ? "#ff3b6b" : "#e8edf5",
                  }}
                >
                  {event.title}
                </span>
                {event.isContradiction && (
                  <span
                    className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded uppercase tracking-widest"
                    style={{
                      background: "rgba(255,59,107,0.15)",
                      border: "1px solid rgba(255,59,107,0.4)",
                      color: "#ff3b6b",
                    }}
                  >
                    CONTRADICTION
                  </span>
                )}
              </div>
              <p
                className="font-ev-mono text-[11px] leading-relaxed"
                style={{ color: "#6a8099" }}
              >
                {event.description}
              </p>
            </div>

            {/* Expand toggle */}
            <button
              type="button"
              data-ocid={`timeline.toggle.${index + 1}`}
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
              className="shrink-0 p-1 rounded transition-colors"
              style={{ color: "#6a8099" }}
              aria-label={expanded ? "Collapse event" : "Expand event"}
            >
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          {/* Contradiction alert inline */}
          {event.isContradiction && event.contradictionNote && (
            <div className="mx-3 mb-3">
              <div
                className="flex gap-2 p-2.5 rounded"
                style={{
                  background: "rgba(255,59,107,0.08)",
                  border: "1px solid rgba(255,59,107,0.25)",
                }}
              >
                <AlertTriangle
                  className="w-3.5 h-3.5 shrink-0 mt-0.5"
                  style={{ color: "#ff3b6b" }}
                />
                <p
                  className="font-ev-mono text-[10px] leading-relaxed"
                  style={{ color: "rgba(255,59,107,0.85)" }}
                >
                  {event.contradictionNote}
                </p>
              </div>
            </div>
          )}

          {/* Evidence ref badges (always visible) */}
          {evidenceRefs.length > 0 && (
            <div className="flex flex-wrap gap-1.5 px-3 pb-2.5">
              {evidenceRefs.map((ref) => (
                <span
                  key={ref}
                  className="flex items-center gap-1 font-ev-mono text-[9px] px-1.5 py-0.5 rounded"
                  style={{
                    background: "rgba(240,180,0,0.07)",
                    border: "1px solid rgba(240,180,0,0.2)",
                    color: "#f0b400",
                  }}
                >
                  <Tag className="w-2.5 h-2.5" />
                  {ref}
                </span>
              ))}
            </div>
          )}

          {/* ── Expanded details panel ── */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div
                  className="mx-3 mb-3 rounded p-3 space-y-3"
                  style={{
                    background: "rgba(3,5,8,0.6)",
                    border: "1px solid rgba(0,229,255,0.08)",
                  }}
                >
                  {/* Full description */}
                  <div>
                    <span
                      className="font-ev-mono text-[9px] uppercase tracking-widest"
                      style={{ color: "#00e5ff" }}
                    >
                      FULL DESCRIPTION
                    </span>
                    <p
                      className="font-ev-mono text-[11px] leading-relaxed mt-1"
                      style={{ color: "#e8edf5" }}
                    >
                      {event.description}
                    </p>
                  </div>

                  {/* Associated entities */}
                  {relatedEntities.length > 0 && (
                    <div>
                      <span
                        className="font-ev-mono text-[9px] uppercase tracking-widest"
                        style={{ color: "#00e5ff" }}
                      >
                        ASSOCIATED ENTITIES
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {relatedEntities.map((ent) => (
                          <span
                            key={ent.id}
                            className="flex items-center gap-1 font-ev-mono text-[9px] px-2 py-0.5 rounded"
                            style={{
                              background: `${ENTITY_COLOR[ent.type] ?? "#00e5ff"}12`,
                              border: `1px solid ${ENTITY_COLOR[ent.type] ?? "#00e5ff"}40`,
                              color: ENTITY_COLOR[ent.type] ?? "#00e5ff",
                            }}
                          >
                            <Shield className="w-2.5 h-2.5" />
                            <span
                              style={{
                                color: "rgba(106,128,153,0.7)",
                                marginRight: 2,
                              }}
                            >
                              {ent.type}
                            </span>
                            {ent.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evidence references clickable */}
                  {evidenceRefs.length > 0 && (
                    <div>
                      <span
                        className="font-ev-mono text-[9px] uppercase tracking-widest"
                        style={{ color: "#00e5ff" }}
                      >
                        EVIDENCE REFERENCES
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {evidenceRefs.map((ref) => (
                          <button
                            type="button"
                            key={ref}
                            className="flex items-center gap-1 font-ev-mono text-[9px] px-2 py-0.5 rounded transition-all"
                            style={{
                              background: "rgba(240,180,0,0.08)",
                              border: "1px solid rgba(240,180,0,0.25)",
                              color: "#f0b400",
                            }}
                            onMouseEnter={(e) => {
                              (
                                e.currentTarget as HTMLButtonElement
                              ).style.background = "rgba(240,180,0,0.16)";
                            }}
                            onMouseLeave={(e) => {
                              (
                                e.currentTarget as HTMLButtonElement
                              ).style.background = "rgba(240,180,0,0.08)";
                            }}
                          >
                            <FileText className="w-2.5 h-2.5" />
                            {ref}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Timestamp detail */}
                  <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3" style={{ color: "#6a8099" }} />
                    <span
                      className="font-ev-mono text-[10px]"
                      style={{ color: "#6a8099" }}
                    >
                      {event.timestamp.toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}{" "}
                      UTC
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
}

// ─── Main TimelineTab ─────────────────────────────────────────────────────────
export function TimelineTab() {
  const { activeCase } = useCaseContext();
  const [activeFilter, setActiveFilter] = useState<FilterType>("ALL");

  const allEvents = useMemo(
    () =>
      (activeCase?.analysisResults?.timeline ?? [])
        .slice()
        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()),
    [activeCase],
  );

  const filteredEvents = useMemo(
    () => allEvents.filter((e) => matchesFilter(e, activeFilter)),
    [allEvents, activeFilter],
  );

  const entities = activeCase?.analysisResults?.entities ?? [];

  // Counts for filter chips
  const counts: Record<FilterType, number> = useMemo(
    () => ({
      ALL: allEvents.length,
      CONTRADICTIONS: allEvents.filter((e) => e.isContradiction).length,
      COMMUNICATIONS: allEvents.filter((e) => classifyEvent(e) === "comms")
        .length,
      SURVEILLANCE: allEvents.filter((e) => classifyEvent(e) === "cctv").length,
      ANOMALIES: allEvents.filter((e) => classifyEvent(e) === "anomaly").length,
    }),
    [allEvents],
  );

  return (
    <motion.div
      data-ocid="timeline.panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-full"
    >
      {/* Filter bar */}
      <div
        className="flex items-center gap-2 px-5 py-3 flex-wrap shrink-0"
        style={{
          background: "rgba(3,5,8,0.6)",
          borderBottom: "1px solid rgba(0,229,255,0.08)",
          backdropFilter: "blur(8px)",
        }}
      >
        <Filter className="w-3.5 h-3.5 shrink-0" style={{ color: "#6a8099" }} />
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            data-ocid={`timeline.filter.${f.id.toLowerCase()}`}
            onClick={() => setActiveFilter(f.id)}
            className="font-ev-mono text-[9px] px-2.5 py-1 rounded uppercase tracking-widest transition-all"
            style={{
              background:
                activeFilter === f.id
                  ? "rgba(0,229,255,0.12)"
                  : "rgba(12,20,32,0.6)",
              border:
                activeFilter === f.id
                  ? "1px solid rgba(0,229,255,0.5)"
                  : "1px solid rgba(0,229,255,0.1)",
              color: activeFilter === f.id ? "#00e5ff" : "#6a8099",
              boxShadow:
                activeFilter === f.id
                  ? "0 0 12px rgba(0,229,255,0.15)"
                  : "none",
            }}
          >
            {f.label}
            {counts[f.id] > 0 && (
              <span
                className="ml-1.5 px-1 rounded text-[8px]"
                style={{
                  background:
                    activeFilter === f.id
                      ? "rgba(0,229,255,0.2)"
                      : "rgba(106,128,153,0.2)",
                  color: activeFilter === f.id ? "#00e5ff" : "#6a8099",
                }}
              >
                {counts[f.id]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Timeline body */}
      <div
        className="flex-1 overflow-y-auto"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(0,229,255,0.15) transparent",
        }}
      >
        {!activeCase || allEvents.length === 0 ? (
          /* Empty state */
          <motion.div
            data-ocid="timeline.empty_state"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 px-8"
          >
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{
                repeat: Number.POSITIVE_INFINITY,
                duration: 3,
                ease: "easeInOut",
              }}
              className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
              style={{
                background: "rgba(0,229,255,0.05)",
                border: "1px solid rgba(0,229,255,0.15)",
              }}
            >
              <Clock
                className="w-6 h-6"
                style={{ color: "rgba(0,229,255,0.4)" }}
              />
            </motion.div>
            <p
              className="font-ev-heading tracking-wider text-sm mb-2"
              style={{ color: "#6a8099" }}
            >
              NO TIMELINE DATA
            </p>
            <p
              className="font-ev-mono text-[11px] text-center"
              style={{ color: "rgba(106,128,153,0.6)" }}
            >
              Select a case and run AI analysis to reconstruct the event
              timeline
            </p>
          </motion.div>
        ) : filteredEvents.length === 0 ? (
          /* Filtered empty */
          <motion.div
            data-ocid="timeline.filter_empty_state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 px-8"
          >
            <p
              className="font-ev-mono text-[11px]"
              style={{ color: "#6a8099" }}
            >
              No events match filter: {activeFilter}
            </p>
          </motion.div>
        ) : (
          <div className="relative pt-5 pb-4">
            {/* Vertical neon connector line */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute top-0 bottom-0"
              style={{
                left: `${80 + 20 / 2}px`,
                width: 1,
                background:
                  "linear-gradient(to bottom, transparent, rgba(0,229,255,0.25) 5%, rgba(0,229,255,0.25) 95%, transparent)",
                transformOrigin: "top",
              }}
            />
            {/* Subtle glow on line */}
            <div
              className="absolute top-0 bottom-0"
              style={{
                left: `${80 + 20 / 2 - 1}px`,
                width: 3,
                background:
                  "linear-gradient(to bottom, transparent, rgba(0,229,255,0.06) 5%, rgba(0,229,255,0.06) 95%, transparent)",
                pointerEvents: "none",
              }}
            />

            {filteredEvents.map((event, i) => (
              <TimelineCard
                key={event.id}
                event={event}
                index={i}
                entities={entities}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
