// Core types for EVIDENCE platform

export type Classification = "CONFIDENTIAL" | "SECRET" | "TOP SECRET";
export type CaseStatus = "ACTIVE" | "PENDING" | "CLOSED" | "ARCHIVED";
export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AlertSeverity = "INFO" | "WARNING" | "CRITICAL";
export type EntityType =
  | "PERSON"
  | "LOCATION"
  | "TIME"
  | "CONTACT"
  | "ORGANIZATION"
  | "VEHICLE";
export type TabId =
  | "timeline"
  | "suspect-graph"
  | "ocr-analysis"
  | "suspicion-scores";

export interface EvidenceFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  file: File;
  preview?: string;
}

export interface Entity {
  id: string;
  text: string;
  type: EntityType;
  confidence: number;
  sourceFileId?: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: Date;
  title: string;
  description: string;
  isContradiction: boolean;
  contradictionNote?: string;
  suspectIds: string[];
  entityIds: string[];
}

export interface Suspect {
  id: string;
  name: string;
  alias?: string;
  role: string;
  suspicionScore: number;
  riskLevel: RiskLevel;
  connections: string[];
  mentions: number;
  lastSeen?: string;
  x?: number;
  y?: number;
}

export interface OCRBlock {
  id: string;
  text: string;
  sender?: string;
  timestamp?: string;
  entities: Entity[];
  isHighlighted: boolean;
}

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  timestamp: Date;
  caseId: string;
}

export interface AnalysisResults {
  evidenceProcessed: number;
  contradictionsDetected: number;
  entitiesIdentified: number;
  aiConfidence: number;
  suspects: Suspect[];
  timeline: TimelineEvent[];
  entities: Entity[];
  ocrBlocks: OCRBlock[];
  alerts: Alert[];
}

export interface Case {
  id: string;
  name: string;
  classification: Classification;
  status: CaseStatus;
  createdAt: Date;
  updatedAt: Date;
  evidence: EvidenceFile[];
  analysisResults?: AnalysisResults;
  isAnalyzing: boolean;
  analysisProgress: number;
  analysisStatus: string;
}
