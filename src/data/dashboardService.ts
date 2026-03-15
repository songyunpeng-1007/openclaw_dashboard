import { getMockDashboardData } from "@/data/adapter";
import { loadRawSessionSnapshot } from "@/data/raw/codexSessionsSource";
import { adaptSessionsToDashboard } from "@/data/real/dashboardAdapter";

function toFallbackReason(error: unknown) {
  if (error instanceof Error && error.message.trim().length > 0) {
    return `Real source unavailable: ${error.message}`;
  }

  return "Real source unavailable due to unknown error.";
}

export async function loadDashboardData() {
  try {
    const snapshot = await loadRawSessionSnapshot();

    if (snapshot.sessions.length === 0) {
      return getMockDashboardData("No sessions discovered from local codex source.");
    }

    return adaptSessionsToDashboard(snapshot.sessions, snapshot.source);
  } catch (error) {
    return getMockDashboardData(toFallbackReason(error));
  }
}

export async function loadAgentById(agentId: string) {
  const dashboard = await loadDashboardData();
  return dashboard.agents.find((agent) => agent.id === agentId);
}

