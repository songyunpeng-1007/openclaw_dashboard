export type AgentStatus = "online" | "busy" | "offline";

export type EventSeverity = "info" | "warn" | "error";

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
  lastActiveLabel: string;
  tokensToday: number;
  trend: TrendPoint[];
  recentEvents: AgentEvent[];
}

export interface DashboardSummary {
  online: number;
  busy: number;
  offline: number;
  totalTokens: number;
}

export interface DashboardData {
  generatedAt: string;
  summary: DashboardSummary;
  globalTrend: TrendPoint[];
  agents: AgentRecord[];
  groups: string[];
}
