import { xai, type XaiLanguageModelResponsesOptions } from "@ai-sdk/xai";

/**
 * Model choice for both agents, in one place so the README can state it.
 * grok-4.7 with low reasoning effort: xAI documents it as still fast and suited
 * to tool calling. The briefing gets more effort because it compares reports.
 */
export const model = xai("grok-4.7");

export const decisionOptions = {
  xai: { reasoningEffort: "low" } satisfies XaiLanguageModelResponsesOptions,
};

export const briefingOptions = {
  xai: { reasoningEffort: "medium" } satisfies XaiLanguageModelResponsesOptions,
};
