// Legacy compatibility exports for MVP code paths.
import { getMockDashboardData } from "@/data/adapter";

const dashboard = getMockDashboardData();

export const agentOverviews = dashboard.agents;
export const tokenTrend = dashboard.globalTrend;
export const tokenUsageToday = {
  input: Math.round(dashboard.summary.totalTokens * 0.66),
  output: Math.round(dashboard.summary.totalTokens * 0.34),
  total: dashboard.summary.totalTokens
};

export type AgentStatus = (typeof dashboard.agents)[number]["status"];

