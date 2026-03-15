"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { filterAgents, type AgentFilters } from "@/data/adapter";
import type { ActivitySource, AgentStatus, DashboardData } from "@/data/types";
import { TokenTrendLineChart } from "@/components/token-trend-line-chart";

const statusOptions: Array<{ label: string; value: AgentStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "Online", value: "online" },
  { label: "Busy", value: "busy" },
  { label: "Offline", value: "offline" }
];

const statusStyle: Record<AgentStatus, string> = {
  online: "bg-success/20 text-success border-success/40",
  busy: "bg-warning/20 text-warning border-warning/40",
  offline: "bg-danger/20 text-danger border-danger/40"
};

const activitySourceStyle: Record<ActivitySource, string> = {
  real: "border-success/40 bg-success/20 text-success",
  inferred: "border-warning/40 bg-warning/20 text-warning",
  fallback: "border-slate-500/40 bg-slate-600/20 text-slate-300"
};

const numberFmt = new Intl.NumberFormat("en-US");

async function fetchDashboardData() {
  const response = await fetch("/api/dashboard", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load dashboard: HTTP ${response.status}`);
  }

  return (await response.json()) as DashboardData;
}

export default function DashboardPage() {
  const [filters, setFilters] = useState<AgentFilters>({ status: "all", group: "all", query: "" });
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(new Date());

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const data = await fetchDashboardData();
        if (cancelled) {
          return;
        }

        setDashboardData(data);
        setLoadError(null);
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : "Unknown load error");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setLastRefreshedAt(new Date());
        }
      }
    };

    void load();
    const timer = setInterval(() => {
      void load();
    }, 30_000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const filteredAgents = useMemo(() => {
    if (!dashboardData) {
      return [];
    }

    return filterAgents(dashboardData.agents, filters);
  }, [dashboardData, filters]);

  return (
    <main className="dashboard-bg min-h-screen p-6 md:p-10">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-white">Agent Monitor Console V3</h1>
              <p className="mt-2 text-sm text-slate-300">
                Real-first dashboard from local session telemetry with explicit fallback behavior.
              </p>
            </div>
            <div className="text-right text-xs text-slate-400">
              <p>Auto-refresh: every 30s</p>
              <p>Last refreshed: {lastRefreshedAt.toLocaleTimeString("en-US", { hour12: false })}</p>
            </div>
          </div>

          {dashboardData ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`rounded-full border px-2 py-1 font-medium ${
                  dashboardData.meta.mode === "real"
                    ? "border-success/40 bg-success/20 text-success"
                    : "border-warning/40 bg-warning/20 text-warning"
                }`}
              >
                {dashboardData.meta.mode === "real" ? "REAL DATA" : "FALLBACK MOCK"}
              </span>
              <span className="text-slate-300">Source: {dashboardData.meta.source}</span>
              {dashboardData.meta.reason ? <span className="text-warning">Reason: {dashboardData.meta.reason}</span> : null}
            </div>
          ) : null}

          {loadError ? <p className="mt-3 text-xs text-danger">Load error: {loadError}</p> : null}
        </header>

        {!dashboardData && isLoading ? (
          <section className="card text-sm text-slate-300">Loading dashboard data...</section>
        ) : null}

        {dashboardData ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <article className="card">
                <p className="text-sm text-slate-400">Online Agents</p>
                <p className="mt-2 text-3xl font-semibold text-success">{dashboardData.summary.online}</p>
              </article>
              <article className="card">
                <p className="text-sm text-slate-400">Busy Agents</p>
                <p className="mt-2 text-3xl font-semibold text-warning">{dashboardData.summary.busy}</p>
              </article>
              <article className="card">
                <p className="text-sm text-slate-400">Offline Agents</p>
                <p className="mt-2 text-3xl font-semibold text-danger">{dashboardData.summary.offline}</p>
              </article>
              <article className="card">
                <p className="text-sm text-slate-400">Total Tokens</p>
                <p className="mt-2 text-3xl font-semibold text-white">{numberFmt.format(dashboardData.summary.totalTokens)}</p>
              </article>
            </section>

            <section className="card space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {statusOptions.map((option) => {
                  const active = filters.status === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFilters((prev) => ({ ...prev, status: option.value }))}
                      className={`rounded-full border px-3 py-1.5 text-xs transition ${
                        active
                          ? "border-accent bg-accent/20 text-teal-100"
                          : "border-border bg-slate-900/70 text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}

                <select
                  className="rounded-lg border border-border bg-slate-900 px-3 py-1.5 text-xs text-slate-200"
                  value={filters.group}
                  onChange={(event) => setFilters((prev) => ({ ...prev, group: event.target.value }))}
                >
                  <option value="all">All Groups</option>
                  {dashboardData.groups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>

                <input
                  className="min-w-52 flex-1 rounded-lg border border-border bg-slate-900 px-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500"
                  placeholder="Search by id or name"
                  value={filters.query}
                  onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredAgents.map((agent) => (
                  <article key={agent.id} className="rounded-xl border border-border bg-slate-900/50 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">{agent.name}</h3>
                        <p className="text-xs text-slate-400">
                          {agent.id} / {agent.group}
                        </p>
                      </div>
                      <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusStyle[agent.status]}`}>
                        {agent.status}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1 text-sm text-slate-300">
                      <p>Last Active: {agent.lastActiveLabel}</p>
                      <p>Today Tokens: {numberFmt.format(agent.tokensToday)}</p>
                    </div>

                    <div className="mt-3 rounded-lg border border-border bg-slate-950/40 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium text-slate-300">Current Activity</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] uppercase ${activitySourceStyle[agent.activitySource]}`}>
                          {agent.activitySource}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-100">{agent.currentActivity}</p>
                    </div>

                    <Link
                      href={`/agents/${agent.id}`}
                      className="mt-4 inline-flex rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-teal-100 hover:bg-accent/20"
                    >
                      View Details
                    </Link>
                  </article>
                ))}
              </div>

              {filteredAgents.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-5 text-sm text-slate-400">
                  No agents match current filters.
                </p>
              ) : null}
            </section>

            <section className="card">
              <h2 className="mb-3 text-lg font-medium text-slate-100">Token Trend (Last 6 Samples)</h2>
              <TokenTrendLineChart data={dashboardData.globalTrend} />
            </section>
          </>
        ) : null}
      </section>
    </main>
  );
}
