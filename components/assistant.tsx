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
import { BookletIcon, CloseIcon, SendIcon } from "@/components/icons";
import { useLiveState } from "@/components/live-state";
import { ResidentAnswerCard } from "@/components/resident-answer";
import { RecordTag, SourceRecord, findSource } from "@/components/source-record";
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
      <BookletIcon size={16} />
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

type ToolTag = { kind: string; code: string; source?: SourceRef };

function toolTag(part: Parameters<typeof getToolName>[0]): ToolTag {
  const name = getToolName(part);
  const input = (part.input ?? {}) as Record<string, unknown>;
  const output = (part.state === "output-available" ? part.output : null) as Record<string, unknown> | null;
  const failed = part.state === "output-error";
  const kind = failed ? "failed" : part.state === "output-available" ? "read" : "reading";
  const arg = (key: string) => (typeof input[key] === "string" ? (input[key] as string) : "");

  switch (name) {
    case "lookup_resident":
      return { kind, code: `resident ${arg("query")}`.trim() };
    case "list_shift":
      return { kind, code: "shift" };
    case "list_incidents":
      return { kind, code: arg("residentId") ? `incidents ${arg("residentId")}` : "incidents" };
    case "list_reports":
      return { kind, code: `reports ${arg("residentId")}`.trim() };
    case "get_briefing":
      return { kind, code: "briefing" };
    case "list_shift_work":
      return { kind, code: arg("staffId") ? `shift work ${arg("staffId")}` : "shift work" };
    case "record_observation": {
      const reportId = output && typeof output.reportId === "string" ? output.reportId : null;
      if (reportId) return { kind: "saved", code: reportId, source: { kind: "report", id: reportId } };
      return { kind: failed || output?.saved === false ? "not saved" : "saving", code: "observation" };
    }
    default:
      return { kind, code: name.replaceAll("_", " ") };
  }
}

/** Assistant text with every cited [record-id] turned into a label that opens the record. */
function CitedText({
  text,
  world,
  openId,
  onToggle,
}: {
  text: string;
  world: World | null;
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
        if (!source) return `[${piece}]`;
        return (
          <RecordTag
            key={`${piece}-${index}`}
            kind={source.kind}
            code={source.id}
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
}: {
  message: UIMessage;
  asked: string;
  world: World | null;
  now: string | null;
}) {
  const [opened, setOpened] = useState<SourceRef | null>(null);
  const answers = residentAnswers(message);
  const showRecord = answers.length > 0 && !savedObservation(message) && isResidentQuestion(asked);
  const tools = message.parts
    .filter(isToolUIPart)
    .filter((part) => !showRecord || (getToolName(part) !== "lookup_resident" && getToolName(part) !== "list_reports"))
    .map(toolTag);
  const text = showRecord ? "" : messageText(message);

  function toggle(source: SourceRef) {
    setOpened((current) => (current?.id === source.id ? null : source));
  }

  return (
    <div className={showRecord ? "msg msg-agent msg-record" : "msg msg-agent"}>
      {tools.length > 0 && (
        <div className="tags">
          {tools.map((tag, index) => (
            <RecordTag
              key={`${tag.code}-${index}`}
              kind={tag.kind}
              code={tag.code}
              open={tag.source ? opened?.id === tag.source.id : undefined}
              onToggle={tag.source && world ? () => toggle(tag.source as SourceRef) : undefined}
            />
          ))}
        </div>
      )}
      {showRecord &&
        answers.map((answer) => (
          <ResidentAnswerCard
            key={answer.id}
            answer={answer}
            now={now}
            openId={opened?.id ?? null}
            onToggle={toggle}
          />
        ))}
      {text && (
        <div className="msg-answer">
          <CitedText text={text} world={world} openId={opened?.id ?? null} onToggle={toggle} />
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

function errorCopy(error: Error): string {
  if (error.message.includes("XAI_API_KEY")) {
    return "The assistant needs a model key. Set XAI_API_KEY in .env.local. Everything else on the station works without it.";
  }
  return "The assistant could not answer. The station and its records are unaffected.";
}

/** The assistant: a composer on every page that opens upward into a sheet. */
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
    <aside className="assistant" data-open={open} aria-label="CarePilot assistant">
      <header className="assistant-head">
        <span className="assistant-mark" aria-hidden="true">
          <BookletIcon size={20} />
        </span>
        <div>
          <h2 className="assistant-title">Ask CarePilot</h2>
          <p className="assistant-sub">Answers from this floor&apos;s records, with the record behind each fact. Invented data. It does not diagnose.</p>
        </div>
        {messages.length > 0 && (
          <button type="button" className="btn btn-sm" onClick={clear}>
            New chat
          </button>
        )}
        <button type="button" className="btn btn-icon" aria-label="Close the assistant" onClick={() => setOpen(false)}>
          <CloseIcon size={18} />
        </button>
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
            />
          ),
        )}

        {waiting && (
          <span className="thinking" aria-label="CarePilot is reading the records">
            <i />
            <i />
            <i />
          </span>
        )}

        {error && (
          <div className="alert" role="alert">
            <p>{errorCopy(error)}</p>
            <div className="actions">
              <button type="button" className="btn btn-sm" onClick={retry}>
                Try again
              </button>
            </div>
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
        <span className="assistant-mark" aria-hidden="true">
          <BookletIcon size={20} />
        </span>
        <label className="composer-field">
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
            <button type="button" className="btn btn-ink btn-icon" aria-label="Stop the answer" onClick={stop}>
              <CloseIcon size={16} />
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
