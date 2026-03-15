import type { AgentRecord, TrendPoint } from "@/data/types";

export const mockGlobalTrend: TrendPoint[] = [
  { hour: "09:00", totalTokens: 18400 },
  { hour: "10:00", totalTokens: 21900 },
  { hour: "11:00", totalTokens: 26700 },
  { hour: "12:00", totalTokens: 23100 },
  { hour: "13:00", totalTokens: 29500 },
  { hour: "14:00", totalTokens: 32400 }
];

export const mockAgents: AgentRecord[] = [
  {
    id: "agent-1",
    name: "planner-agent",
    group: "Scheduling",
    status: "online",
    source: "mock",
    lastActiveAt: "2026-03-15T14:08:00.000Z",
    lastActiveLabel: "2 minutes ago",
    tokensToday: 73120,
    trend: [
      { hour: "09:00", totalTokens: 5800 },
      { hour: "10:00", totalTokens: 9200 },
      { hour: "11:00", totalTokens: 11200 },
      { hour: "12:00", totalTokens: 9800 },
      { hour: "13:00", totalTokens: 12400 },
      { hour: "14:00", totalTokens: 14720 }
    ],
    recentEvents: [
      { id: "e-101", at: "14:04", severity: "info", message: "Generated work plan for campaign-17." },
      { id: "e-102", at: "13:48", severity: "warn", message: "Retry on dependency service timeout (1/3)." },
      { id: "e-103", at: "13:16", severity: "info", message: "Planner queue depth returned to normal." }
    ],
    currentActivity: "Fallback activity: generating schedule plan for campaign-17.",
    activitySource: "fallback",
    lastMessageSnippet: "Generated work plan for campaign-17.",
    lastAction: "planner queue normalized",
    lastTaskSummary: "campaign-17 work plan prepared"
  },
  {
    id: "agent-2",
    name: "crawler-agent",
    group: "Ingestion",
    status: "busy",
    source: "mock",
    lastActiveAt: "2026-03-15T14:09:00.000Z",
    lastActiveLabel: "just now",
    tokensToday: 96540,
    trend: [
      { hour: "09:00", totalTokens: 7900 },
      { hour: "10:00", totalTokens: 10800 },
      { hour: "11:00", totalTokens: 13800 },
      { hour: "12:00", totalTokens: 12700 },
      { hour: "13:00", totalTokens: 16400 },
      { hour: "14:00", totalTokens: 24940 }
    ],
    recentEvents: [
      { id: "e-201", at: "14:09", severity: "info", message: "Ingested 132 pages from source-bucket." },
      { id: "e-202", at: "13:59", severity: "warn", message: "Rate limit warning from external API." },
      { id: "e-203", at: "13:40", severity: "info", message: "Parser switched to incremental mode." }
    ],
    currentActivity: "Fallback activity: ingesting pages from source-bucket.",
    activitySource: "fallback",
    lastMessageSnippet: "Ingested 132 pages from source-bucket.",
    lastAction: "parser incremental mode",
    lastTaskSummary: "ingestion batch in progress"
  },
  {
    id: "agent-3",
    name: "report-agent",
    group: "Reporting",
    status: "offline",
    source: "mock",
    lastActiveAt: "2026-03-15T13:02:00.000Z",
    lastActiveLabel: "1 hour ago",
    tokensToday: 41820,
    trend: [
      { hour: "09:00", totalTokens: 2800 },
      { hour: "10:00", totalTokens: 4500 },
      { hour: "11:00", totalTokens: 5700 },
      { hour: "12:00", totalTokens: 3600 },
      { hour: "13:00", totalTokens: 5100 },
      { hour: "14:00", totalTokens: 20120 }
    ],
    recentEvents: [
      { id: "e-301", at: "13:02", severity: "error", message: "Worker exited unexpectedly." },
      { id: "e-302", at: "12:57", severity: "warn", message: "Report render exceeded timeout threshold." },
      { id: "e-303", at: "12:10", severity: "info", message: "Completed daily KPI digest." }
    ],
    currentActivity: "Fallback activity: unavailable.",
    activitySource: "fallback",
    lastMessageSnippet: "Worker exited unexpectedly.",
    lastAction: "report worker stopped",
    lastTaskSummary: "daily KPI digest completed before failure"
  },
  {
    id: "agent-4",
    name: "alert-agent",
    group: "Operations",
    status: "online",
    source: "mock",
    lastActiveAt: "2026-03-15T14:00:00.000Z",
    lastActiveLabel: "8 minutes ago",
    tokensToday: 64640,
    trend: [
      { hour: "09:00", totalTokens: 1900 },
      { hour: "10:00", totalTokens: 1400 },
      { hour: "11:00", totalTokens: 2000 },
      { hour: "12:00", totalTokens: 3000 },
      { hour: "13:00", totalTokens: 5600 },
      { hour: "14:00", totalTokens: 50740 }
    ],
    recentEvents: [
      { id: "e-401", at: "14:00", severity: "info", message: "Sent alert digest to on-call channel." },
      { id: "e-402", at: "13:31", severity: "info", message: "Suppressed duplicate CPU alerts for 15m window." },
      { id: "e-403", at: "12:46", severity: "warn", message: "Webhook latency above SLO for 3 minutes." }
    ],
    currentActivity: "Fallback activity: dispatching alert digest to on-call.",
    activitySource: "fallback",
    lastMessageSnippet: "Sent alert digest to on-call channel.",
    lastAction: "duplicate alert suppression",
    lastTaskSummary: "on-call digest delivered"
  }
];
