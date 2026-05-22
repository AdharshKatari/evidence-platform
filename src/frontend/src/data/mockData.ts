import type {
  Alert,
  AnalysisResults,
  Case,
  Entity,
  OCRBlock,
  Suspect,
  TimelineEvent,
} from "../types";

export function generateMockSuspects(): Suspect[] {
  return [
    {
      id: "s1",
      name: "Viktor Marchenko",
      alias: "GHOST",
      role: "Primary Suspect",
      suspicionScore: 94,
      riskLevel: "CRITICAL",
      connections: ["s2", "s3", "s5"],
      mentions: 47,
      lastSeen: "Jan 18, 2027 02:34",
    },
    {
      id: "s2",
      name: "Nadiya Kovach",
      alias: "ECLIPSE",
      role: "Financial Coordinator",
      suspicionScore: 78,
      riskLevel: "HIGH",
      connections: ["s1", "s4"],
      mentions: 31,
      lastSeen: "Jan 17, 2027 19:10",
    },
    {
      id: "s3",
      name: "Dmitri Sokolov",
      alias: "IRON",
      role: "Logistics Handler",
      suspicionScore: 65,
      riskLevel: "HIGH",
      connections: ["s1", "s6"],
      mentions: 22,
      lastSeen: "Jan 15, 2027 11:22",
    },
    {
      id: "s4",
      name: "Alena Brecht",
      role: "Known Associate",
      suspicionScore: 42,
      riskLevel: "MEDIUM",
      connections: ["s2", "s5"],
      mentions: 14,
      lastSeen: "Jan 10, 2027 08:55",
    },
    {
      id: "s5",
      name: "Taras Lysenko",
      alias: "CIPHER",
      role: "Technical Operator",
      suspicionScore: 71,
      riskLevel: "HIGH",
      connections: ["s1", "s4", "s7"],
      mentions: 28,
      lastSeen: "Jan 18, 2027 00:15",
    },
    {
      id: "s6",
      name: "Petra Holub",
      role: "Surveillance Target",
      suspicionScore: 29,
      riskLevel: "MEDIUM",
      connections: ["s3"],
      mentions: 8,
      lastSeen: "Jan 12, 2027 14:30",
    },
    {
      id: "s7",
      name: "Oleg Karpin",
      alias: "WRAITH",
      role: "Unknown Role",
      suspicionScore: 55,
      riskLevel: "MEDIUM",
      connections: ["s5"],
      mentions: 11,
      lastSeen: "Jan 16, 2027 23:47",
    },
  ];
}

export function generateMockTimeline(): TimelineEvent[] {
  return [
    {
      id: "e1",
      timestamp: new Date("2027-01-05T08:00:00"),
      title: "Initial contact established",
      description:
        "Encrypted comms channel created between GHOST and ECLIPSE via Signal proxy.",
      isContradiction: false,
      suspectIds: ["s1", "s2"],
      entityIds: ["en1"],
    },
    {
      id: "e2",
      timestamp: new Date("2027-01-08T14:22:00"),
      title: "Financial transfer #7741 routed",
      description:
        '\u20ac340,000 moved through shell corp "Nexvira Holdings" — Warsaw to Zurich.',
      isContradiction: false,
      suspectIds: ["s2"],
      entityIds: ["en2", "en5"],
    },
    {
      id: "e3",
      timestamp: new Date("2027-01-10T09:15:00"),
      title: "IRON meets unknown contact",
      description:
        "Surveillance footage places Sokolov at Café Braunau, Vienna. No corroborating evidence in phone records.",
      isContradiction: true,
      contradictionNote:
        "Phone records show Sokolov in Kyiv same day — location conflict flagged",
      suspectIds: ["s3"],
      entityIds: ["en3"],
    },
    {
      id: "e4",
      timestamp: new Date("2027-01-12T20:45:00"),
      title: "Encrypted file cache extracted",
      description:
        "Technical sweep recovered 4.2 GB of encrypted archives from laptop registered to Petra Holub.",
      isContradiction: false,
      suspectIds: ["s6"],
      entityIds: ["en4"],
    },
    {
      id: "e5",
      timestamp: new Date("2027-01-14T03:10:00"),
      title: "CIPHER goes dark — comms blackout",
      description:
        "All monitored channels for Lysenko go silent. VPN activity spikes to 7 simultaneous sessions.",
      isContradiction: false,
      suspectIds: ["s5"],
      entityIds: [],
    },
    {
      id: "e6",
      timestamp: new Date("2027-01-15T11:33:00"),
      title: "Cross-border vehicle spotted",
      description:
        "Black SUV plate KH-8821-UA confirmed at Slovak border checkpoint heading west.",
      isContradiction: false,
      suspectIds: ["s3"],
      entityIds: ["en6"],
    },
    {
      id: "e7",
      timestamp: new Date("2027-01-17T16:04:00"),
      title: "GHOST resurfaces — new comms pattern",
      description:
        "Marchenko reestablishes contact using rotating burner devices. Message content partially recovered.",
      isContradiction: true,
      contradictionNote:
        "Earlier intercept placed GHOST in Prague — transit time incompatible",
      suspectIds: ["s1", "s5"],
      entityIds: ["en1", "en7"],
    },
    {
      id: "e8",
      timestamp: new Date("2027-01-18T02:34:00"),
      title: "CRITICAL — Last known activity",
      description:
        "Final confirmed GHOST signal. High confidence exfiltration event imminent per AI threat model.",
      isContradiction: false,
      suspectIds: ["s1"],
      entityIds: ["en1"],
    },
  ];
}

export function generateMockEntities(): Entity[] {
  return [
    { id: "en1", text: "Viktor Marchenko", type: "PERSON", confidence: 98 },
    {
      id: "en2",
      text: "Nexvira Holdings",
      type: "ORGANIZATION",
      confidence: 91,
    },
    {
      id: "en3",
      text: "Café Braunau, Vienna",
      type: "LOCATION",
      confidence: 87,
    },
    { id: "en4", text: "Petra Holub", type: "PERSON", confidence: 95 },
    { id: "en5", text: "Jan 08 14:22 UTC", type: "TIME", confidence: 99 },
    { id: "en6", text: "KH-8821-UA", type: "VEHICLE", confidence: 82 },
    { id: "en7", text: "+380-97-443-1120", type: "CONTACT", confidence: 93 },
    { id: "en8", text: "Warsaw", type: "LOCATION", confidence: 96 },
    { id: "en9", text: "Zurich", type: "LOCATION", confidence: 96 },
    { id: "en10", text: "Taras Lysenko", type: "PERSON", confidence: 94 },
  ];
}

export function generateMockOCRBlocks(): OCRBlock[] {
  return [
    {
      id: "ocr1",
      sender: "GHOST",
      timestamp: "14 Jan 03:11",
      text: "Transfer is confirmed. Use the Braunau drop before 0600 or abort entirely.",
      entities: [
        { id: "en3", text: "Braunau", type: "LOCATION", confidence: 87 },
        { id: "en5", text: "0600", type: "TIME", confidence: 99 },
      ],
      isHighlighted: true,
    },
    {
      id: "ocr2",
      sender: "ECLIPSE",
      timestamp: "14 Jan 03:14",
      text: "Understood. Holub will not be at the location. Nexvira confirmed clean.",
      entities: [
        { id: "en4", text: "Holub", type: "PERSON", confidence: 95 },
        { id: "en2", text: "Nexvira", type: "ORGANIZATION", confidence: 91 },
      ],
      isHighlighted: false,
    },
    {
      id: "ocr3",
      sender: "GHOST",
      timestamp: "14 Jan 03:17",
      text: "IRON is in Vienna. I verified. Call +380-97-443-1120 if package delayed.",
      entities: [
        { id: "en3", text: "Vienna", type: "LOCATION", confidence: 87 },
        {
          id: "en7",
          text: "+380-97-443-1120",
          type: "CONTACT",
          confidence: 93,
        },
      ],
      isHighlighted: true,
    },
    {
      id: "ocr4",
      sender: "CIPHER",
      timestamp: "14 Jan 03:22",
      text: "All channels dark at 0400. WRAITH handles the Kyiv extraction. No trace protocol active.",
      entities: [{ id: "en8", text: "Kyiv", type: "LOCATION", confidence: 96 }],
      isHighlighted: false,
    },
    {
      id: "ocr5",
      sender: "ECLIPSE",
      timestamp: "14 Jan 03:29",
      text: "\u20ac340k cleared. Routed via Warsaw to Zurich. Secondary account activated. Timeline holds.",
      entities: [
        { id: "en8", text: "Warsaw", type: "LOCATION", confidence: 96 },
        { id: "en9", text: "Zurich", type: "LOCATION", confidence: 96 },
      ],
      isHighlighted: true,
    },
  ];
}

export function generateMockAlerts(caseId: string): Alert[] {
  const now = new Date();
  return [
    {
      id: "a1",
      severity: "CRITICAL",
      title: "EXFILTRATION IMMINENT",
      description:
        "AI threat model exceeds 91% confidence threshold for cross-border movement in < 6 hours.",
      timestamp: new Date(now.getTime() - 3 * 60000),
      caseId,
    },
    {
      id: "a2",
      severity: "CRITICAL",
      title: "TIMELINE CONTRADICTION DETECTED",
      description:
        "Subject IRON cannot be in Vienna and Kyiv within the same 4-hour window.",
      timestamp: new Date(now.getTime() - 12 * 60000),
      caseId,
    },
    {
      id: "a3",
      severity: "WARNING",
      title: "COMMUNICATIONS BLACKOUT — CIPHER",
      description:
        "16-hour silence across all monitored Lysenko channels. Potential counter-surveillance.",
      timestamp: new Date(now.getTime() - 31 * 60000),
      caseId,
    },
    {
      id: "a4",
      severity: "WARNING",
      title: "NEW DEVICE FINGERPRINT",
      description:
        "Unregistered device MAC connected to monitored network at Café Braunau.",
      timestamp: new Date(now.getTime() - 58 * 60000),
      caseId,
    },
    {
      id: "a5",
      severity: "INFO",
      title: "FINANCIAL PATTERN MATCH",
      description:
        "Transfer routing matches signature of 3 prior international laundering operations in database.",
      timestamp: new Date(now.getTime() - 94 * 60000),
      caseId,
    },
  ];
}

export function generateMockAnalysis(caseId: string): AnalysisResults {
  return {
    evidenceProcessed: 23,
    contradictionsDetected: 7,
    entitiesIdentified: 89,
    aiConfidence: 94.7,
    suspects: generateMockSuspects(),
    timeline: generateMockTimeline(),
    entities: generateMockEntities(),
    ocrBlocks: generateMockOCRBlocks(),
    alerts: generateMockAlerts(caseId),
  };
}

export const ANALYSIS_STATUS_SEQUENCE = [
  "INITIALIZING NEURAL PATHWAYS...",
  "SCANNING EVIDENCE ARCHIVE...",
  "EXTRACTING NAMED ENTITIES...",
  "BUILDING TEMPORAL TIMELINE...",
  "DETECTING CONTRADICTIONS...",
  "SCORING SUSPECT RISK LEVELS...",
  "COMPILING RELATIONSHIP GRAPH...",
  "ANALYSIS COMPLETE",
];

export const INITIAL_CASES: Omit<
  Case,
  | "evidence"
  | "analysisResults"
  | "isAnalyzing"
  | "analysisProgress"
  | "analysisStatus"
>[] = [
  {
    id: "EVD-2027-0041",
    name: "Operation Ghost Protocol",
    classification: "TOP SECRET",
    status: "ACTIVE",
    createdAt: new Date("2027-01-05"),
    updatedAt: new Date("2027-01-18"),
  },
  {
    id: "EVD-2026-0312",
    name: "Nexvira Financial Network",
    classification: "SECRET",
    status: "ACTIVE",
    createdAt: new Date("2026-12-12"),
    updatedAt: new Date("2027-01-10"),
  },
  {
    id: "EVD-2026-0298",
    name: "Vienna Crosspoint Surveil.",
    classification: "CONFIDENTIAL",
    status: "PENDING",
    createdAt: new Date("2026-11-30"),
    updatedAt: new Date("2026-12-28"),
  },
  {
    id: "EVD-2026-0201",
    name: "Baltic Corridor Track",
    classification: "CONFIDENTIAL",
    status: "CLOSED",
    createdAt: new Date("2026-09-15"),
    updatedAt: new Date("2026-11-20"),
  },
];
