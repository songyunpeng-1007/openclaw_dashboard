import { mockAgents, mockGlobalTrend } from "@/data/mockSource";
import type { AgentRecord, AgentStatus, DashboardData } from "@/data/types";

export interface AgentFilters {
  status: AgentStatus | "all";
  group: string | "all";
  query: string;
}

function sortGroups(groups: string[]) {
  return [...groups].sort((a, b) => a.localeCompare(b));
}

export function getMockDashboardData(reason = "Real source unavailable."): DashboardData {
  const summary = mockAgents.reduce(
    (acc, agent) => {
      acc[agent.status] += 1;
      acc.totalTokens += agent.tokensToday;
      return acc;
    },
    {
      online: 0,
      busy: 0,
      offline: 0,
      totalTokens: 0
    }
  );

  const groups = sortGroups(Array.from(new Set(mockAgents.map((agent) => agent.group))));

  return {
    generatedAt: new Date().toISOString(),
    meta: {
      mode: "fallback-mock",
      source: "mockSource",
      reason
    },
    summary,
    globalTrend: mockGlobalTrend,
    agents: mockAgents,
    groups
  };
}

export function filterAgents(agents: AgentRecord[], filters: AgentFilters) {
  const keyword = filters.query.trim().toLowerCase();

  return agents.filter((agent) => {
    const statusPass = filters.status === "all" || agent.status === filters.status;
    const groupPass = filters.group === "all" || agent.group === filters.group;
    const textPass =
      keyword.length === 0 ||
      agent.name.toLowerCase().includes(keyword) ||
      agent.id.toLowerCase().includes(keyword);

    return statusPass && groupPass && textPass;
  });
}

export function getMockAgentById(agentId: string) {
  return mockAgents.find((agent) => agent.id === agentId);
}

