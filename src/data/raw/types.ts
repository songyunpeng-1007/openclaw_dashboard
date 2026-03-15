export interface RawTokenSample {
  at: string;
  totalTokens: number;
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningOutputTokens: number;
  lastTurnTotalTokens: number;
}

export interface RawSessionRecord {
  id: string;
  startedAt: string;
  lastUpdatedAt: string;
  cwd: string;
  originator: string;
  modelProvider: string;
  cliVersion: string;
  tokenSamples: RawTokenSample[];
}

export interface RawSessionSnapshot {
  source: string;
  collectedAt: string;
  sessions: RawSessionRecord[];
}

