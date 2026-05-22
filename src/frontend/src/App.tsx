import { AnimatePresence, motion } from "motion/react";
import { AnalysisDashboard } from "./components/AnalysisDashboard";
import { CaseHeader } from "./components/CaseHeader";
import { CreateCaseModal } from "./components/CreateCaseModal";
import { EvidencePanel } from "./components/EvidencePanel";
import { Sidebar } from "./components/Sidebar";
import { TabBar } from "./components/TabBar";
import { CaseProvider, useCaseContext } from "./context/CaseContext";
import { OCRAnalysisTab } from "./pages/OCRAnalysisTab";
import { SuspectGraphTab } from "./pages/SuspectGraphTab";
import { SuspicionScoresTab } from "./pages/SuspicionScoresTab";
import { TimelineTab } from "./pages/TimelineTab";

function TabContent() {
  const { state } = useCaseContext();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={state.activeTab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="flex-1 overflow-y-auto"
      >
        {state.activeTab === "timeline" && <TimelineTab />}
        {state.activeTab === "suspect-graph" && <SuspectGraphTab />}
        {state.activeTab === "ocr-analysis" && <OCRAnalysisTab />}
        {state.activeTab === "suspicion-scores" && <SuspicionScoresTab />}
      </motion.div>
    </AnimatePresence>
  );
}

function Dashboard() {
  const { activeCase } = useCaseContext();
  return (
    <div
      className="sidebar-layout"
      style={{ height: "100vh", overflow: "hidden" }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div
        className="main-content"
        style={{
          height: "100vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Case header */}
        <CaseHeader />

        {/* Scrollable content area */}
        <div
          className="flex-1 overflow-y-auto flex flex-col"
          style={{ background: "#030508" }}
        >
          {/* Sidebar with evidence + analysis cards */}
          <div className="grid-bg">
            <div className="pt-4">
              <EvidencePanel />
              {activeCase?.analysisResults && <AnalysisDashboard />}
            </div>
          </div>

          {/* Tab view */}
          <div className="flex flex-col flex-1">
            <TabBar />
            <TabContent />
          </div>
        </div>
      </div>

      <CreateCaseModal />
    </div>
  );
}

export default function App() {
  return (
    <CaseProvider>
      <Dashboard />
    </CaseProvider>
  );
}
