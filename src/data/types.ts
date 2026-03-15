export type AgentStatus = "online" | "busy" | "offline";

export type EventSeverity = "info" | "warn" | "error";
export type DataMode = "real" | "fallback-mock";
export type DataSourceKind = "real" | "mock";
export type ActivitySource = "real" | "inferred" | "fallback";

export interface TrendPoint {
  hour: string;
  totalTokens: number;
}

export interface AgentEvent {
  id: string;
  at: string;
  severity: EventSeverity;
  message: string;
}

export interface AgentRecord {
  id: string;
  name: string;
  group: string;
  status: AgentStatus;
  source: DataSourceKind;
  lastActiveAt: string;
  lastActiveLabel: string;
  tokensToday: number;
  trend: TrendPoint[];
  recentEvents: AgentEvent[];
  currentActivity: string;
  activitySource: ActivitySource;
  lastMessageSnippet?: string;
  lastAction?: string;
  lastTaskSummary?: string;
}

export interface DashboardSummary {
  online: number;
  busy: number;
  offline: number;
  totalTokens: number;
}

export interface DashboardMeta {
  mode: DataMode;
  source: string;
  reason?: string;
}

export interface DashboardData {
  generatedAt: string;
  meta: DashboardMeta;
  summary: DashboardSummary;
  globalTrend: TrendPoint[];
  agents: AgentRecord[];
  groups: string[];
}
