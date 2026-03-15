export type AgentStatus = "online" | "offline" | "busy";

export interface AgentOverview {
  id: string;
  name: string;
  status: AgentStatus;
  lastActive: string;
}

export interface TokenUsage {
  input: number;
  output: number;
  total: number;
}

export interface TrendPoint {
  hour: string;
  totalTokens: number;
}

export const agentOverviews: AgentOverview[] = [
  { id: "agent-1", name: "planner-agent", status: "online", lastActive: "2 分钟前" },
  { id: "agent-2", name: "crawler-agent", status: "busy", lastActive: "刚刚" },
  { id: "agent-3", name: "report-agent", status: "offline", lastActive: "1 小时前" },
  { id: "agent-4", name: "alert-agent", status: "online", lastActive: "8 分钟前" }
];

export const tokenUsageToday: TokenUsage = {
  input: 182340,
  output: 93780,
  total: 276120
};

export const tokenTrend: TrendPoint[] = [
  { hour: "09:00", totalTokens: 18400 },
  { hour: "10:00", totalTokens: 21900 },
  { hour: "11:00", totalTokens: 26700 },
  { hour: "12:00", totalTokens: 23100 },
  { hour: "13:00", totalTokens: 29500 },
  { hour: "14:00", totalTokens: 32400 }
];
