import {
  agentOverviews,
  tokenTrend,
  tokenUsageToday,
  type AgentStatus
} from "@/data/mockDashboard";

const statusStyle: Record<AgentStatus, string> = {
  online: "bg-success/20 text-success border-success/40",
  busy: "bg-warning/20 text-warning border-warning/40",
  offline: "bg-danger/20 text-danger border-danger/40"
};

const numberFmt = new Intl.NumberFormat("en-US");

function maxTrendValue() {
  return Math.max(...tokenTrend.map((item) => item.totalTokens));
}

export default function DashboardPage() {
  const trendMax = maxTrendValue();

  return (
    <main className="dashboard-bg min-h-screen p-6 md:p-10">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="card">
          <h1 className="text-3xl font-semibold tracking-tight text-white">智能体监控面板 (MVP)</h1>
          <p className="mt-2 text-sm text-slate-300">
            第一版展示多智能体运行状态与 Token 使用情况。当前为静态 mock 数据，已按后续接 API 的结构拆分。
          </p>
        </header>

        <section>
          <h2 className="mb-3 text-lg font-medium text-slate-100">Agent 概览</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {agentOverviews.map((agent) => (
              <article key={agent.id} className="card">
                <div className="flex items-start justify-between">
                  <h3 className="text-base font-semibold text-white">{agent.name}</h3>
                  <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusStyle[agent.status]}`}>
                    {agent.status}
                  </span>
                </div>
                <p className="mt-4 text-sm text-slate-400">最近活跃：{agent.lastActive}</p>
              </article>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-medium text-slate-100">Token 使用量（今日）</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="card">
              <p className="text-sm text-slate-400">输入 Tokens</p>
              <p className="mt-2 text-3xl font-semibold text-teal-300">{numberFmt.format(tokenUsageToday.input)}</p>
            </article>
            <article className="card">
              <p className="text-sm text-slate-400">输出 Tokens</p>
              <p className="mt-2 text-3xl font-semibold text-sky-300">{numberFmt.format(tokenUsageToday.output)}</p>
            </article>
            <article className="card">
              <p className="text-sm text-slate-400">总量 Tokens</p>
              <p className="mt-2 text-3xl font-semibold text-white">{numberFmt.format(tokenUsageToday.total)}</p>
            </article>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-medium text-slate-100">趋势（最近 6 小时）</h2>
          <article className="card">
            <ul className="space-y-3">
              {tokenTrend.map((point) => {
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
          </article>
        </section>
      </section>
    </main>
  );
}
