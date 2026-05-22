import { BarChart2, Clock, ScanSearch, Users } from "lucide-react";
import { motion } from "motion/react";
import { useCaseContext } from "../context/CaseContext";
import type { TabId } from "../types";

const TABS: {
  id: TabId;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "timeline", label: "Timeline", Icon: Clock },
  { id: "suspect-graph", label: "Suspect Graph", Icon: Users },
  { id: "ocr-analysis", label: "OCR Analysis", Icon: ScanSearch },
  { id: "suspicion-scores", label: "Suspicion Scores", Icon: BarChart2 },
];

export function TabBar() {
  const { state, dispatch } = useCaseContext();
  return (
    <div
      className="flex"
      style={{
        background: "rgba(3,5,8,0.95)",
        borderBottom: "1px solid rgba(0,229,255,0.12)",
        backdropFilter: "blur(8px)",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}
    >
      {TABS.map((tab) => {
        const { Icon } = tab;
        const isActive = state.activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            data-ocid={`tab.${tab.id}`}
            onClick={() => dispatch({ type: "SET_TAB", tab: tab.id })}
            className="relative flex items-center gap-2 px-5 py-3.5 transition-smooth flex-1 justify-center"
            style={{ color: isActive ? "#00e5ff" : "#6a8099" }}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="font-ev-heading tracking-widest text-[12px] hidden sm:block">
              {tab.label.toUpperCase()}
            </span>
            {isActive && (
              <motion.div
                layoutId="tab-active"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00e5ff]"
                style={{ boxShadow: "0 0 8px rgba(0,229,255,0.8)" }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
