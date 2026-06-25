"use client";

import { useState } from "react";
import { listModels } from "@/lib/providers";
import { setCreds } from "@/lib/storage";
import { AppError, type Creds, type Provider } from "@/lib/types";

interface Props {
  onConnect: (creds: Creds) => void;
}

type Phase = "credentials" | "model";

const PROVIDERS: { id: Provider; label: string; desc: string }[] = [
  { id: "anthropic", label: "Anthropic", desc: "Claude models" },
  { id: "openai", label: "OpenAI", desc: "GPT models" },
  { id: "ollama", label: "Ollama", desc: "Local models" },
];

function friendlyError(e: unknown): string {
  if (e instanceof AppError) return e.message;
  if (e instanceof Error) return e.message;
  return "Something went wrong reaching the provider. Check your connection and try again.";
}

export default function Onboarding({ onConnect }: Props) {
  const [provider, setProvider] = useState<Provider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [baseUrl, setBaseUrl] = useState("http://localhost:11434");
  const [phase, setPhase] = useState<Phase>("credentials");
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [customModel, setCustomModel] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustom = selectedModel === "__custom__";
  const finalModel = isCustom ? customModel : selectedModel;

  async function handleContinue() {
    setError(null);
    setLoading(true);
    try {
      const creds: Creds = { provider, apiKey: apiKey || undefined, baseUrl: baseUrl || undefined, model: "" };
      const fetched = await listModels(creds);
      setModels(fetched);
      setSelectedModel(fetched[0] ?? "__custom__");
      setPhase("model");
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  }

  function handleConnect() {
    if (!finalModel.trim()) return;
    const creds: Creds = {
      provider,
      apiKey: provider !== "ollama" ? apiKey : undefined,
      baseUrl: provider === "ollama" ? baseUrl : undefined,
      model: finalModel.trim(),
    };
    setCreds(creds);
    onConnect(creds);
  }

  function resetToCredentials() {
    setPhase("credentials");
    setModels([]);
    setError(null);
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--page-bg)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "440px",
        background: "var(--paper)",
        border: "1px solid var(--border)",
        borderRadius: "10px",
        padding: "32px",
      }}>
        <h1 style={{ margin: "0 0 6px 0", fontSize: "1.15rem", fontWeight: 700, color: "var(--ink)" }}>
          Connect your model
        </h1>
        <p style={{ margin: "0 0 24px 0", fontSize: "0.8rem", color: "var(--muted)", lineHeight: 1.5 }}>
          Your key stays in this browser tab and is sent only to the provider. It never touches our servers.
        </p>

        {phase === "credentials" && (
          <>
            {/* Provider selector */}
            <p style={{ margin: "0 0 10px 0", fontSize: "0.75rem", fontWeight: 600, color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
              Provider
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "24px" }}>
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => { setProvider(p.id); setError(null); }}
                  style={{
                    padding: "12px 8px",
                    border: `1.5px solid ${provider === p.id ? "var(--ink)" : "var(--border)"}`,
                    borderRadius: "8px",
                    background: provider === p.id ? "var(--ink)" : "var(--panel)",
                    color: provider === p.id ? "#fff" : "var(--ink)",
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "all 0.12s",
                  }}
                >
                  <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>{p.label}</div>
                  <div style={{ fontSize: "0.7rem", color: provider === p.id ? "rgba(255,255,255,0.65)" : "var(--muted)", marginTop: "2px" }}>{p.desc}</div>
                </button>
              ))}
            </div>

            {/* Credential fields */}
            {provider !== "ollama" ? (
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "6px", fontSize: "0.8rem", fontWeight: 600, color: "var(--ink)" }}>
                  API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-…"
                  autoComplete="off"
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "9px 12px",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    background: "var(--panel)",
                    color: "var(--ink)",
                    fontSize: "0.875rem",
                    fontFamily: "var(--mono)",
                    outline: "none",
                  }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleContinue(); }}
                />
              </div>
            ) : (
              <>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "0.8rem", fontWeight: 600, color: "var(--ink)" }}>
                    Base URL
                  </label>
                  <input
                    type="text"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      padding: "9px 12px",
                      border: "1px solid var(--border)",
                      borderRadius: "6px",
                      background: "var(--panel)",
                      color: "var(--ink)",
                      fontSize: "0.875rem",
                      fontFamily: "var(--mono)",
                      outline: "none",
                    }}
                  />
                </div>
                <div style={{
                  marginBottom: "16px",
                  padding: "10px 12px",
                  background: "#FFFBEB",
                  border: "1px solid #FDE68A",
                  borderRadius: "6px",
                  fontSize: "0.78rem",
                  color: "#92400E",
                  lineHeight: 1.5,
                }}>
                  <strong>CORS required:</strong> Start Ollama with origins allowed for this site:<br />
                  <code style={{ fontFamily: "var(--mono)", fontSize: "0.75rem", background: "rgba(0,0,0,0.05)", padding: "1px 4px", borderRadius: "3px" }}>
                    OLLAMA_ORIGINS=https://your-app.vercel.app ollama serve
                  </code>
                </div>
              </>
            )}

            {error && (
              <div style={{
                marginBottom: "16px",
                padding: "10px 12px",
                background: "#FEF2F2",
                border: "1px solid #FECACA",
                borderRadius: "6px",
                fontSize: "0.82rem",
                color: "#B91C1C",
                lineHeight: 1.4,
              }}>
                {error}
              </div>
            )}

            <button
              onClick={handleContinue}
              disabled={loading || (provider !== "ollama" && !apiKey.trim())}
              style={{
                width: "100%",
                padding: "10px",
                border: "none",
                borderRadius: "6px",
                background: loading || (provider !== "ollama" && !apiKey.trim()) ? "var(--border)" : "var(--ink)",
                color: loading || (provider !== "ollama" && !apiKey.trim()) ? "var(--muted)" : "#fff",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: loading || (provider !== "ollama" && !apiKey.trim()) ? "default" : "pointer",
                transition: "background 0.15s",
              }}
            >
              {loading ? "Fetching models…" : "Continue"}
            </button>
          </>
        )}

        {phase === "model" && (
          <>
            <div style={{ marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--ink)" }}>
                  Model
                </label>
                <button
                  onClick={resetToCredentials}
                  style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: "0.78rem", textDecoration: "underline", padding: 0 }}
                >
                  ← Back
                </button>
              </div>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "9px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  background: "var(--panel)",
                  color: "var(--ink)",
                  fontSize: "0.875rem",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                {models.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
                <option value="__custom__">Custom…</option>
              </select>

              {isCustom && (
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="model-name"
                  autoFocus
                  style={{
                    marginTop: "8px",
                    width: "100%",
                    boxSizing: "border-box",
                    padding: "9px 12px",
                    border: "1px solid var(--border)",
                    borderRadius: "6px",
                    background: "var(--panel)",
                    color: "var(--ink)",
                    fontSize: "0.875rem",
                    fontFamily: "var(--mono)",
                    outline: "none",
                  }}
                />
              )}
            </div>

            {error && (
              <div style={{
                marginBottom: "16px",
                padding: "10px 12px",
                background: "#FEF2F2",
                border: "1px solid #FECACA",
                borderRadius: "6px",
                fontSize: "0.82rem",
                color: "#B91C1C",
              }}>
                {error}
              </div>
            )}

            <button
              onClick={handleConnect}
              disabled={!finalModel.trim()}
              style={{
                width: "100%",
                padding: "10px",
                border: "none",
                borderRadius: "6px",
                background: !finalModel.trim() ? "var(--border)" : "var(--ink)",
                color: !finalModel.trim() ? "var(--muted)" : "#fff",
                fontSize: "0.875rem",
                fontWeight: 600,
                cursor: !finalModel.trim() ? "default" : "pointer",
              }}
            >
              Connect
            </button>
          </>
        )}
      </div>
    </div>
  );
}
