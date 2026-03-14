export type DimensionStatus = 'idle' | 'pending' | 'complete';

export type UploadedContextFile = {
  id: string;
  fileName: string;
  mimeType: string;
  sizeLabel: string;
  excerpt: string;
};

export type DimensionResult = {
  id: string;
  label: string;
  shortLabel: string;
  status: DimensionStatus;
  posture: 'supportive' | 'contested' | 'fragile';
  confidence: number;
  signal: string;
  primaryRisk: string;
  pressurePoints: string[];
  recommendation: string;
  json: Record<string, unknown>;
};

export type Synthesis = {
  verdict: string;
  summary: string;
  tensionMap: string[];
  blindSpots: string[];
  yieldScore: number;
  recommendedMoves: string[];
};

export type RunRecord = {
  id: string;
  prompt: string;
  startedAt: string;
  dimensions: DimensionResult[];
  synthesis: Synthesis | null;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  variant?: 'decision' | 'follow-up' | 'synthesis';
};
