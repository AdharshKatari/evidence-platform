import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useReducer,
} from "react";
import {
  ANALYSIS_STATUS_SEQUENCE,
  INITIAL_CASES,
  generateMockAnalysis,
} from "../data/mockData";
import type {
  Case,
  CaseStatus,
  Classification,
  EvidenceFile,
  TabId,
} from "../types";

interface CaseState {
  cases: Case[];
  activeCaseId: string | null;
  activeTab: TabId;
  sidebarOpen: boolean;
  showCreateModal: boolean;
}

type Action =
  | { type: "SELECT_CASE"; id: string }
  | { type: "SET_TAB"; tab: TabId }
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "SET_SIDEBAR"; open: boolean }
  | { type: "SHOW_CREATE_MODAL"; show: boolean }
  | { type: "CREATE_CASE"; name: string; classification: Classification }
  | { type: "UPDATE_CASE_STATUS"; id: string; status: CaseStatus }
  | { type: "ADD_EVIDENCE"; caseId: string; files: EvidenceFile[] }
  | { type: "START_ANALYSIS"; caseId: string }
  | {
      type: "UPDATE_ANALYSIS_PROGRESS";
      caseId: string;
      progress: number;
      status: string;
    }
  | { type: "COMPLETE_ANALYSIS"; caseId: string };

function buildInitialCases(): Case[] {
  return INITIAL_CASES.map((c, i) => ({
    ...c,
    evidence: [],
    isAnalyzing: false,
    analysisProgress: 0,
    analysisStatus: "",
    analysisResults: i === 0 ? generateMockAnalysis(c.id) : undefined,
  }));
}

const initialState: CaseState = {
  cases: buildInitialCases(),
  activeCaseId: INITIAL_CASES[0].id,
  activeTab: "timeline",
  sidebarOpen: true,
  showCreateModal: false,
};

function caseReducer(state: CaseState, action: Action): CaseState {
  switch (action.type) {
    case "SELECT_CASE":
      return { ...state, activeCaseId: action.id, activeTab: "timeline" };
    case "SET_TAB":
      return { ...state, activeTab: action.tab };
    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case "SET_SIDEBAR":
      return { ...state, sidebarOpen: action.open };
    case "SHOW_CREATE_MODAL":
      return { ...state, showCreateModal: action.show };
    case "CREATE_CASE": {
      const newCase: Case = {
        id: `EVD-2027-${String(Math.floor(1000 + Math.random() * 9000))}`,
        name: action.name,
        classification: action.classification,
        status: "ACTIVE",
        createdAt: new Date(),
        updatedAt: new Date(),
        evidence: [],
        isAnalyzing: false,
        analysisProgress: 0,
        analysisStatus: "",
      };
      return {
        ...state,
        cases: [newCase, ...state.cases],
        activeCaseId: newCase.id,
        showCreateModal: false,
      };
    }
    case "UPDATE_CASE_STATUS":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.id
            ? { ...c, status: action.status, updatedAt: new Date() }
            : c,
        ),
      };
    case "ADD_EVIDENCE":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.caseId
            ? {
                ...c,
                evidence: [...c.evidence, ...action.files],
                updatedAt: new Date(),
              }
            : c,
        ),
      };
    case "START_ANALYSIS":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.caseId
            ? {
                ...c,
                isAnalyzing: true,
                analysisProgress: 0,
                analysisStatus: ANALYSIS_STATUS_SEQUENCE[0],
              }
            : c,
        ),
      };
    case "UPDATE_ANALYSIS_PROGRESS":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.caseId
            ? {
                ...c,
                analysisProgress: action.progress,
                analysisStatus: action.status,
              }
            : c,
        ),
      };
    case "COMPLETE_ANALYSIS":
      return {
        ...state,
        cases: state.cases.map((c) =>
          c.id === action.caseId
            ? {
                ...c,
                isAnalyzing: false,
                analysisProgress: 100,
                analysisStatus: "ANALYSIS COMPLETE",
                analysisResults: generateMockAnalysis(c.id),
                updatedAt: new Date(),
              }
            : c,
        ),
      };
    default:
      return state;
  }
}

interface CaseContextValue {
  state: CaseState;
  activeCase: Case | null;
  dispatch: React.Dispatch<Action>;
  runAnalysis: (caseId: string) => void;
}

const CaseContext = createContext<CaseContextValue | null>(null);

export function CaseProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(caseReducer, initialState);
  const activeCase =
    state.cases.find((c) => c.id === state.activeCaseId) ?? null;

  const runAnalysis = useCallback((caseId: string) => {
    dispatch({ type: "START_ANALYSIS", caseId });
    const totalDuration = 4000;
    const steps = ANALYSIS_STATUS_SEQUENCE.length;
    const stepDuration = totalDuration / steps;
    ANALYSIS_STATUS_SEQUENCE.forEach((status, i) => {
      setTimeout(
        () => {
          const progress = Math.round(((i + 1) / steps) * 100);
          dispatch({
            type: "UPDATE_ANALYSIS_PROGRESS",
            caseId,
            progress,
            status,
          });
        },
        stepDuration * (i + 1),
      );
    });
    setTimeout(
      () => dispatch({ type: "COMPLETE_ANALYSIS", caseId }),
      totalDuration + 200,
    );
  }, []);

  return (
    <CaseContext.Provider value={{ state, activeCase, dispatch, runAnalysis }}>
      {children}
    </CaseContext.Provider>
  );
}

export function useCaseContext() {
  const ctx = useContext(CaseContext);
  if (!ctx) throw new Error("useCaseContext must be used within CaseProvider");
  return ctx;
}
