import { access, readFile, readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import type { RawSessionRecord, RawSessionSnapshot, RawTokenSample } from "@/data/raw/types";

const SESSION_FILE_EXT = ".jsonl";
const MAX_SESSION_FILES = 40;
const SNIPPET_MAX = 220;

function candidateSessionRoots() {
  const roots = [
    process.env.CODEX_SESSIONS_DIR,
    path.join(homedir(), ".codex", "sessions"),
    "C:\\Users\\songyunpeng\\.codex\\sessions"
  ].filter((item): item is string => Boolean(item));

  return Array.from(new Set(roots));
}

async function resolveSessionRoot() {
  for (const root of candidateSessionRoots()) {
    try {
      await access(root);
      return root;
    } catch {
      // try next candidate
    }
  }

  throw new Error("No accessible local session directory found.");
}

async function listJsonlFiles(rootDir: string): Promise<string[]> {
  const stack: string[] = [rootDir];
  const files: { file: string; mtimeMs: number }[] = [];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) {
      continue;
    }

    const entries = await readdir(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
        continue;
      }

      if (!entry.isFile() || !entry.name.endsWith(SESSION_FILE_EXT)) {
        continue;
      }

      const fileStat = await stat(fullPath);
      files.push({ file: fullPath, mtimeMs: fileStat.mtimeMs });
    }
  }

  return files
    .sort((a, b) => b.mtimeMs - a.mtimeMs)
    .slice(0, MAX_SESSION_FILES)
    .map((item) => item.file);
}

function safeIso(input: unknown) {
  if (typeof input !== "string") {
    return "";
  }

  const ms = Date.parse(input);
  if (Number.isNaN(ms)) {
    return "";
  }

  return new Date(ms).toISOString();
}

function normalizeSnippet(input: unknown, max = SNIPPET_MAX) {
  if (typeof input !== "string") {
    return "";
  }

  const normalized = input.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return "";
  }

  return normalized.length > max ? `${normalized.slice(0, max - 3)}...` : normalized;
}

function updateLatest(
  current: { at: string; text: string } | null,
  at: string,
  text: string
): { at: string; text: string } | null {
  if (!at || !text) {
    return current;
  }

  if (!current || at > current.at) {
    return { at, text };
  }

  return current;
}

function extractTextFromMessageContent(content: unknown): string {
  if (!Array.isArray(content)) {
    return "";
  }

  const parts = content
    .map((item: any) => {
      if (!item || typeof item !== "object") {
        return "";
      }

      if (typeof item.text === "string") {
        return item.text;
      }

      return "";
    })
    .filter((item) => item.length > 0);

  return normalizeSnippet(parts.join(" "));
}

function parseToolCallSnippet(payload: any): string {
  if (!payload || typeof payload !== "object") {
    return "";
  }

  const name = normalizeSnippet(payload.name, 80);
  const argsRaw = typeof payload.arguments === "string" ? payload.arguments : "";

  let commandSnippet = "";
  if (argsRaw) {
    try {
      const parsed = JSON.parse(argsRaw);
      const command = typeof parsed?.command === "string" ? parsed.command : "";
      commandSnippet = normalizeSnippet(command, 140);
    } catch {
      commandSnippet = "";
    }
  }

  if (!name && !commandSnippet) {
    return "";
  }

  if (commandSnippet) {
    return normalizeSnippet(`${name || "tool"}: ${commandSnippet}`);
  }

  return normalizeSnippet(name || "tool");
}

function parseTaskSummary(parsed: any): string {
  const payload = parsed?.payload;

  return normalizeSnippet(
    payload?.summary ?? payload?.result?.summary ?? payload?.message ?? payload?.output?.summary ?? ""
  );
}

function parseTokenSample(timestamp: unknown, payload: any): RawTokenSample | null {
  const at = safeIso(timestamp);
  if (!at) {
    return null;
  }

  const totalUsage = payload?.info?.total_token_usage;
  const lastUsage = payload?.info?.last_token_usage;

  if (!totalUsage || typeof totalUsage.total_tokens !== "number") {
    return null;
  }

  return {
    at,
    totalTokens: totalUsage.total_tokens,
    inputTokens: totalUsage.input_tokens ?? 0,
    cachedInputTokens: totalUsage.cached_input_tokens ?? 0,
    outputTokens: totalUsage.output_tokens ?? 0,
    reasoningOutputTokens: totalUsage.reasoning_output_tokens ?? 0,
    lastTurnTotalTokens: lastUsage?.total_tokens ?? 0
  };
}

function inferSessionId(filePath: string) {
  const fileName = path.basename(filePath, SESSION_FILE_EXT);
  const parts = fileName.split("-");
  return parts.length > 0 ? parts[parts.length - 1] : fileName;
}

async function parseSessionFile(filePath: string): Promise<RawSessionRecord | null> {
  const content = await readFile(filePath, "utf8");
  const lines = content.split(/\r?\n/).filter((line) => line.trim().length > 0);

  let sessionMeta: any | null = null;
  let lastUpdatedAt = "";
  const tokenSamples: RawTokenSample[] = [];

  let latestUserMessage: { at: string; text: string } | null = null;
  let latestAssistantMessage: { at: string; text: string } | null = null;
  let latestToolCall: { at: string; text: string } | null = null;
  let latestTaskSummary: { at: string; text: string } | null = null;
  let latestReadableActivity: { at: string; text: string } | null = null;

  for (const line of lines) {
    let parsed: any;
    try {
      parsed = JSON.parse(line);
    } catch {
      continue;
    }

    const lineTimestamp = safeIso(parsed?.timestamp);
    if (lineTimestamp && (!lastUpdatedAt || lineTimestamp > lastUpdatedAt)) {
      lastUpdatedAt = lineTimestamp;
    }

    if (parsed?.type === "session_meta") {
      sessionMeta = parsed.payload ?? null;
      continue;
    }

    if (parsed?.type === "event_msg") {
      if (parsed?.payload?.type === "token_count") {
        const sample = parseTokenSample(parsed.timestamp, parsed.payload);
        if (sample) {
          tokenSamples.push(sample);
        }
      }

      if (parsed?.payload?.type === "user_message") {
        const text = normalizeSnippet(parsed?.payload?.message);
        latestUserMessage = updateLatest(latestUserMessage, lineTimestamp, text);
      }

      if (parsed?.payload?.type === "agent_message") {
        const text = normalizeSnippet(parsed?.payload?.message);
        latestAssistantMessage = updateLatest(latestAssistantMessage, lineTimestamp, text);
        latestReadableActivity = updateLatest(latestReadableActivity, lineTimestamp, text);
      }

      if (parsed?.payload?.type === "task_complete") {
        const taskSummary = parseTaskSummary(parsed);
        latestTaskSummary = updateLatest(latestTaskSummary, lineTimestamp, taskSummary);
      }

      continue;
    }

    if (parsed?.type === "response_item") {
      if (parsed?.payload?.type === "message") {
        const text = extractTextFromMessageContent(parsed?.payload?.content);
        if (parsed?.payload?.role === "user") {
          latestUserMessage = updateLatest(latestUserMessage, lineTimestamp, text);
        }

        if (parsed?.payload?.role === "assistant") {
          latestAssistantMessage = updateLatest(latestAssistantMessage, lineTimestamp, text);
          latestReadableActivity = updateLatest(latestReadableActivity, lineTimestamp, text);
        }
      }

      if (parsed?.payload?.type === "function_call") {
        const toolCall = parseToolCallSnippet(parsed?.payload);
        latestToolCall = updateLatest(latestToolCall, lineTimestamp, toolCall);
      }

      continue;
    }

    if (parsed?.type === "turn_context") {
      const summary = normalizeSnippet(parsed?.payload?.summary);
      if (summary && summary !== "none") {
        latestTaskSummary = updateLatest(latestTaskSummary, lineTimestamp, summary);
      }
    }
  }

  if (!sessionMeta) {
    return null;
  }

  const startedAt = safeIso(sessionMeta.timestamp);
  const id = typeof sessionMeta.id === "string" ? sessionMeta.id : inferSessionId(filePath);
  const cwd = typeof sessionMeta.cwd === "string" ? sessionMeta.cwd : "unknown";

  tokenSamples.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));

  return {
    id,
    startedAt: startedAt || lastUpdatedAt || new Date().toISOString(),
    lastUpdatedAt: lastUpdatedAt || startedAt || new Date().toISOString(),
    cwd,
    originator: typeof sessionMeta.originator === "string" ? sessionMeta.originator : "unknown",
    modelProvider: typeof sessionMeta.model_provider === "string" ? sessionMeta.model_provider : "unknown",
    cliVersion: typeof sessionMeta.cli_version === "string" ? sessionMeta.cli_version : "unknown",
    tokenSamples,
    lastUserMessageSnippet: latestUserMessage?.text ?? "",
    lastAssistantMessageSnippet: latestAssistantMessage?.text ?? "",
    lastToolCall: latestToolCall?.text ?? "",
    lastTaskSummary: latestTaskSummary?.text ?? "",
    lastReadableActivity: latestReadableActivity?.text ?? ""
  };
}

export async function loadRawSessionSnapshot(): Promise<RawSessionSnapshot> {
  const root = await resolveSessionRoot();
  const files = await listJsonlFiles(root);

  const sessions = (await Promise.all(files.map((file) => parseSessionFile(file)))).filter(
    (item): item is RawSessionRecord => Boolean(item)
  );

  return {
    source: `codex-jsonl:${root}`,
    collectedAt: new Date().toISOString(),
    sessions
  };
}
