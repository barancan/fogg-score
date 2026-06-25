import { z } from "zod";

export const SuggestionSchema = z.object({
  title: z.string().min(1),
  lever: z.enum(["ability", "motivation"]),
  delta: z.number().min(0).max(0.4),
  why: z.string().min(1),
});

export const AnalysisSchema = z.object({
  motivation: z.number().min(0).max(1),
  ability: z.number().min(0).max(1),
  threshold: z.number().min(0).max(1),
  confidence: z.number().min(0).max(1),
  motivationReason: z.string().min(1),
  abilityReason: z.string().min(1),
  suggestions: z.array(SuggestionSchema).min(2).max(4),
});

export type Suggestion = z.infer<typeof SuggestionSchema>;
export type Analysis = z.infer<typeof AnalysisSchema>;
