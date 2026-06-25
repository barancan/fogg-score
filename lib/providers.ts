"use client";

import { AnalysisSchema, type Analysis } from "./schema";
import { SYSTEM_PROMPT } from "./prompt";
import { AppError, type Creds } from "./types";
import { clamp } from "./fogg";

function stripFences(raw: string): string {
  return raw.replace(/```json|```/g, "").trim();
}

function parseAnalysis(raw: string): Analysis {
  const text = stripFences(raw);
  try {
    const parsed = AnalysisSchema.parse(JSON.parse(text));
    parsed.threshold = clamp(parsed.threshold, 0.05, 0.6);
    return parsed;
  } catch (e) {
    console.error(
      "[fogg] parseAnalysis failed — raw output from model:",
      text.slice(0, 1000),
    );
    console.error("[fogg] parse/validation error:", e);
    throw new AppError(
      "bad_json",
      "The model returned something we couldn't read. Try again, or make the feature description more specific.",
    );
  }
}

async function checkStatus(res: Response, context: string): Promise<void> {
  if (res.ok) return;

  let body = "(could not read body)";
  try {
    body = await res.clone().text();
  } catch {}

  console.error(`[fogg] ${context} — HTTP ${res.status} ${res.statusText}`, {
    url: res.url,
    body: body.slice(0, 2000),
  });

  if (res.status === 401 || res.status === 403) {
    throw new AppError(
      "bad_key",
      "That key was rejected. Check it and reconnect.",
    );
  }
  if (res.status === 429) {
    throw new AppError(
      "rate_limit",
      "Rate limited by the provider. Wait a moment and try again.",
    );
  }
  throw new AppError(
    "unknown",
    `Something went wrong reaching the provider (HTTP ${res.status}). Check your connection and try again.`,
  );
}

// ── Anthropic ──────────────────────────────────────────────────────────────

const ANTHROPIC_HEADERS = (apiKey: string) => ({
  "x-api-key": apiKey,
  "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true",
  "content-type": "application/json",
});

async function anthropicListModels(apiKey: string): Promise<string[]> {
  const res = await fetch("https://api.anthropic.com/v1/models", {
    headers: ANTHROPIC_HEADERS(apiKey),
  });
  await checkStatus(res, "anthropic /v1/models");
  const data = await res.json();
  return (data.data as Array<{ id: string }>).map((m) => m.id);
}

async function anthropicAnalyze(
  input: string,
  creds: Creds,
): Promise<Analysis> {
  console.log(`[fogg] anthropic analyze — model: ${creds.model}`);

  // Try with assistant prefill first (newer models support it)
  let res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: ANTHROPIC_HEADERS(creds.apiKey!),
    body: JSON.stringify({
      model: creds.model,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: `FEATURE:\n${input}` },
        { role: "assistant", content: "{" },
      ],
    }),
  });

  // If prefill not supported, retry without it
  if (res.status === 400) {
    const errorData = await res.json();
    if (
      errorData.error?.message?.includes(
        "does not support assistant message prefill",
      )
    ) {
      console.warn("[fogg] model doesn't support prefill, retrying without it");
      res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: ANTHROPIC_HEADERS(creds.apiKey!),
        body: JSON.stringify({
          model: creds.model,
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: `FEATURE:\n${input}` }],
        }),
      });
    }
  }

  await checkStatus(res, "anthropic /v1/messages");
  const data = await res.json();
  console.log("[fogg] anthropic raw response:", {
    stop_reason: data.stop_reason,
    usage: data.usage,
  });
  const text = (data.content as Array<{ type: string; text: string }>)
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  // Only prepend { if we used prefill; otherwise trust the model returned valid JSON
  return parseAnalysis(text.startsWith("{") ? text : "{" + text);
}

// ── OpenAI ────────────────────────────────────────────────────────────────

const OAI_HEADERS = (apiKey: string) => ({
  Authorization: `Bearer ${apiKey}`,
  "content-type": "application/json",
});

async function openaiListModels(apiKey: string): Promise<string[]> {
  const res = await fetch("https://api.openai.com/v1/models", {
    headers: OAI_HEADERS(apiKey),
  });
  await checkStatus(res, "openai /v1/models");
  const data = await res.json();
  return (data.data as Array<{ id: string }>)
    .map((m) => m.id)
    .filter((id) => id.startsWith("gpt"))
    .sort();
}

async function openaiAnalyze(input: string, creds: Creds): Promise<Analysis> {
  console.log(`[fogg] openai analyze — model: ${creds.model}`);
  const body = (withFormat: boolean) =>
    JSON.stringify({
      model: creds.model,
      max_tokens: 1024,
      ...(withFormat ? { response_format: { type: "json_object" } } : {}),
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `FEATURE:\n${input}` },
      ],
    });

  let res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: OAI_HEADERS(creds.apiKey!),
    body: body(true),
  });

  if (res.status === 400) {
    console.warn(
      "[fogg] openai 400 with response_format — retrying without it",
    );
    res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: OAI_HEADERS(creds.apiKey!),
      body: body(false),
    });
  }

  await checkStatus(res, "openai /v1/chat/completions");
  const data = await res.json();
  console.log("[fogg] openai raw response:", {
    finish_reason: data.choices?.[0]?.finish_reason,
    usage: data.usage,
  });
  const text: string = data.choices[0].message.content;
  return parseAnalysis(text);
}

// ── Ollama ────────────────────────────────────────────────────────────────

async function ollamaListModels(baseUrl: string): Promise<string[]> {
  try {
    const res = await fetch(`${baseUrl}/api/tags`);
    await checkStatus(res, `ollama ${baseUrl}/api/tags`);
    const data = await res.json();
    return (data.models as Array<{ name: string }>).map((m) => m.name);
  } catch (e) {
    if (e instanceof AppError) throw e;
    console.error("[fogg] ollama listModels network error:", e);
    throw new AppError(
      "ollama_cors",
      `Couldn't reach Ollama. Make sure it's running and was started with origins allowed for this site — e.g. \`OLLAMA_ORIGINS=https://your-app.vercel.app ollama serve\`.`,
    );
  }
}

async function ollamaAnalyze(input: string, creds: Creds): Promise<Analysis> {
  const baseUrl = creds.baseUrl ?? "http://localhost:11434";
  console.log(
    `[fogg] ollama analyze — model: ${creds.model}, baseUrl: ${baseUrl}`,
  );
  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: creds.model,
        stream: false,
        format: "json",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `FEATURE:\n${input}` },
        ],
      }),
    });
    await checkStatus(res, `ollama ${baseUrl}/api/chat`);
    const data = await res.json();
    console.log("[fogg] ollama raw response keys:", Object.keys(data));
    const text: string = data.message.content;
    return parseAnalysis(text);
  } catch (e) {
    if (e instanceof AppError) throw e;
    console.error("[fogg] ollama analyze network error:", e);
    throw new AppError(
      "ollama_cors",
      `Couldn't reach Ollama. Make sure it's running and was started with origins allowed for this site — e.g. \`OLLAMA_ORIGINS=https://your-app.vercel.app ollama serve\`.`,
    );
  }
}

// ── Public API ────────────────────────────────────────────────────────────

export async function listModels(creds: Creds): Promise<string[]> {
  switch (creds.provider) {
    case "anthropic":
      return anthropicListModels(creds.apiKey!);
    case "openai":
      return openaiListModels(creds.apiKey!);
    case "ollama":
      return ollamaListModels(creds.baseUrl ?? "http://localhost:11434");
  }
}

export async function analyze(input: string, creds: Creds): Promise<Analysis> {
  switch (creds.provider) {
    case "anthropic":
      return anthropicAnalyze(input, creds);
    case "openai":
      return openaiAnalyze(input, creds);
    case "ollama":
      return ollamaAnalyze(input, creds);
  }
}
