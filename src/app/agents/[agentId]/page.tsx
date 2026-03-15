"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ActivitySource, AgentStatus, DashboardData, EventSeverity } from "@/data/types";
import { TokenTrendLineChart } from "@/components/token-trend-line-chart";

const statusStyle: Record<AgentStatus, string> = {
  online: "bg-success/20 text-success border-success/40",
  busy: "bg-warning/20 text-warning border-warning/40",
  offline: "bg-danger/20 text-danger border-danger/40"
};

const severityStyle: Record<EventSeverity, string> = {
  info: "text-sky-300",
  warn: "text-warning",
  error: "text-danger"
};

const activitySourceStyle: Record<ActivitySource, string> = {
  real: "border-success/40 bg-success/20 text-success",
  inferred: "border-warning/40 bg-warning/20 text-warning",
  fallback: "border-slate-500/40 bg-slate-600/20 text-slate-300"
};

const activitySourceLabel: Record<ActivitySource, string> = {
  real: "Real extracted",
  inferred: "Inferred",
  fallback: "Fallback"
};

const numberFmt = new Intl.NumberFormat("en-US");

async function fetchDashboardData() {
  const response = await fetch("/api/dashboard", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load dashboard: HTTP ${response.status}`);
  }

  return (await response.json()) as DashboardData;
}

export default function AgentDetailPage() {
  const params = useParams<{ agentId: string }>();
  const agentId = params.agentId;

  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchDashboardData();
        if (!cancelled) {
          setDashboardData(data);
          setLoadError(null);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Unknown load error");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const agent = useMemo(() => {
    if (!dashboardData) {
      return null;
    }

    return dashboardData.agents.find((item) => item.id === agentId) ?? null;
  }, [agentId, dashboardData]);

  return (
    <main className="dashboard-bg min-h-screen p-6 md:p-10">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {!dashboardData && isLoading ? <section className="card text-sm text-slate-300">Loading agent...</section> : null}

        {loadError ? <section className="card text-sm text-danger">Load error: {loadError}</section> : null}

        {!isLoading && !agent ? (
          <section className="card">
            <p className="text-sm text-slate-300">Agent not found.</p>
            <Link
              href="/"
              className="mt-4 inline-flex rounded-lg border border-border px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
            >
              Back to Dashboard
            </Link>
          </section>
        ) : null}

        {agent && dashboardData ? (
          <>
            <header className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400">Agent Detail</p>
                  <h1 className="text-3xl font-semibold tracking-tight text-white">{agent.name}</h1>
                  <p className="mt-2 text-sm text-slate-400">
                    {agent.id} / {agent.group}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`rounded-full border px-3 py-1 text-sm font-medium ${statusStyle[agent.status]}`}>
                    {agent.status}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-1 text-xs ${
                      dashboardData.meta.mode === "real"
                        ? "border-success/40 bg-success/20 text-success"
                        : "border-warning/40 bg-warning/20 text-warning"
                    }`}
                  >
                    {dashboardData.meta.mode === "real" ? "REAL DATA" : "FALLBACK MOCK"}
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-border bg-slate-900/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-400">Current Activity</p>
                  <span className={`rounded-full border px-2 py-0.5 text-xs ${activitySourceStyle[agent.activitySource]}`}>
                    {activitySourceLabel[agent.activitySource]}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-100">{agent.currentActivity}</p>
                {agent.lastAction ? <p className="mt-2 text-xs text-slate-400">Last Action: {agent.lastAction}</p> : null}
                {agent.lastTaskSummary ? <p className="mt-1 text-xs text-slate-400">Task Summary: {agent.lastTaskSummary}</p> : null}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <article className="rounded-xl border border-border bg-slate-900/50 p-4">
                  <p className="text-xs text-slate-400">Last Active</p>
                  <p className="mt-1 text-lg font-medium text-white">{agent.lastActiveLabel}</p>
                </article>
                <article className="rounded-xl border border-border bg-slate-900/50 p-4">
                  <p className="text-xs text-slate-400">Tokens (Session)</p>
                  <p className="mt-1 text-lg font-medium text-white">{numberFmt.format(agent.tokensToday)}</p>
                </article>
                <article className="rounded-xl border border-border bg-slate-900/50 p-4">
                  <p className="text-xs text-slate-400">Events (Recent)</p>
                  <p className="mt-1 text-lg font-medium text-white">{agent.recentEvents.length}</p>
                </article>
              </div>

              <Link
                href="/"
                className="mt-5 inline-flex rounded-lg border border-border px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
              >
                Back to Dashboard
              </Link>
            </header>

            <section className="card">
              <h2 className="mb-3 text-lg font-medium text-slate-100">Token Trend (Last 6 Samples)</h2>
              <TokenTrendLineChart data={agent.trend} />
            </section>

            <section className="card">
              <h2 className="mb-3 text-lg font-medium text-slate-100">Recent Events</h2>
              <ul className="space-y-3">
                {agent.recentEvents.map((event) => (
                  <li key={event.id} className="rounded-xl border border-border bg-slate-900/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-sm font-medium uppercase ${severityStyle[event.severity]}`}>{event.severity}</span>
                      <span className="text-xs text-slate-400">{event.at}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-200">{event.message}</p>
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : null}
      </section>
    </main>
  );
}
