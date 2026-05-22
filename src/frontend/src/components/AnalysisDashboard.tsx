import { AlertTriangle, CheckCircle, Info, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { AlertSeverity } from "../types";

function useCountUp(target: number, duration = 1200, enabled = true) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!enabled) {
      setValue(0);
      return;
    }
    const steps = 60;
    const stepTime = duration / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += 1;
      setValue(Math.round((current / steps) * target));
      if (current >= steps) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [target, duration, enabled]);
  return value;
}

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    color: string;
    bg: string;
    border: string;
    Icon: React.ComponentType<{
      className?: string;
      style?: React.CSSProperties;
    }>;
  }
> = {
  CRITICAL: {
    color: "#ff3b6b",
    bg: "rgba(255,59,107,0.1)",
    border: "rgba(255,59,107,0.25)",
    Icon: AlertTriangle,
  },
  WARNING: {
    color: "#f0b400",
    bg: "rgba(240,180,0,0.1)",
    border: "rgba(240,180,0,0.25)",
    Icon: Zap,
  },
  INFO: {
    color: "#00e5ff",
    bg: "rgba(0,229,255,0.08)",
    border: "rgba(0,229,255,0.2)",
    Icon: Info,
  },
};

function AlertItem({
  alert,
  index,
}: {
  alert: {
    id: string;
    severity: AlertSeverity;
    title: string;
    description: string;
    timestamp: Date;
  };
  index: number;
}) {
  const cfg = SEVERITY_CONFIG[alert.severity];
  const { Icon } = cfg;
  const mins = Math.floor((Date.now() - alert.timestamp.getTime()) / 60000);
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08 }}
      className="flex gap-3 p-3 rounded"
      style={{ background: cfg.bg, border: `1px solid ${cfg.border}` }}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: cfg.color }} />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span
            className="font-ev-heading text-[12px] tracking-wider"
            style={{ color: cfg.color }}
          >
            {alert.title}
          </span>
          <span
            className="font-ev-mono text-[10px]"
            style={{ color: "#6a8099" }}
          >
            {mins}m ago
          </span>
        </div>
        <p
          className="font-ev-mono text-[11px] mt-0.5 leading-relaxed"
          style={{ color: "#6a8099" }}
        >
          {alert.description}
        </p>
      </div>
    </motion.div>
  );
}

function StatCard({
  label,
  value,
  suffix,
  color,
  Icon,
  delay,
}: {
  label: string;
  value: number;
  suffix?: string;
  color: string;
  Icon: React.ComponentType<{
    className?: string;
    style?: React.CSSProperties;
  }>;
  delay: number;
}) {
  const displayed = useCountUp(value, 1200, true);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="flex-1 min-w-0 rounded-lg p-4"
      style={{
        background: `${color}0d`,
        border: `1px solid ${color}30`,
        boxShadow: `0 0 15px ${color}10`,
      }}
    >
      <Icon className="w-5 h-5 mb-2" style={{ color }} />
      <p className="font-ev-heading text-2xl tracking-wider" style={{ color }}>
        {displayed}
        {suffix}
      </p>
      <p className="font-ev-mono text-[11px] mt-1" style={{ color: "#6a8099" }}>
        {label}
      </p>
    </motion.div>
  );
}

export function AnalysisDashboard() {
  const { activeCase } = useCaseContext();
  const results = activeCase?.analysisResults;
  if (!results) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-4 mb-4 rounded-lg overflow-hidden"
      style={{
        background: "rgba(12,20,32,0.6)",
        border: "1px solid rgba(0,229,255,0.15)",
      }}
    >
      <div
        className="px-4 py-3"
        style={{ borderBottom: "1px solid rgba(0,229,255,0.1)" }}
      >
        <div className="flex items-center gap-2">
          <CheckCircle className="w-4 h-4" style={{ color: "#00e5ff" }} />
          <span
            className="font-ev-heading tracking-widest text-[13px]"
            style={{ color: "#e8edf5" }}
          >
            ANALYSIS RESULTS
          </span>
          <span
            className="ml-auto font-ev-mono text-[10px] px-2 py-0.5 rounded"
            style={{
              background: "rgba(0,229,255,0.1)",
              color: "#00e5ff",
              border: "1px solid rgba(0,229,255,0.25)",
            }}
          >
            AI CONFIDENCE {results.aiConfidence.toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Evidence Processed"
            value={results.evidenceProcessed}
            color="#00e5ff"
            Icon={CheckCircle}
            delay={0}
          />
          <StatCard
            label="Contradictions"
            value={results.contradictionsDetected}
            color="#ff3b6b"
            Icon={AlertTriangle}
            delay={0.1}
          />
          <StatCard
            label="Entities Found"
            value={results.entitiesIdentified}
            color="#f0b400"
            Icon={Zap}
            delay={0.2}
          />
          <StatCard
            label="AI Confidence"
            value={Math.round(results.aiConfidence)}
            suffix="%"
            color="#00e5ff"
            Icon={Info}
            delay={0.3}
          />
        </div>
        <div>
          <p
            className="font-ev-mono text-[10px] mb-2 uppercase tracking-widest"
            style={{ color: "#6a8099" }}
          >
            Live Alert Feed
          </p>
          <div className="space-y-2">
            {results.alerts.map((alert, i) => (
              <AlertItem key={alert.id} alert={alert} index={i} />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
