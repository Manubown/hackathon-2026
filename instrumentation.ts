import { LangfuseSpanProcessor } from "@langfuse/otel";
import { LangfuseVercelAiSdkIntegration } from "@langfuse/vercel-ai-sdk";
import { NodeTracerProvider } from "@opentelemetry/sdk-trace-node";
import { registerTelemetry } from "ai";

const g = globalThis as typeof globalThis & {
  langfuseSpanProcessor?: LangfuseSpanProcessor;
  langfuseTelemetryRegistered?: boolean;
};

function hasLangfuseKeys(): boolean {
  return Boolean(process.env.LANGFUSE_PUBLIC_KEY && process.env.LANGFUSE_SECRET_KEY);
}

/** Shared processor for `flushTelemetry`. Undefined when Langfuse is not configured. */
export function getLangfuseSpanProcessor(): LangfuseSpanProcessor | undefined {
  return g.langfuseSpanProcessor;
}

export function register() {
  if (!hasLangfuseKeys() || g.langfuseTelemetryRegistered) return;

  const processor = (g.langfuseSpanProcessor ??= new LangfuseSpanProcessor());
  const tracerProvider = new NodeTracerProvider({ spanProcessors: [processor] });
  tracerProvider.register();
  registerTelemetry(new LangfuseVercelAiSdkIntegration());
  g.langfuseTelemetryRegistered = true;
}
