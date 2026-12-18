"use client";

import { useChat } from "@ai-sdk/react";
import { getToolName, isToolUIPart, type UIMessage } from "ai";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AgentProtocol, type ProtocolRow } from "@/components/agent-protocol";
import { BubbleIcon, SendIcon, StopIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";
import { ResidentAnswerCard } from "@/components/resident-answer";
import { RecordTag, SourceRecord, findSource, sourceCaption } from "@/components/source-record";
import { isResidentQuestion, readResidentAnswers, type ResidentAnswer } from "@/lib/agent/resident-answer";
import type { SourceRef, World } from "@/lib/types";

type Assistant = {
  messages: UIMessage[];
  busy: boolean;
  error: Error | undefined;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Open the assistant and ask. Every "Ask" button on the station goes through here. */
  ask: (text: string) => void;
  stop: () => void;
  retry: () => void;
  clear: () => void;
};

const AssistantContext = createContext<Assistant | null>(null);

export function AssistantProvider({ children }: { children: ReactNode }) {
  const { refresh } = useLiveState();
  const [open, setOpen] = useState(false);
  const { messages, sendMessage, status, error, stop, regenerate, setMessages, clearError } = useChat({
    onFinish: () => {
      // The assistant may have saved an observation; show it on the station at once.
      void refresh();
    },
  });
  const busy = status === "submitted" || status === "streaming";

  const ask = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      setOpen(true);
      if (!trimmed || busy) return;
      clearError();
      void sendMessage({ text: trimmed });
    },
    [busy, clearError, sendMessage],
  );

  const value: Assistant = {
    messages,
    busy,
    error,
    open,
    setOpen,
    ask,
    stop: () => void stop(),
    retry: () => {
      clearError();
      void regenerate();
    },
    clear: () => {
      void stop();
      clearError();
      setMessages([]);
    },
  };

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}

export function useAssistant(): Assistant {
  const value = useContext(AssistantContext);
  if (!value) throw new Error("useAssistant must be used inside AssistantProvider");
  return value;
}

/** A quiet "Ask CarePilot" button that carries the question for its context. */
export function AskButton({ question, children }: { question: string; children: ReactNode }) {
  const { ask, busy } = useAssistant();
  return (
    <button type="button" className="btn btn-ghost btn-sm ask-link" disabled={busy} onClick={() => ask(question)}>
      <BubbleIcon size={16} />
      {children}
    </button>
  );
}

const SUGGESTIONS: Record<string, string[]> = {
  "/": [
    "What happened with Frau Huber's fall?",
    "Who is on shift and free right now?",
    "What is still open this shift?",
  ],
  "/today": [
    "What does Anna Keller have to do this shift?",
    "What is overdue right now?",
    "Which doses are still not signed off?",
  ],
  "/floor": [
    "What happened in room 2 today?",
    "Who has rooms 4 to 6?",
    "Is anything open in Frau Novak's room?",
  ],
  "/residents": [
    "What changed for Herr Berger recently?",
    "What is usual for Frau Novak?",
    "Frau Novak ate only half her supper.",
  ],
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

type ToolStep = ProtocolRow & { source?: SourceRef };

function toolRow(part: Parameters<typeof getToolName>[0], index: number): ToolStep {
  const name = getToolName(part);
  const input = asRecord(part.input) ?? {};
  const output = part.state === "output-available" ? asRecord(part.output) : null;
  const failed = part.state === "output-error";
  const done = part.state === "output-available";
  const status = failed ? "failed" : done ? "done" : "running";
  const arg = (key: string) => (typeof input[key] === "string" ? input[key] : "");
  const id = part.toolCallId || `${name}-${index}`;

  switch (name) {
    case "lookup_resident": {
      const query = arg("query") || "a resident";
      const residents = Array.isArray(output?.residents) ? output.residents : null;
      return {
        id,
        status,
        title: !done ? `Looking up ${query}` : residents && residents.length > 0 ? `Found ${query}` : `No chart for ${query}`,
        detail: failed ? "The lookup failed." : undefined,
      };
    }
    case "list_shift":
      return { id, status, title: done ? "Read who is on shift" : "Reading who is on shift", detail: failed ? "The shift could not be read." : undefined };
    case "list_incidents":
      return {
        id,
        status,
        title: done ? "Read the incidents" : "Reading the incidents",
        detail: failed ? "The incidents could not be read." : undefined,
      };
    case "list_reports":
      return {
        id,
        status,
        title: done ? `Read reports` : "Reading reports",
        detail: failed ? "The reports could not be read." : undefined,
      };
    case "get_briefing":
      return {
        id,
        status,
        title: done ? "Read the shift briefing" : "Reading the shift briefing",
        detail: failed ? "The briefing could not be read." : undefined,
      };
    case "list_shift_work":
      return {
        id,
        status,
        title: done ? "Read the shift work" : "Reading the shift work",
        detail: failed ? "The shift work could not be read." : undefined,
      };
    case "record_observation": {
      const reportId = output && typeof output.reportId === "string" ? output.reportId : null;
      const saved = Boolean(reportId);
      return {
        id,
        status: saved ? "done" : failed || output?.saved === false ? "failed" : status,
        title: saved ? "Saved the observation" : status === "running" ? "Saving the observation" : "Did not save the observation",
        detail: saved ? undefined : failed ? "The observation was not saved." : undefined,
        source: reportId ? { kind: "report", id: reportId } : undefined,
      };
    }
    default:
      return { id, status, title: name.replaceAll("_", " "), detail: failed ? "This step failed." : undefined };
  }
}

/** Assistant text with every cited [record-id] turned into a label that opens the record. */
function CitedText({
  text,
  world,
  now,
  openId,
  onToggle,
}: {
  text: string;
  world: World | null;
  now: string | null;
  openId: string | null;
  onToggle: (source: SourceRef) => void;
}) {
  const clean = text.replaceAll("**", "");
  const pieces = clean.split(/\[([A-Za-z0-9_-]+)\]/g);
  return (
    <>
      {pieces.map((piece, index) => {
        if (index % 2 === 0) return piece;
        const source = world ? findSource(world, piece) : null;
        if (!source || !world) return null;
        const caption = sourceCaption(world, source, now);
        return (
          <RecordTag
            key={`${piece}-${index}`}
            kind={caption.kind}
            label={caption.label}
            open={openId === source.id}
            onToggle={() => onToggle(source)}
          />
        );
      })}
    </>
  );
}

function messageText(message: UIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");
}

function previousUserText(messages: UIMessage[], index: number): string {
  for (let i = index - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message?.role === "user") return messageText(message);
  }
  return "";
}

function residentAnswers(message: UIMessage): ResidentAnswer[] {
  return message.parts.filter(isToolUIPart).flatMap((part) => {
    if (getToolName(part) !== "lookup_resident" || part.state !== "output-available") return [];
    return readResidentAnswers(part.output);
  });
}

function savedObservation(message: UIMessage): boolean {
  return message.parts.filter(isToolUIPart).some((part) => {
    if (getToolName(part) !== "record_observation" || part.state !== "output-available") return false;
    const output = part.output as { saved?: boolean } | null;
    return output?.saved === true;
  });
}

function AgentMessage({
  message,
  asked,
  world,
  now,
  live,
}: {
  message: UIMessage;
  asked: string;
  world: World | null;
  now: string | null;
  live: boolean;
}) {
  const [opened, setOpened] = useState<SourceRef | null>(null);
  const answers = residentAnswers(message);
  const showRecord = answers.length > 0 && !savedObservation(message) && isResidentQuestion(asked);
  const text = showRecord ? "" : messageText(message);

  function toggle(source: SourceRef) {
    setOpened((current) => (current?.id === source.id ? null : source));
  }

  const steps = message.parts.filter(isToolUIPart).map((part, index) => {
    const row = toolRow(part, index);
    if (!row.source) return row;
    const source = row.source;
    const caption = world ? sourceCaption(world, source, now) : null;
    return {
      ...row,
      extra: caption ? (
        <RecordTag
          kind={caption.kind}
          label={caption.label}
          open={opened?.id === source.id}
          onToggle={() => toggle(source)}
        />
      ) : undefined,
    };
  });
  if (live && steps.length === 0) {
    steps.push({ id: `${message.id}-reading`, status: "running", title: "Reading the records" });
  } else if (live && !text && !showRecord && steps.every((step) => step.status === "done" || step.status === "failed")) {
    steps.push({ id: `${message.id}-answer`, status: "running", title: "Writing the answer" });
  }

  return (
    <div className={showRecord ? "msg msg-agent msg-record" : "msg msg-agent"}>
      <AgentProtocol compact rows={steps} now={now} />
      {showRecord &&
        answers.map((answer) => (
          <ResidentAnswerCard key={answer.id} answer={answer} now={now} />
        ))}
      {text && (
        <div className="msg-answer">
          <CitedText text={text} world={world} now={now} openId={opened?.id ?? null} onToggle={toggle} />
        </div>
      )}
      {opened && world && (
        <div className="sheet">
          <SourceRecord world={world} source={opened} now={now} />
        </div>
      )}
    </div>
  );
}

/** What went wrong, then what to do about it. */
function errorCopy(error: Error): { title: string; detail: string } {
  if (error.message.includes("XAI_API_KEY")) {
    return {
      title: "The assistant needs a model key.",
      detail: "Set XAI_API_KEY in .env.local. Everything else on the station works without it.",
    };
  }
  return { title: "The assistant could not answer.", detail: "The station and its records are unaffected." };
}

/** The assistant: a capsule composer on every page that opens into a trailing inspector. */
export function AssistantDock() {
  const { world, syncedAt } = useLiveState();
  const { messages, busy, error, open, setOpen, ask, stop, retry, clear } = useAssistant();
  const pathname = usePathname();
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const suggestions = SUGGESTIONS[pathname] ?? SUGGESTIONS["/"];
  const last = messages[messages.length - 1];
  const waiting = busy && (!last || last.role === "user");
  const failure = error ? errorCopy(error) : null;
  // The capsule animates back in only after the inspector has been open; on first paint it is simply there.
  const [opened, setOpened] = useState(false);
  if (open && !opened) setOpened(true);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "/" && !typing) {
        event.preventDefault();
        setOpen(true);
        inputRef.current?.focus();
      }
      if (event.key === "Escape" && open) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    const log = logRef.current;
    if (!log) return;
    const messagesInLog = log.querySelectorAll(".msg");
    const card = messagesInLog[messagesInLog.length - 1]?.querySelector(".answer");
    if (card) {
      const logTop = log.getBoundingClientRect().top;
      const cardTop = card.getBoundingClientRect().top;
      log.scrollTop += cardTop - logTop;
      return;
    }
    log.scrollTop = log.scrollHeight;
  }, [messages, open, waiting]);

  function submit() {
    if (!input.trim() || busy) return;
    ask(input);
    setInput("");
  }

  return (
    <aside className="assistant" data-open={open} data-opened={opened || undefined} aria-label="CarePilot assistant">
      <header className="assistant-head">
        <h2 className="assistant-title">CarePilot</h2>
        <p className="assistant-sub">Answers from this floor&apos;s records, with the record behind each fact. Invented data. It does not diagnose.</p>
        <div className="assistant-actions">
          {messages.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clear}>
              New chat
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
            Done
          </button>
        </div>
      </header>

      <div className="assistant-log" ref={logRef} aria-live="polite">
        {messages.length === 0 && (
          <div className="assistant-intro">
            <p>Ask about a resident, an incident, the shift or the briefing. Tell it what you saw and it saves your words on the resident&apos;s record.</p>
            <div className="chips">
              {suggestions.map((suggestion) => (
                <button key={suggestion} type="button" className="chip" onClick={() => ask(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) =>
          message.role === "user" ? (
            <p key={message.id} className="msg msg-user">
              {messageText(message)}
            </p>
          ) : (
            <AgentMessage
              key={message.id}
              message={message}
              asked={previousUserText(messages, index)}
              world={world}
              now={syncedAt}
              live={busy && message.id === last?.id}
            />
          ),
        )}

        {waiting && (
          <AgentProtocol
            compact
            now={syncedAt}
            rows={[{ id: "reading", status: "running", title: "Reading the records" }]}
          />
        )}

        {failure && (
          <div className="assistant-error">
            <div className="alert" role="alert">
              <p className="assistant-error-title">{failure.title}</p>
              <p>{failure.detail}</p>
            </div>
            <button type="button" className="btn btn-sm" onClick={retry}>
              Try again
            </button>
          </div>
        )}
      </div>

      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label className="composer-field">
          <BubbleIcon className="composer-icon" size={20} />
          <span className="sr-only">Ask CarePilot</span>
          <input
            ref={inputRef}
            value={input}
            placeholder="Ask about a resident or what happened"
            onFocus={() => setOpen(true)}
            onChange={(event) => setInput(event.currentTarget.value)}
          />
          {!open && <span className="kbd" aria-hidden="true">/</span>}
          {busy ? (
            <button type="button" className="btn btn-icon composer-stop" aria-label="Stop the answer" onClick={stop}>
              <StopIcon size={16} />
            </button>
          ) : (
            <button type="submit" className="btn btn-ink btn-icon" aria-label="Send" disabled={!input.trim()}>
              <SendIcon size={18} />
            </button>
          )}
        </label>
      </form>
    </aside>
  );
}
