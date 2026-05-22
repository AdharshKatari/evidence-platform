import {
  CheckCheck,
  Clock,
  Copy,
  FileText,
  MapPin,
  Phone,
  ScanLine,
  Search,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { Entity, EntityType, OCRBlock } from "../types";

// ─── Entity type config ───────────────────────────────────────────────────────

const ENTITY_CONFIG: Record<
  EntityType | string,
  {
    label: string;
    color: string;
    bg: string;
    border: string;
    textClass: string;
    Icon: React.ComponentType<{
      className?: string;
      style?: React.CSSProperties;
    }>;
  }
> = {
  PERSON: {
    label: "PERSONS",
    color: "#00e5ff",
    bg: "rgba(0,229,255,0.10)",
    border: "rgba(0,229,255,0.28)",
    textClass: "entity-person",
    Icon: Users,
  },
  LOCATION: {
    label: "LOCATIONS",
    color: "#f0b400",
    bg: "rgba(240,180,0,0.10)",
    border: "rgba(240,180,0,0.28)",
    textClass: "entity-location",
    Icon: MapPin,
  },
  TIME: {
    label: "TIMESTAMPS",
    color: "#ff3b6b",
    bg: "rgba(255,59,107,0.10)",
    border: "rgba(255,59,107,0.28)",
    textClass: "entity-time",
    Icon: Clock,
  },
  CONTACT: {
    label: "CONTACTS",
    color: "#4caf50",
    bg: "rgba(76,175,80,0.10)",
    border: "rgba(76,175,80,0.28)",
    textClass: "entity-contact",
    Icon: Phone,
  },
  ORGANIZATION: {
    label: "ORGANIZATIONS",
    color: "#00e5ff",
    bg: "rgba(0,229,255,0.10)",
    border: "rgba(0,229,255,0.28)",
    textClass: "entity-person",
    Icon: FileText,
  },
  VEHICLE: {
    label: "VEHICLES",
    color: "#f0b400",
    bg: "rgba(240,180,0,0.10)",
    border: "rgba(240,180,0,0.28)",
    textClass: "entity-location",
    Icon: FileText,
  },
};

const TYPE_ORDER: string[] = [
  "PERSON",
  "LOCATION",
  "TIME",
  "CONTACT",
  "ORGANIZATION",
  "VEHICLE",
];

// ─── Inline text highlighter ──────────────────────────────────────────────────

function HighlightedText({
  text,
  entities,
  highlightedEntityId,
  flashEntityId,
}: {
  text: string;
  entities: Entity[];
  highlightedEntityId: string | null;
  flashEntityId: string | null;
}) {
  if (entities.length === 0) return <span>{text}</span>;

  // Build a sorted list of match ranges
  type Span = { start: number; end: number; entity: Entity };
  const spans: Span[] = [];

  for (const entity of entities) {
    let searchFrom = 0;
    while (true) {
      const idx = text.indexOf(entity.text, searchFrom);
      if (idx === -1) break;
      // Only push if no overlap with existing
      const overlaps = spans.some(
        (s) => idx < s.end && idx + entity.text.length > s.start,
      );
      if (!overlaps) {
        spans.push({ start: idx, end: idx + entity.text.length, entity });
      }
      searchFrom = idx + 1;
    }
  }
  spans.sort((a, b) => a.start - b.start);

  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let key = 0;

  for (const { start, end, entity } of spans) {
    if (start > cursor)
      parts.push(<span key={key++}>{text.slice(cursor, start)}</span>);
    const cfg = ENTITY_CONFIG[entity.type] ?? ENTITY_CONFIG.PERSON;
    const isFlashing =
      flashEntityId === entity.id || flashEntityId === entity.text;
    const isHighlighted =
      highlightedEntityId === entity.id || highlightedEntityId === entity.text;

    parts.push(
      <motion.span
        key={key++}
        className={cfg.textClass}
        animate={
          isFlashing
            ? {
                backgroundColor: [
                  "rgba(240,200,0,0.5)",
                  "rgba(240,200,0,0.15)",
                  "rgba(240,200,0,0.5)",
                  "rgba(240,200,0,0.15)",
                ],
              }
            : {}
        }
        transition={{ duration: 0.8, repeat: isFlashing ? 2 : 0 }}
        style={{
          outline: isHighlighted ? `1px solid ${cfg.color}` : undefined,
          boxShadow: isHighlighted ? `0 0 8px ${cfg.color}60` : undefined,
          transition: "outline 0.2s, box-shadow 0.2s",
        }}
      >
        {text.slice(start, end)}
      </motion.span>,
    );
    cursor = end;
  }

  if (cursor < text.length)
    parts.push(<span key={key++}>{text.slice(cursor)}</span>);
  return <>{parts}</>;
}

// ─── Entity Card ──────────────────────────────────────────────────────────────

function EntityCard({
  entity,
  index,
  isSelected,
  onSelect,
  onCopy,
  copiedId,
}: {
  entity: Entity;
  index: number;
  isSelected: boolean;
  onSelect: (e: Entity) => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
}) {
  const cfg = ENTITY_CONFIG[entity.type] ?? ENTITY_CONFIG.PERSON;

  return (
    <button
      type="button"
      data-ocid={`ocr.entity_card.${index + 1}`}
      onClick={() => onSelect(entity)}
      aria-label={`Entity: ${entity.text}`}
      className="w-full text-left relative group cursor-pointer rounded-md p-3 transition-all duration-200 select-none"
      style={{
        background: isSelected ? `${cfg.color}18` : "rgba(255,255,255,0.025)",
        border: `1px solid ${isSelected ? cfg.border : "rgba(255,255,255,0.07)"}`,
        boxShadow: isSelected ? `0 0 16px ${cfg.color}20` : "none",
      }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-1.5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-ev-mono text-[12px] font-semibold truncate"
            style={{ color: cfg.color }}
          >
            {entity.text}
          </span>
          <span
            className="shrink-0 font-ev-mono text-[8px] px-1.5 py-0.5 rounded uppercase tracking-widest"
            style={{
              background: cfg.bg,
              color: cfg.color,
              border: `1px solid ${cfg.border}`,
            }}
          >
            {entity.type}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Confidence badge */}
          <span
            className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded"
            style={{ background: "rgba(255,255,255,0.05)", color: "#6a8099" }}
          >
            {entity.confidence}%
          </span>
          {/* Copy button */}
          <button
            type="button"
            data-ocid={`ocr.entity_copy.${index + 1}`}
            aria-label="Copy entity text"
            onClick={(e) => {
              e.stopPropagation();
              onCopy(entity.text, entity.id);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-white/10"
          >
            {copiedId === entity.id ? (
              <CheckCheck className="w-3 h-3" style={{ color: "#4caf50" }} />
            ) : (
              <Copy className="w-3 h-3" style={{ color: "#6a8099" }} />
            )}
          </button>
        </div>
      </div>

      {/* Context quote */}
      {entity.sourceFileId && (
        <p
          className="font-ev-mono text-[10px] leading-relaxed line-clamp-2"
          style={{ color: "#6a8099" }}
        >
          <span style={{ color: "#f0b400" }}>REF: </span>
          {entity.sourceFileId}
        </p>
      )}

      {/* Confidence bar */}
      <div
        className="mt-2 h-[2px] rounded-full"
        style={{ background: "rgba(255,255,255,0.06)" }}
      >
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${entity.confidence}%` }}
          transition={{
            delay: index * 0.05 + 0.3,
            duration: 0.6,
            ease: "easeOut",
          }}
          style={{
            background: `linear-gradient(90deg, ${cfg.color}, ${cfg.color}80)`,
          }}
        />
      </div>
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function OCRAnalysisTab() {
  const { activeCase } = useCaseContext();
  const blocks: OCRBlock[] = activeCase?.analysisResults?.ocrBlocks ?? [];
  const allEntities: Entity[] = activeCase?.analysisResults?.entities ?? [];

  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [flashEntityId, setFlashEntityId] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [analysisRun, setAnalysisRun] = useState(blocks.length > 0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);

  // Update analysisRun when data loads
  useEffect(() => {
    if (blocks.length > 0) setAnalysisRun(true);
  }, [blocks.length]);

  // Group entities by type
  const byType = allEntities.reduce<Record<string, Entity[]>>((acc, e) => {
    if (!acc[e.type]) acc[e.type] = [];
    acc[e.type].push(e);
    return acc;
  }, {});

  const orderedTypes = TYPE_ORDER.filter((t) => byType[t]?.length > 0);
  const filteredEntities = filterType
    ? (byType[filterType] ?? [])
    : allEntities;

  // Count summary
  const personCount =
    (byType.PERSON?.length ?? 0) + (byType.ORGANIZATION?.length ?? 0);
  const locationCount = byType.LOCATION?.length ?? 0;
  const timestampCount = byType.TIME?.length ?? 0;
  const contactCount = byType.CONTACT?.length ?? 0;

  // Select entity: highlight + flash in left panel
  const handleSelectEntity = useCallback(
    (entity: Entity) => {
      if (selectedEntityId === entity.id) {
        setSelectedEntityId(null);
        setFlashEntityId(null);
      } else {
        setSelectedEntityId(entity.id);
        setFlashEntityId(entity.id);
        // Flash for 2s then keep highlight
        setTimeout(() => setFlashEntityId(null), 2000);
      }
    },
    [selectedEntityId],
  );

  // Copy entity text
  const handleCopy = useCallback((text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }, []);

  // Animate scan line across left panel
  const handleScanEntities = useCallback(() => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    const duration = 1800;
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setScanProgress(pct);
      if (pct < 100) requestAnimationFrame(tick);
      else
        setTimeout(() => {
          setIsScanning(false);
          setScanProgress(0);
          setAnalysisRun(true);
        }, 300);
    };
    requestAnimationFrame(tick);
  }, [isScanning]);

  // ─── Empty state ─────────────────────────────────────────────────────────────

  if (!analysisRun) {
    return (
      <motion.div
        data-ocid="ocr.panel"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full flex flex-col items-center justify-center gap-6 p-8"
      >
        <div className="relative">
          <motion.div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: "rgba(0,229,255,0.08)",
              border: "1px solid rgba(0,229,255,0.2)",
            }}
            animate={{
              boxShadow: [
                "0 0 20px rgba(0,229,255,0.1)",
                "0 0 40px rgba(0,229,255,0.25)",
                "0 0 20px rgba(0,229,255,0.1)",
              ],
            }}
            transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY }}
          >
            <ScanLine className="w-8 h-8" style={{ color: "#00e5ff" }} />
          </motion.div>
        </div>
        <div className="text-center space-y-2">
          <p
            className="font-ev-heading text-xl tracking-widest"
            style={{ color: "#e8edf5" }}
          >
            RUN ANALYSIS TO EXTRACT ENTITIES
          </p>
          <p className="font-ev-mono text-xs" style={{ color: "#6a8099" }}>
            OCR scanning will extract persons, locations, timestamps and
            contacts from evidence files
          </p>
        </div>
        <button
          type="button"
          data-ocid="ocr.scan_button"
          onClick={handleScanEntities}
          className="font-ev-mono text-xs px-6 py-2.5 rounded transition-all duration-200 hover:scale-105"
          style={{
            background: "rgba(0,229,255,0.08)",
            border: "1px solid rgba(0,229,255,0.3)",
            color: "#00e5ff",
            boxShadow: "0 0 20px rgba(0,229,255,0.1)",
          }}
        >
          INITIALIZE SCAN
        </button>
      </motion.div>
    );
  }

  // ─── Main layout ─────────────────────────────────────────────────────────────

  return (
    <motion.div
      data-ocid="ocr.panel"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-full overflow-hidden"
      style={{ gap: "1px", background: "rgba(0,229,255,0.06)" }}
    >
      {/* ── LEFT PANEL: Chat transcript (55%) ──────────────────────────────────── */}
      <div
        className="flex flex-col overflow-hidden"
        style={{ width: "55%", background: "#0a1520" }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 shrink-0"
          style={{
            background: "rgba(12,20,32,0.95)",
            borderBottom: "1px solid rgba(0,229,255,0.12)",
          }}
        >
          <div className="flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" style={{ color: "#00e5ff" }} />
            <span
              className="font-ev-heading text-[12px] tracking-widest"
              style={{ color: "#e8edf5" }}
            >
              EXTRACTED COMMUNICATIONS
            </span>
            <span
              className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded"
              style={{
                background: "rgba(0,229,255,0.08)",
                color: "#00e5ff",
                border: "1px solid rgba(0,229,255,0.2)",
              }}
            >
              {blocks.length} BLOCKS
            </span>
          </div>
          {/* Scan button */}
          <button
            type="button"
            data-ocid="ocr.scan_entities_button"
            onClick={handleScanEntities}
            disabled={isScanning}
            aria-label="Scan for entities"
            className="flex items-center gap-1.5 font-ev-mono text-[9px] px-3 py-1.5 rounded transition-all duration-200"
            style={{
              background: isScanning
                ? "rgba(0,229,255,0.15)"
                : "rgba(0,229,255,0.06)",
              border: `1px solid ${isScanning ? "rgba(0,229,255,0.5)" : "rgba(0,229,255,0.2)"}`,
              color: "#00e5ff",
              boxShadow: isScanning ? "0 0 12px rgba(0,229,255,0.2)" : "none",
            }}
          >
            <Search className="w-3 h-3" />
            {isScanning ? "SCANNING..." : "SCAN FOR ENTITIES"}
          </button>
        </div>

        {/* Scan line overlay */}
        <div ref={leftPanelRef} className="flex-1 overflow-y-auto relative">
          <AnimatePresence>
            {isScanning && (
              <motion.div
                key="scanline"
                className="absolute left-0 right-0 z-20 pointer-events-none"
                initial={{ top: "0%" }}
                animate={{ top: `${scanProgress}%` }}
                transition={{ duration: 0, ease: "linear" }}
                style={{
                  height: "2px",
                  background:
                    "linear-gradient(90deg, transparent 0%, #00e5ff 20%, #00e5ff 80%, transparent 100%)",
                  boxShadow: "0 0 16px 3px rgba(0,229,255,0.4)",
                }}
              />
            )}
          </AnimatePresence>

          {blocks.length === 0 ? (
            <div
              data-ocid="ocr.empty_state"
              className="flex items-center justify-center h-full p-8"
            >
              <p
                className="font-ev-mono text-sm text-center"
                style={{ color: "#6a8099" }}
              >
                No OCR data extracted yet
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {blocks.map((block, i) => {
                // Find entities that belong to this block
                const relevantEntities = block.entities;

                return (
                  <motion.div
                    key={block.id}
                    data-ocid={`ocr.block.${i + 1}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      delay: i * 0.08,
                      type: "spring",
                      stiffness: 260,
                      damping: 22,
                    }}
                    className="rounded-md overflow-hidden"
                    style={{
                      background: block.isHighlighted
                        ? "rgba(0,229,255,0.05)"
                        : "rgba(255,255,255,0.02)",
                      border: `1px solid ${
                        block.isHighlighted
                          ? "rgba(0,229,255,0.2)"
                          : "rgba(255,255,255,0.06)"
                      }`,
                    }}
                  >
                    {/* Sender header */}
                    <div
                      className="flex items-center justify-between px-3 py-2"
                      style={{
                        background: block.isHighlighted
                          ? "rgba(0,229,255,0.06)"
                          : "rgba(255,255,255,0.025)",
                        borderBottom: "1px solid rgba(255,255,255,0.04)",
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            background: block.isHighlighted
                              ? "#00e5ff"
                              : "#6a8099",
                          }}
                        />
                        <span
                          className="font-ev-mono text-[11px] font-bold tracking-wider"
                          style={{
                            color: block.isHighlighted ? "#00e5ff" : "#e8edf5",
                          }}
                        >
                          {block.sender ?? "UNKNOWN"}
                        </span>
                        {block.entities.length > 0 && (
                          <span
                            className="font-ev-mono text-[8px] px-1 py-0.5 rounded"
                            style={{
                              background: "rgba(240,180,0,0.1)",
                              color: "#f0b400",
                              border: "1px solid rgba(240,180,0,0.2)",
                            }}
                          >
                            {block.entities.length} ENTIT
                            {block.entities.length > 1 ? "IES" : "Y"}
                          </span>
                        )}
                      </div>
                      <span
                        className="font-ev-mono text-[10px]"
                        style={{ color: "#6a8099" }}
                      >
                        {block.timestamp}
                      </span>
                    </div>
                    {/* Message body */}
                    <div className="px-3 py-2.5">
                      <p
                        className="font-ev-mono text-[12px] leading-relaxed"
                        style={{ color: "#e8edf5" }}
                      >
                        <HighlightedText
                          text={block.text}
                          entities={relevantEntities}
                          highlightedEntityId={selectedEntityId}
                          flashEntityId={flashEntityId}
                        />
                      </p>
                      {/* Entity tag pills for this block */}
                      {relevantEntities.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {relevantEntities.map((e) => {
                            const cfg =
                              ENTITY_CONFIG[e.type] ?? ENTITY_CONFIG.PERSON;
                            const isActiveEnt = selectedEntityId === e.id;
                            return (
                              <button
                                key={e.id}
                                type="button"
                                data-ocid="ocr.block_entity_tag"
                                onClick={() => handleSelectEntity(e)}
                                className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded transition-all duration-150"
                                style={{
                                  background: isActiveEnt
                                    ? cfg.bg
                                    : "rgba(255,255,255,0.04)",
                                  border: `1px solid ${isActiveEnt ? cfg.border : "rgba(255,255,255,0.08)"}`,
                                  color: isActiveEnt ? cfg.color : "#6a8099",
                                }}
                              >
                                {e.text}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── RIGHT PANEL: Entity extraction (45%) ───────────────────────────────── */}
      <div
        className="flex flex-col overflow-hidden"
        style={{ width: "45%", background: "#080f1a" }}
      >
        {/* Header with count summary badges */}
        <div
          className="px-4 py-3 shrink-0"
          style={{
            background: "rgba(8,15,26,0.98)",
            borderBottom: "1px solid rgba(0,229,255,0.12)",
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className="font-ev-heading text-[12px] tracking-widest"
              style={{ color: "#e8edf5" }}
            >
              ENTITY EXTRACTION
            </span>
            {allEntities.length > 0 && (
              <span
                className="font-ev-mono text-[9px]"
                style={{ color: "#6a8099" }}
              >
                {allEntities.length} TOTAL
              </span>
            )}
          </div>
          {/* Count summary badges */}
          {allEntities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {personCount > 0 && (
                <button
                  type="button"
                  data-ocid="ocr.filter_persons"
                  onClick={() =>
                    setFilterType(filterType === "PERSON" ? null : "PERSON")
                  }
                  className="font-ev-mono text-[9px] px-2 py-1 rounded transition-all duration-150"
                  style={{
                    background:
                      filterType === "PERSON"
                        ? "rgba(0,229,255,0.15)"
                        : "rgba(0,229,255,0.06)",
                    border: `1px solid ${filterType === "PERSON" ? "rgba(0,229,255,0.5)" : "rgba(0,229,255,0.2)"}`,
                    color: "#00e5ff",
                  }}
                >
                  {personCount} PERSONS
                </button>
              )}
              {locationCount > 0 && (
                <button
                  type="button"
                  data-ocid="ocr.filter_locations"
                  onClick={() =>
                    setFilterType(filterType === "LOCATION" ? null : "LOCATION")
                  }
                  className="font-ev-mono text-[9px] px-2 py-1 rounded transition-all duration-150"
                  style={{
                    background:
                      filterType === "LOCATION"
                        ? "rgba(240,180,0,0.15)"
                        : "rgba(240,180,0,0.06)",
                    border: `1px solid ${filterType === "LOCATION" ? "rgba(240,180,0,0.5)" : "rgba(240,180,0,0.2)"}`,
                    color: "#f0b400",
                  }}
                >
                  {locationCount} LOCATIONS
                </button>
              )}
              {timestampCount > 0 && (
                <button
                  type="button"
                  data-ocid="ocr.filter_timestamps"
                  onClick={() =>
                    setFilterType(filterType === "TIME" ? null : "TIME")
                  }
                  className="font-ev-mono text-[9px] px-2 py-1 rounded transition-all duration-150"
                  style={{
                    background:
                      filterType === "TIME"
                        ? "rgba(255,59,107,0.15)"
                        : "rgba(255,59,107,0.06)",
                    border: `1px solid ${filterType === "TIME" ? "rgba(255,59,107,0.5)" : "rgba(255,59,107,0.2)"}`,
                    color: "#ff3b6b",
                  }}
                >
                  {timestampCount} TIMESTAMPS
                </button>
              )}
              {contactCount > 0 && (
                <button
                  type="button"
                  data-ocid="ocr.filter_contacts"
                  onClick={() =>
                    setFilterType(filterType === "CONTACT" ? null : "CONTACT")
                  }
                  className="font-ev-mono text-[9px] px-2 py-1 rounded transition-all duration-150"
                  style={{
                    background:
                      filterType === "CONTACT"
                        ? "rgba(76,175,80,0.15)"
                        : "rgba(76,175,80,0.06)",
                    border: `1px solid ${filterType === "CONTACT" ? "rgba(76,175,80,0.5)" : "rgba(76,175,80,0.2)"}`,
                    color: "#4caf50",
                  }}
                >
                  {contactCount} CONTACTS
                </button>
              )}
            </div>
          )}
        </div>

        {/* Entity list */}
        {allEntities.length === 0 ? (
          <div
            data-ocid="ocr.entities_empty_state"
            className="flex-1 flex flex-col items-center justify-center p-8 gap-4"
          >
            <motion.div
              className="w-14 h-14 rounded-full flex items-center justify-center"
              style={{
                background: "rgba(106,128,153,0.08)",
                border: "1px solid rgba(106,128,153,0.2)",
              }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
            >
              <Search className="w-6 h-6" style={{ color: "#6a8099" }} />
            </motion.div>
            <div className="text-center">
              <p
                className="font-ev-heading text-sm tracking-widest mb-1"
                style={{ color: "#6a8099" }}
              >
                NO ENTITIES EXTRACTED
              </p>
              <p
                className="font-ev-mono text-[10px]"
                style={{ color: "#6a8099" }}
              >
                Run entity scan to populate this panel
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">
            {/* Filtered flat view */}
            {filterType ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: ENTITY_CONFIG[filterType]?.color }}
                  />
                  <span
                    className="font-ev-mono text-[10px] uppercase tracking-widest"
                    style={{ color: "#6a8099" }}
                  >
                    {ENTITY_CONFIG[filterType]?.label ?? filterType}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFilterType(null)}
                    className="font-ev-mono text-[9px] ml-auto px-1.5 py-0.5 rounded"
                    style={{
                      background: "rgba(255,59,107,0.08)",
                      color: "#ff3b6b",
                      border: "1px solid rgba(255,59,107,0.2)",
                    }}
                  >
                    CLEAR FILTER
                  </button>
                </div>
                <AnimatePresence mode="wait">
                  {filteredEntities.map((entity, i) => (
                    <EntityCard
                      key={entity.id}
                      entity={entity}
                      index={i}
                      isSelected={selectedEntityId === entity.id}
                      onSelect={handleSelectEntity}
                      onCopy={handleCopy}
                      copiedId={copiedId}
                    />
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              /* Grouped by type */
              <div className="space-y-5">
                {orderedTypes.map((type) => {
                  const cfg = ENTITY_CONFIG[type] ?? ENTITY_CONFIG.PERSON;
                  const items = byType[type];
                  let entityIdx = allEntities.indexOf(items[0]);

                  return (
                    <div key={type}>
                      {/* Type header */}
                      <div
                        className="flex items-center gap-2 mb-2.5 pb-2"
                        style={{ borderBottom: `1px solid ${cfg.color}20` }}
                      >
                        <cfg.Icon
                          className="w-3 h-3"
                          style={{ color: cfg.color }}
                        />
                        <span
                          className="font-ev-mono text-[10px] uppercase tracking-widest"
                          style={{ color: cfg.color }}
                        >
                          {cfg.label}
                        </span>
                        <span
                          className="font-ev-mono text-[9px] px-1.5 py-0.5 rounded-full"
                          style={{ background: cfg.bg, color: cfg.color }}
                        >
                          {items.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {items.map((entity, i) => (
                          <EntityCard
                            key={entity.id}
                            entity={entity}
                            index={entityIdx + i}
                            isSelected={selectedEntityId === entity.id}
                            onSelect={handleSelectEntity}
                            onCopy={handleCopy}
                            copiedId={copiedId}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Footer: selected entity detail strip */}
        <AnimatePresence>
          {selectedEntityId &&
            (() => {
              const ent = allEntities.find((e) => e.id === selectedEntityId);
              if (!ent) return null;
              const cfg = ENTITY_CONFIG[ent.type] ?? ENTITY_CONFIG.PERSON;
              return (
                <motion.div
                  key="entity-detail"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="shrink-0 px-4 py-3 flex items-center gap-3"
                  style={{
                    background: `${cfg.color}0c`,
                    borderTop: `1px solid ${cfg.border}`,
                  }}
                >
                  <cfg.Icon
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: cfg.color }}
                  />
                  <div className="min-w-0">
                    <p
                      className="font-ev-mono text-[11px] truncate"
                      style={{ color: cfg.color }}
                    >
                      {ent.text}
                    </p>
                    <p
                      className="font-ev-mono text-[9px]"
                      style={{ color: "#6a8099" }}
                    >
                      CONFIDENCE {ent.confidence}% · Occurrences highlighted in
                      transcript
                    </p>
                  </div>
                  <button
                    type="button"
                    data-ocid="ocr.deselect_entity_button"
                    onClick={() => {
                      setSelectedEntityId(null);
                      setFlashEntityId(null);
                    }}
                    aria-label="Clear entity selection"
                    className="ml-auto shrink-0 font-ev-mono text-[9px] px-2 py-1 rounded"
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      color: "#6a8099",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    CLEAR
                  </button>
                </motion.div>
              );
            })()}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
