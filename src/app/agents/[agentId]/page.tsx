import Link from "next/link";
import { notFound } from "next/navigation";
import { getAgentById } from "@/data/adapter";
import type { AgentStatus, EventSeverity } from "@/data/types";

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

const numberFmt = new Intl.NumberFormat("en-US");

export default async function AgentDetailPage({ params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  const agent = getAgentById(agentId);

  if (!agent) {
    notFound();
  }

  const trendMax = Math.max(...agent.trend.map((item) => item.totalTokens));

  return (
    <main className="dashboard-bg min-h-screen p-6 md:p-10">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">Agent Detail</p>
              <h1 className="text-3xl font-semibold tracking-tight text-white">{agent.name}</h1>
              <p className="mt-2 text-sm text-slate-400">
                {agent.id} · {agent.group}
              </p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-sm font-medium ${statusStyle[agent.status]}`}>
              {agent.status}
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <article className="rounded-xl border border-border bg-slate-900/50 p-4">
              <p className="text-xs text-slate-400">Last Active</p>
              <p className="mt-1 text-lg font-medium text-white">{agent.lastActiveLabel}</p>
            </article>
            <article className="rounded-xl border border-border bg-slate-900/50 p-4">
              <p className="text-xs text-slate-400">Tokens Today</p>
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
          <h2 className="mb-3 text-lg font-medium text-slate-100">Token Trend (Last 6 Hours)</h2>
          <ul className="space-y-3">
            {agent.trend.map((point) => {
              const width = `${Math.max((point.totalTokens / trendMax) * 100, 6)}%`;
              return (
                <li key={point.hour} className="grid grid-cols-[72px_1fr_90px] items-center gap-3">
                  <span className="text-sm text-slate-300">{point.hour}</span>
                  <div className="h-2 rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-accent" style={{ width }} />
                  </div>
                  <span className="text-right text-sm text-slate-300">{numberFmt.format(point.totalTokens)}</span>
                </li>
              );
            })}
          </ul>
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
      </section>
    </main>
  );
}
