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
    <section className="region">
      <header>
        <h2>Floor agent</h2>
        <p className="lede">
          A nurse writes what they see. Grok reads the resident profile and the shift, then suggests who to call. It does not diagnose.
        </p>
      </header>

      <div className="chat-log">
        {messages.length === 0 &&
          SUGGESTIONS.map((suggestion) => (
            <button key={suggestion} type="button" className="suggestion" onClick={() => submit(suggestion)}>
              {suggestion}
            </button>
          ))}

        {messages.map((message) => (
          <article key={message.id} className={message.role === "user" ? "chat-bubble user" : "chat-bubble"}>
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
                    className="fact"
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
          <p className="alert" role="alert">
            {error.message}
          </p>
        )}
      </div>

      <form
        className="chat-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit(input);
        }}
      >
        <input
          value={input}
          placeholder="What did you observe?"
          onChange={(event) => setInput(event.currentTarget.value)}
        />
        {busy ? (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => stop()}
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            className="btn"
            disabled={!input.trim()}
          >
            Send
          </button>
        )}
      </form>
    </section>
  );
}
