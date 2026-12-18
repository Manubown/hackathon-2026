"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";

const SUGGESTIONS = [
  "Frau Huber in room 2 seems confused since breakfast and is breathing fast. Who should I call?",
  "Who is free on this shift?",
];

function toolLabel(type: string) {
  return type.replace(/^tool-/, "").replaceAll("_", " ");
}

export function FloorChat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error, stop } = useChat();
  const busy = status === "submitted" || status === "streaming";

  function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  return (
    <section className="flex min-h-[70vh] flex-col">
      <header className="mb-6">
        <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
          CarePilot demo
        </p>
        <h2 className="mt-1 text-2xl font-semibold tracking-tight">
          Floor agent
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          A nurse writes what they see. Grok reads the resident profile and the
          shift, then suggests who to call. It does not diagnose.
        </p>
      </header>

      <div className="flex flex-1 flex-col gap-4">
        {messages.length === 0 && (
          <div className="flex flex-col gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="rounded-xl border border-zinc-200 px-3 py-2 text-left text-sm leading-6 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                onClick={() => submit(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {messages.map((message) => (
          <article
            key={message.id}
            className={
              message.role === "user"
                ? "self-end max-w-[85%] rounded-2xl bg-zinc-900 px-4 py-3 text-sm leading-6 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "self-start max-w-[85%] rounded-2xl border border-zinc-200 px-4 py-3 text-sm leading-6 dark:border-zinc-800"
            }
          >
            {message.parts.map((part, index) => {
              if (part.type === "text") {
                return (
                  <p
                    key={`${message.id}-${index}`}
                    className="whitespace-pre-wrap"
                  >
                    {part.text}
                  </p>
                );
              }
              if (part.type.startsWith("tool-")) {
                const state = "state" in part ? String(part.state) : "";
                return (
                  <p
                    key={`${message.id}-${index}`}
                    className="my-1 text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    Tool {toolLabel(part.type)}
                    {state ? ` · ${state}` : ""}
                  </p>
                );
              }
              return null;
            })}
          </article>
        ))}

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">
            {error.message}
          </p>
        )}
      </div>

      <form
        className="sticky bottom-4 mt-6 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
      >
        <input
          className="flex-1 rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 dark:border-zinc-700 dark:bg-zinc-950"
          value={input}
          placeholder="What did you observe?"
          onChange={(event) => setInput(event.currentTarget.value)}
        />
        {busy ? (
          <button
            type="button"
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900"
            onClick={() => stop()}
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="rounded-xl bg-teal-700 px-4 py-2 text-sm text-white disabled:opacity-50"
            disabled={!input.trim()}
          >
            Send
          </button>
        )}
      </form>
    </section>
  );
}
