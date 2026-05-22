import { Activity, AlertTriangle, Eye, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { Suspect } from "../types";

// ─── Color palette ────────────────────────────────────────────────────────────
const RISK_COLORS: Record<
  string,
  { hex: string; rgb: [number, number, number] }
> = {
  CRITICAL: { hex: "#ff3b6b", rgb: [255, 59, 107] },
  HIGH: { hex: "#f0b400", rgb: [240, 180, 0] },
  MEDIUM: { hex: "#00e5ff", rgb: [0, 229, 255] },
  LOW: { hex: "#4caf50", rgb: [76, 175, 80] },
};

const RISK_ORDER = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

// ─── Physics node ─────────────────────────────────────────────────────────────
interface PhysicsNode extends Suspect {
  bx: number;
  by: number;
  cx: number;
  cy: number;
  r: number;
  phase: number;
  phaseY: number;
}

interface TooltipState {
  suspect: PhysicsNode;
  x: number;
  y: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function rgba(rgb: [number, number, number], a: number) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
}

function scoreToRadius(score: number): number {
  return 13 + (score / 100) * 17;
}

function layoutNodes(suspects: Suspect[], W: number, H: number): PhysicsNode[] {
  const sorted = [...suspects].sort(
    (a, b) => b.suspicionScore - a.suspicionScore,
  );
  const primary = sorted[0];
  const rest = sorted.slice(1);
  const nodes: PhysicsNode[] = [];

  nodes.push({
    ...primary,
    bx: 0.5,
    by: 0.5,
    cx: W / 2,
    cy: H / 2,
    r: scoreToRadius(primary.suspicionScore),
    phase: Math.random() * Math.PI * 2,
    phaseY: Math.random() * Math.PI * 2,
  });

  const angleStep = (Math.PI * 2) / rest.length;
  const ringRadius = Math.min(W, H) * 0.33;

  rest.forEach((s, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const spread = 1 + (i % 2) * 0.15;
    const nx = Math.max(
      0.1,
      Math.min(0.9, 0.5 + (Math.cos(angle) * ringRadius * spread) / W),
    );
    const ny = Math.max(
      0.12,
      Math.min(0.88, 0.5 + (Math.sin(angle) * ringRadius * spread) / H),
    );
    nodes.push({
      ...s,
      bx: nx,
      by: ny,
      cx: nx * W,
      cy: ny * H,
      r: scoreToRadius(s.suspicionScore),
      phase: Math.random() * Math.PI * 2,
      phaseY: Math.random() * Math.PI * 2,
    });
  });

  return nodes;
}

// ─── Relationship labels ───────────────────────────────────────────────────────────
const REL_LABELS: Record<string, Record<string, string>> = {
  s1: { s2: "FINANCIAL", s3: "LOGISTICS", s5: "COMMS" },
  s2: { s1: "FINANCIAL", s4: "ASSOCIATE" },
  s3: { s1: "LOGISTICS", s6: "SURVEILLANCE" },
  s4: { s2: "ASSOCIATE", s5: "CONTACT" },
  s5: { s1: "COMMS", s4: "CONTACT", s7: "HANDLER" },
  s6: { s3: "SURVEILLANCE" },
  s7: { s5: "HANDLER" },
};

function getRelLabel(aId: string, bId: string): string {
  return REL_LABELS[aId]?.[bId] ?? REL_LABELS[bId]?.[aId] ?? "LINKED";
}

// ─── Main component ──────────────────────────────────────────────────────────
export function SuspectGraphTab() {
  const { activeCase } = useCaseContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const nodesRef = useRef<PhysicsNode[]>([]);
  const sizeRef = useRef({ W: 0, H: 0 });
  const hoveredRef = useRef<string | null>(null);
  const tickRef = useRef(0);

  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const suspects = activeCase?.analysisResults?.suspects ?? [];

  const rebuildLayout = useCallback(
    (W: number, H: number) => {
      if (suspects.length === 0) return;
      nodesRef.current = layoutNodes(suspects, W, H);
      sizeRef.current = { W, H };
    },
    [suspects],
  );

  // ── Resize observer ─────────────────────────────────────────────────────────
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const applySize = (width: number, height: number) => {
      if (width < 10 || height < 10) return;
      const dpr = window.devicePixelRatio ?? 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildLayout(width, height);
    };

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        applySize(width, height);
      }
    });
    ro.observe(wrapper);

    const r = wrapper.getBoundingClientRect();
    applySize(r.width, r.height);

    return () => ro.disconnect();
  }, [rebuildLayout]);

  // ── Animation loop ──────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const FLOAT_AMP = 5;
    const FLOAT_SPD = 0.008;

    const draw = () => {
      tickRef.current++;
      const tick = tickRef.current;
      const nodes = nodesRef.current;
      const { W, H } = sizeRef.current;

      if (W === 0 || H === 0 || nodes.length === 0) {
        animRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx.clearRect(0, 0, W, H);

      // Grid
      ctx.save();
      ctx.strokeStyle = "rgba(0,229,255,0.035)";
      ctx.lineWidth = 0.5;
      const gStep = 44;
      for (let x = 0; x < W; x += gStep) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += gStep) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // Floating positions
      for (const node of nodes) {
        node.cx =
          node.bx * W + Math.sin(tick * FLOAT_SPD + node.phase) * FLOAT_AMP;
        node.cy =
          node.by * H + Math.cos(tick * FLOAT_SPD + node.phaseY) * FLOAT_AMP;
      }

      const hoveredId = hoveredRef.current;

      // Connection lines
      const drawn = new Set<string>();
      for (const node of nodes) {
        for (const targetId of node.connections) {
          const pairKey = [node.id, targetId].sort().join("-");
          if (drawn.has(pairKey)) continue;
          drawn.add(pairKey);
          const target = nodes.find((n) => n.id === targetId);
          if (!target) continue;

          const isHoveredEdge = hoveredId === node.id || hoveredId === targetId;
          const isUnrelated = hoveredId !== null && !isHoveredEdge;
          const alpha = isUnrelated ? 0.07 : isHoveredEdge ? 0.9 : 0.3;
          const lineW = isHoveredEdge ? 2.5 : 1.2;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(node.cx, node.cy);
          ctx.lineTo(target.cx, target.cy);
          ctx.strokeStyle = `rgba(0,229,255,${alpha})`;
          ctx.lineWidth = lineW;
          ctx.setLineDash([8, 6]);
          ctx.lineDashOffset = -(tick * 0.5);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          // Relationship label on hovered edge
          if (isHoveredEdge) {
            const mx = (node.cx + target.cx) / 2;
            const my = (node.cy + target.cy) / 2;
            const label = getRelLabel(node.id, targetId);
            const pad = 5;
            ctx.save();
            ctx.font = '10px "Share Tech Mono", monospace';
            const tw = ctx.measureText(label).width;
            ctx.fillStyle = "rgba(3,5,8,0.85)";
            ctx.fillRect(
              mx - tw / 2 - pad,
              my - 8 - pad,
              tw + pad * 2,
              16 + pad * 2,
            );
            ctx.strokeStyle = "rgba(0,229,255,0.5)";
            ctx.lineWidth = 0.5;
            ctx.strokeRect(
              mx - tw / 2 - pad,
              my - 8 - pad,
              tw + pad * 2,
              16 + pad * 2,
            );
            ctx.fillStyle = "rgba(0,229,255,1)";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, mx, my);
            ctx.restore();
          }
        }
      }

      // Nodes
      for (const node of nodes) {
        const { rgb, hex } = RISK_COLORS[node.riskLevel];
        const isHovered = hoveredId === node.id;
        const isSelected = selectedId === node.id;
        const hoveredNode = nodes.find((n) => n.id === hoveredId);
        const isUnrelated =
          hoveredId !== null &&
          !isHovered &&
          !hoveredNode?.connections.includes(node.id);

        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.045 + node.phase);
        const glowScale = isHovered ? 1.6 : isSelected ? 1.3 : 1;
        const dimAlpha = isUnrelated ? 0.25 : 1;

        ctx.save();
        ctx.globalAlpha = dimAlpha;

        // Outer glow halo
        const outerR = node.r * 2.6 * glowScale;
        const halo = ctx.createRadialGradient(
          node.cx,
          node.cy,
          node.r * 0.5,
          node.cx,
          node.cy,
          outerR,
        );
        const glowA = (isHovered ? 0.5 : 0.2) + 0.12 * pulse;
        halo.addColorStop(0, rgba(rgb, glowA));
        halo.addColorStop(1, rgba(rgb, 0));
        ctx.beginPath();
        ctx.arc(node.cx, node.cy, outerR, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();

        // Inner radial fill
        const inner = ctx.createRadialGradient(
          node.cx - node.r * 0.3,
          node.cy - node.r * 0.3,
          0,
          node.cx,
          node.cy,
          node.r,
        );
        inner.addColorStop(0, rgba(rgb, 0.55));
        inner.addColorStop(0.5, rgba(rgb, 0.18));
        inner.addColorStop(1, "rgba(3,5,8,0.85)");
        ctx.beginPath();
        ctx.arc(node.cx, node.cy, node.r, 0, Math.PI * 2);
        ctx.fillStyle = inner;
        ctx.fill();

        // Ring
        const ringA = isHovered ? 0.95 : 0.55 + 0.35 * pulse;
        ctx.beginPath();
        ctx.arc(node.cx, node.cy, node.r, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(rgb, ringA);
        ctx.lineWidth = isHovered ? 2.5 : 1.8;
        ctx.stroke();

        // Selection dashed ring
        if (isSelected) {
          ctx.beginPath();
          ctx.arc(node.cx, node.cy, node.r + 5, 0, Math.PI * 2);
          ctx.strokeStyle = rgba(rgb, 0.7);
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]);
          ctx.lineDashOffset = -(tick * 0.3);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Initials
        const initials = node.name
          .split(" ")
          .map((w: string) => w[0])
          .slice(0, 2)
          .join("");
        ctx.fillStyle = rgba(rgb, isHovered ? 1 : 0.85);
        ctx.font = `bold ${Math.round(node.r * 0.55)}px "Share Tech Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(initials, node.cx, node.cy);

        // Alias label
        const label = node.alias ?? node.name.split(" ")[0].toUpperCase();
        ctx.fillStyle = isHovered ? "#e8edf5" : "rgba(232,237,245,0.65)";
        ctx.font = `11px "Bebas Neue", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(label, node.cx, node.cy + node.r + 6);

        // Score badge
        const bx = node.cx + node.r * 0.72;
        const by = node.cy - node.r * 0.72;
        ctx.beginPath();
        ctx.arc(bx, by, 9, 0, Math.PI * 2);
        ctx.fillStyle = hex;
        ctx.fill();
        ctx.fillStyle = "#030508";
        ctx.font = `bold 8px "Share Tech Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${node.suspicionScore}`, bx, by);

        ctx.restore();
      }

      animRef.current = requestAnimationFrame(draw);
    };

    if (animRef.current) cancelAnimationFrame(animRef.current);
    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, [selectedId]);

  // ── Mouse interactions ──────────────────────────────────────────────────────
  const getNodeAtPoint = useCallback(
    (ex: number, ey: number): PhysicsNode | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const x = ex - rect.left;
      const y = ey - rect.top;
      for (const node of nodesRef.current) {
        const dx = node.cx - x;
        const dy = node.cy - y;
        if (Math.sqrt(dx * dx + dy * dy) <= node.r + 8) return node;
      }
      return null;
    },
    [],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const node = getNodeAtPoint(e.clientX, e.clientY);
      if (node) {
        hoveredRef.current = node.id;
        const canvas = canvasRef.current!;
        const rect = canvas.getBoundingClientRect();
        setTooltip({
          suspect: node,
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
        canvas.style.cursor = "pointer";
      } else {
        hoveredRef.current = null;
        setTooltip(null);
        if (canvasRef.current) canvasRef.current.style.cursor = "default";
      }
    },
    [getNodeAtPoint],
  );

  const handleMouseLeave = useCallback(() => {
    hoveredRef.current = null;
    setTooltip(null);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const node = getNodeAtPoint(e.clientX, e.clientY);
      setSelectedId(node ? (node.id === selectedId ? null : node.id) : null);
    },
    [getNodeAtPoint, selectedId],
  );

  const selectedSuspect = suspects.find((s) => s.id === selectedId) ?? null;
  const riskColorHex = selectedSuspect
    ? RISK_COLORS[selectedSuspect.riskLevel].hex
    : "#00e5ff";
  const riskRgb = selectedSuspect
    ? RISK_COLORS[selectedSuspect.riskLevel].rgb
    : ([0, 229, 255] as [number, number, number]);

  return (
    <div
      data-ocid="suspect_graph.panel"
      className="flex flex-col"
      style={{ height: "100%", minHeight: "500px" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-2.5 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(0,229,255,0.1)" }}
      >
        <div className="flex items-center gap-3">
          <Activity size={14} style={{ color: "#00e5ff" }} />
          <span
            className="tracking-widest text-xs"
            style={{
              fontFamily: '"Bebas Neue", sans-serif',
              color: "#e8edf5",
              letterSpacing: "0.15em",
            }}
          >
            SUSPECT RELATIONSHIP GRAPH
          </span>
          <span
            className="px-2 py-0.5 text-[10px] rounded"
            style={{
              background: "rgba(0,229,255,0.08)",
              color: "#6a8099",
              fontFamily: '"Share Tech Mono", monospace',
              border: "1px solid rgba(0,229,255,0.12)",
            }}
          >
            {suspects.length} NODES
          </span>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4">
          {RISK_ORDER.map((level) => (
            <div key={level} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  background: RISK_COLORS[level].hex,
                  boxShadow: `0 0 6px ${RISK_COLORS[level].hex}`,
                }}
              />
              <span
                className="text-[10px] tracking-wider"
                style={{
                  fontFamily: '"Share Tech Mono", monospace',
                  color: "#6a8099",
                }}
              >
                {level}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Canvas wrapper */}
      <div
        ref={wrapperRef}
        className="relative flex-1 overflow-hidden"
        style={{ minHeight: 0 }}
      >
        {suspects.length === 0 ? (
          <div
            data-ocid="suspect_graph.empty_state"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3"
          >
            <Eye size={32} style={{ color: "rgba(106,128,153,0.4)" }} />
            <p
              style={{
                fontFamily: '"Share Tech Mono", monospace',
                fontSize: "12px",
                color: "#6a8099",
              }}
            >
              RUN ANALYSIS TO GENERATE SUSPECT GRAPH
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            data-ocid="suspect_graph.canvas_target"
            className="absolute inset-0"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
              }
            }}
            tabIndex={0}
            aria-label="Suspect relationship graph"
          />
        )}

        {/* Tooltip */}
        <AnimatePresence>
          {tooltip && (
            <motion.div
              key="tooltip"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.1 }}
              data-ocid="suspect_graph.tooltip"
              className="pointer-events-none absolute z-20"
              style={{
                left: Math.min(
                  tooltip.x + 16,
                  (sizeRef.current.W || 400) - 210,
                ),
                top:
                  tooltip.y > (sizeRef.current.H || 300) * 0.62
                    ? tooltip.y - 155
                    : tooltip.y + 12,
                width: 210,
              }}
            >
              <div
                className="rounded p-3"
                style={{
                  background: "rgba(11,18,28,0.96)",
                  border: `1px solid ${rgba(RISK_COLORS[tooltip.suspect.riskLevel].rgb, 0.5)}`,
                  boxShadow: `0 0 24px ${rgba(RISK_COLORS[tooltip.suspect.riskLevel].rgb, 0.2)}`,
                  backdropFilter: "blur(12px)",
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: "#e8edf5" }}
                    >
                      {tooltip.suspect.name}
                    </p>
                    {tooltip.suspect.alias && (
                      <p
                        className="text-[10px]"
                        style={{
                          fontFamily: '"Share Tech Mono", monospace',
                          color: RISK_COLORS[tooltip.suspect.riskLevel].hex,
                        }}
                      >
                        [{tooltip.suspect.alias}]
                      </p>
                    )}
                  </div>
                  <span
                    className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                    style={{
                      background: rgba(
                        RISK_COLORS[tooltip.suspect.riskLevel].rgb,
                        0.18,
                      ),
                      color: RISK_COLORS[tooltip.suspect.riskLevel].hex,
                      border: `1px solid ${rgba(RISK_COLORS[tooltip.suspect.riskLevel].rgb, 0.35)}`,
                      fontFamily: '"Share Tech Mono", monospace',
                    }}
                  >
                    {tooltip.suspect.riskLevel}
                  </span>
                </div>
                <div className="space-y-1">
                  <TooltipRow
                    label="SCORE"
                    value={`${tooltip.suspect.suspicionScore}/100`}
                  />
                  <TooltipRow label="ROLE" value={tooltip.suspect.role} />
                  <TooltipRow
                    label="ASSOCIATES"
                    value={`${tooltip.suspect.connections.length} KNOWN`}
                  />
                  <TooltipRow
                    label="MENTIONS"
                    value={`${tooltip.suspect.mentions}x`}
                  />
                  {tooltip.suspect.lastSeen && (
                    <TooltipRow
                      label="LAST SEEN"
                      value={tooltip.suspect.lastSeen}
                    />
                  )}
                </div>
                <p
                  className="mt-2 text-[9px] text-center"
                  style={{
                    fontFamily: '"Share Tech Mono", monospace',
                    color: "rgba(106,128,153,0.6)",
                  }}
                >
                  CLICK TO VIEW DETAILS
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scanline overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.04) 2px,rgba(0,0,0,0.04) 4px)",
            zIndex: 1,
          }}
        />
      </div>

      {/* Selected suspect detail panel */}
      <AnimatePresence>
        {selectedSuspect && (
          <motion.div
            key={selectedSuspect.id}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="flex-shrink-0 overflow-hidden"
            data-ocid="suspect_graph.detail_panel"
          >
            <div
              className="px-5 py-4"
              style={{
                borderTop: `1px solid ${rgba(riskRgb, 0.3)}`,
                background:
                  "linear-gradient(135deg,rgba(11,18,28,0.98) 0%,rgba(17,29,46,0.95) 100%)",
                boxShadow: `inset 0 1px 0 ${rgba(riskRgb, 0.15)}`,
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: `radial-gradient(circle at 35% 35%,${rgba(riskRgb, 0.6)},rgba(3,5,8,0.9))`,
                      border: `1.5px solid ${riskColorHex}`,
                      boxShadow: `0 0 16px ${rgba(riskRgb, 0.35)}`,
                    }}
                  >
                    <span
                      className="text-sm font-bold"
                      style={{
                        fontFamily: '"Share Tech Mono", monospace',
                        color: riskColorHex,
                      }}
                    >
                      {selectedSuspect.name
                        .split(" ")
                        .map((w: string) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-sm font-semibold"
                        style={{ color: "#e8edf5" }}
                      >
                        {selectedSuspect.name}
                      </span>
                      {selectedSuspect.alias && (
                        <span
                          className="text-[11px]"
                          style={{
                            fontFamily: '"Share Tech Mono", monospace',
                            color: riskColorHex,
                          }}
                        >
                          [{selectedSuspect.alias}]
                        </span>
                      )}
                    </div>
                    <span className="text-[11px]" style={{ color: "#6a8099" }}>
                      {selectedSuspect.role}
                    </span>
                  </div>
                </div>
                <button
                  data-ocid="suspect_graph.close_button"
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-1 rounded transition-colors hover:bg-white/5"
                  style={{ color: "#6a8099" }}
                  aria-label="Close detail panel"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3">
                {/* Score bar */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className="text-[10px] tracking-widest"
                      style={{
                        fontFamily: '"Share Tech Mono", monospace',
                        color: "#6a8099",
                      }}
                    >
                      SUSPICION SCORE
                    </span>
                    <span
                      className="text-[11px] font-bold"
                      style={{
                        fontFamily: '"Share Tech Mono", monospace',
                        color: riskColorHex,
                      }}
                    >
                      {selectedSuspect.suspicionScore}%
                    </span>
                  </div>
                  <div
                    className="relative h-2 rounded-full overflow-hidden"
                    style={{ background: "rgba(106,128,153,0.15)" }}
                  >
                    <motion.div
                      className="absolute inset-y-0 left-0 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedSuspect.suspicionScore}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      style={{
                        background: `linear-gradient(90deg,${rgba(riskRgb, 0.6)},${riskColorHex})`,
                        boxShadow: `0 0 8px ${rgba(riskRgb, 0.6)}`,
                      }}
                    />
                  </div>
                </div>

                {/* Metrics */}
                <div className="flex gap-6">
                  <DetailMetric
                    label="MENTIONS"
                    value={`${selectedSuspect.mentions}`}
                    color={riskColorHex}
                  />
                  <DetailMetric
                    label="LINKS"
                    value={`${selectedSuspect.connections.length}`}
                    color="#00e5ff"
                  />
                </div>

                {/* Risk + last seen */}
                <div className="flex flex-col justify-between">
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded self-start"
                    style={{
                      background: rgba(riskRgb, 0.12),
                      border: `1px solid ${rgba(riskRgb, 0.35)}`,
                    }}
                  >
                    <AlertTriangle size={10} style={{ color: riskColorHex }} />
                    <span
                      className="text-[10px] font-bold tracking-wider"
                      style={{
                        fontFamily: '"Share Tech Mono", monospace',
                        color: riskColorHex,
                      }}
                    >
                      {selectedSuspect.riskLevel} RISK
                    </span>
                  </div>
                  {selectedSuspect.lastSeen && (
                    <div>
                      <p
                        className="text-[9px] mb-0.5"
                        style={{
                          fontFamily: '"Share Tech Mono", monospace',
                          color: "#6a8099",
                        }}
                      >
                        LAST SEEN
                      </p>
                      <p
                        className="text-[10px]"
                        style={{
                          fontFamily: '"Share Tech Mono", monospace',
                          color: "#e8edf5",
                        }}
                      >
                        {selectedSuspect.lastSeen}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Associates */}
              {selectedSuspect.connections.length > 0 && (
                <div
                  className="pt-3"
                  style={{ borderTop: "1px solid rgba(106,128,153,0.12)" }}
                >
                  <p
                    className="text-[10px] mb-2 tracking-widest"
                    style={{
                      fontFamily: '"Share Tech Mono", monospace',
                      color: "#6a8099",
                    }}
                  >
                    KNOWN ASSOCIATES
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSuspect.connections.map((connId) => {
                      const conn = suspects.find((s) => s.id === connId);
                      if (!conn) return null;
                      const cRgb = RISK_COLORS[conn.riskLevel].rgb;
                      return (
                        <button
                          key={connId}
                          type="button"
                          data-ocid="suspect_graph.associate_button"
                          onClick={() => setSelectedId(connId)}
                          className="flex items-center gap-1.5 px-2 py-1 rounded transition-all hover:brightness-125"
                          style={{
                            background: rgba(cRgb, 0.08),
                            border: `1px solid ${rgba(cRgb, 0.25)}`,
                            color: RISK_COLORS[conn.riskLevel].hex,
                          }}
                        >
                          <User size={9} />
                          <span
                            className="text-[10px]"
                            style={{
                              fontFamily: '"Share Tech Mono", monospace',
                            }}
                          >
                            {conn.alias ?? conn.name.split(" ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function TooltipRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span
        className="text-[9px] tracking-wider flex-shrink-0"
        style={{ fontFamily: '"Share Tech Mono", monospace', color: "#6a8099" }}
      >
        {label}
      </span>
      <span
        className="text-[10px] truncate"
        style={{ fontFamily: '"Share Tech Mono", monospace', color: "#e8edf5" }}
      >
        {value}
      </span>
    </div>
  );
}

function DetailMetric({
  label,
  value,
  color,
}: { label: string; value: string; color: string }) {
  return (
    <div className="flex flex-col">
      <span
        className="text-[9px] tracking-wider"
        style={{ fontFamily: '"Share Tech Mono", monospace', color: "#6a8099" }}
      >
        {label}
      </span>
      <span
        className="text-xl font-bold"
        style={{ fontFamily: '"Bebas Neue", sans-serif', color }}
      >
        {value}
      </span>
    </div>
  );
}
