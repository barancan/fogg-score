export type Provider = "anthropic" | "openai" | "ollama";

export interface Creds {
  provider: Provider;
  apiKey?: string;
  baseUrl?: string;
  model: string;
}

export class AppError extends Error {
  constructor(
    public readonly code:
      | "bad_key"
      | "rate_limit"
      | "bad_json"
      | "ollama_cors"
      | "unknown",
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export type { Suggestion, Analysis } from "./schema";
