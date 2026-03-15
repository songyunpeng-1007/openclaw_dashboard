import type { RawSessionRecord, RawTokenSample } from "@/data/raw/types";
import type { ActivitySource, AgentEvent, AgentRecord, AgentStatus, DashboardData, TrendPoint } from "@/data/types";

function sortGroups(groups: string[]) {
  return [...groups].sort((a, b) => a.localeCompare(b));
}

function normalizeSnippet(input: string, max = 220) {
  const normalized = input.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return "";
  }

  return normalized.length > max ? `${normalized.slice(0, max - 3)}...` : normalized;
}

function toHourLabel(isoTimestamp: string) {
  return new Date(isoTimestamp).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
}

function toSessionName(cwd: string, sessionId: string) {
  const normalized = cwd.replace(/\\/g, "/");
  const segments = normalized.split("/").filter((segment) => segment.length > 0);
  const lastSegment = segments[segments.length - 1];
  return lastSegment || `session-${sessionId.slice(0, 8)}`;
}

function toGroup(cwd: string) {
  const normalized = cwd.replace(/\\/g, "/");
  const segments = normalized.split("/").filter((segment) => segment.length > 0);
  if (segments.length < 2) {
    return "Workspace";
  }

  return segments[segments.length - 2];
}

function formatRelativeLabel(isoTimestamp: string, now: Date) {
  const deltaMs = now.getTime() - Date.parse(isoTimestamp);
  const deltaMinutes = Math.max(Math.floor(deltaMs / 60_000), 0);

  if (deltaMinutes <= 0) {
    return "just now";
  }
  if (deltaMinutes === 1) {
    return "1 minute ago";
  }
  if (deltaMinutes < 60) {
    return `${deltaMinutes} minutes ago`;
  }

  const deltaHours = Math.floor(deltaMinutes / 60);
  if (deltaHours === 1) {
    return "1 hour ago";
  }

  return `${deltaHours} hours ago`;
}

function resolveStatus(isoTimestamp: string, now: Date): AgentStatus {
  const deltaMinutes = Math.max(Math.floor((now.getTime() - Date.parse(isoTimestamp)) / 60_000), 0);

  if (deltaMinutes <= 15) {
    return "busy";
  }
  if (deltaMinutes <= 6 * 60) {
    return "online";
  }

  return "offline";
}

function toTrend(tokenSamples: RawTokenSample[]): TrendPoint[] {
  return tokenSamples.slice(-6).map((sample) => ({
    hour: toHourLabel(sample.at),
    totalTokens: sample.totalTokens
  }));
}

function toEvents(session: RawSessionRecord): AgentEvent[] {
  const points = session.tokenSamples.slice(-3).reverse();

  if (points.length === 0) {
    return [
      {
        id: `${session.id}-event-empty`,
        at: toHourLabel(session.lastUpdatedAt),
        severity: "warn",
        message: "No token_count event found in this session yet."
      }
    ];
  }

  return points.map((point, index) => ({
    id: `${session.id}-event-${index}`,
    at: toHourLabel(point.at),
    severity: "info",
    message: `token_count update: total=${point.totalTokens.toLocaleString("en-US")}, lastTurn=${point.lastTurnTotalTokens.toLocaleString("en-US")}`
  }));
}

function toReadableToolAction(input: string) {
  if (!input) {
    return "";
  }

  return normalizeSnippet(`Tool call: ${input}`);
}

function resolveActivity(session: RawSessionRecord, recentEvents: AgentEvent[]) {
  const readable = normalizeSnippet(session.lastReadableActivity);
  const taskSummary = normalizeSnippet(session.lastTaskSummary);
  const toolAction = toReadableToolAction(normalizeSnippet(session.lastToolCall));
  const assistantMessage = normalizeSnippet(session.lastAssistantMessageSnippet);
  const userMessage = normalizeSnippet(session.lastUserMessageSnippet);

  if (readable) {
    return {
      currentActivity: readable,
      activitySource: "real" as ActivitySource,
      lastMessageSnippet: assistantMessage || userMessage || readable,
      lastAction: toolAction,
      lastTaskSummary: taskSummary
    };
  }

  if (taskSummary) {
    return {
      currentActivity: normalizeSnippet(`Task summary: ${taskSummary}`),
      activitySource: "real" as ActivitySource,
      lastMessageSnippet: assistantMessage || userMessage,
      lastAction: toolAction,
      lastTaskSummary: taskSummary
    };
  }

  if (toolAction) {
    return {
      currentActivity: toolAction,
      activitySource: "real" as ActivitySource,
      lastMessageSnippet: assistantMessage || userMessage,
      lastAction: toolAction,
      lastTaskSummary: taskSummary
    };
  }

  if (assistantMessage || userMessage) {
    const message = assistantMessage || userMessage;
    return {
      currentActivity: normalizeSnippet(`Recent message: ${message}`),
      activitySource: "real" as ActivitySource,
      lastMessageSnippet: message,
      lastAction: toolAction,
      lastTaskSummary: taskSummary
    };
  }

  if (recentEvents.length > 0) {
    return {
      currentActivity: normalizeSnippet(`Recent event: ${recentEvents[0].message}`),
      activitySource: "inferred" as ActivitySource,
      lastMessageSnippet: "",
      lastAction: recentEvents[0].message,
      lastTaskSummary: taskSummary
    };
  }

  return {
    currentActivity: "unavailable",
    activitySource: "fallback" as ActivitySource,
    lastMessageSnippet: "",
    lastAction: "",
    lastTaskSummary: taskSummary
  };
}

function toAgent(session: RawSessionRecord, now: Date): AgentRecord {
  const latestPoint = session.tokenSamples[session.tokenSamples.length - 1];
  const trend = toTrend(session.tokenSamples);
  const recentEvents = toEvents(session);
  const activity = resolveActivity(session, recentEvents);

  return {
    id: session.id,
    name: toSessionName(session.cwd, session.id),
    group: toGroup(session.cwd),
    status: resolveStatus(session.lastUpdatedAt, now),
    source: "real",
    lastActiveAt: session.lastUpdatedAt,
    lastActiveLabel: formatRelativeLabel(session.lastUpdatedAt, now),
    tokensToday: latestPoint?.totalTokens ?? 0,
    trend,
    recentEvents,
    currentActivity: activity.currentActivity,
    activitySource: activity.activitySource,
    lastMessageSnippet: activity.lastMessageSnippet,
    lastAction: activity.lastAction,
    lastTaskSummary: activity.lastTaskSummary
  };
}

function buildGlobalTrend(agents: AgentRecord[]) {
  const hourToTotal = new Map<string, number>();

  for (const agent of agents) {
    for (const point of agent.trend) {
      hourToTotal.set(point.hour, (hourToTotal.get(point.hour) ?? 0) + point.totalTokens);
    }
  }

  return Array.from(hourToTotal.entries())
    .map(([hour, totalTokens]) => ({ hour, totalTokens }))
    .sort((a, b) => a.hour.localeCompare(b.hour))
    .slice(-6);
}

export function adaptSessionsToDashboard(sessions: RawSessionRecord[], source: string): DashboardData {
  const now = new Date();
  const agents = sessions
    .slice()
    .sort((a, b) => Date.parse(b.lastUpdatedAt) - Date.parse(a.lastUpdatedAt))
    .map((session) => toAgent(session, now));

  const summary = agents.reduce(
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

  const groups = sortGroups(Array.from(new Set(agents.map((agent) => agent.group))));

  return {
    generatedAt: now.toISOString(),
    meta: {
      mode: "real",
      source
    },
    summary,
    globalTrend: buildGlobalTrend(agents),
    agents,
    groups
  };
}
