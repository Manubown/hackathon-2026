"use client";

import { formatWhen } from "@/components/format-time";
import { RecordTag, categoryLabel } from "@/components/source-record";
import type { ResidentAnswer } from "@/lib/agent/resident-answer";
import type { SourceRef } from "@/lib/types";

/** The resident record the assistant shows instead of a paragraph. */
export function ResidentAnswerCard({
  answer,
  now,
  openId,
  onToggle,
}: {
  answer: ResidentAnswer;
  now: string | null;
  openId: string | null;
  onToggle: (source: SourceRef) => void;
}) {
  const vitals = answer.vitals;
  return (
    <article className="answer" aria-label={`${answer.name}, room ${answer.room}`}>
      <div className="answer-head">
        <span className="tag tag-room">
          <span className="tag-kind">room</span>
          {answer.room}
        </span>
        <h3 className="answer-name">{answer.name}</h3>
        <p className="small muted">
          {answer.age} years · {(answer.diagnoses ?? []).join(", ")}
          {answer.nurse ? ` · ${answer.nurse} has this room` : ""}
        </p>
      </div>

      {answer.status && (
        <div className="alert-row" data-tone={answer.status.tone}>
          <span>Latest record: {answer.status.text}</span>
          <RecordTag
            kind="report"
            code={answer.status.reportId}
            open={openId === answer.status.reportId}
            onToggle={() => onToggle({ kind: "report", id: answer.status!.reportId })}
          />
        </div>
      )}

      {answer.incident && (
        <div className="alert-row" data-tone={answer.incident.tone}>
          <span>{answer.incident.text}</span>
          <RecordTag
            kind="incident"
            code={answer.incident.id}
            open={openId === answer.incident.id}
            onToggle={() => onToggle({ kind: "incident", id: answer.incident!.id })}
          />
        </div>
      )}

      <dl className="facts">
        <div>
          <dt>Records, newest first</dt>
          <dd>
            {answer.records.length === 0 ? (
              <span className="muted">No notes recorded.</span>
            ) : (
              <ul className="record-list">
                {answer.records.map((record) => (
                  <li key={record.id}>
                    <span>{record.text}</span>
                    <span className="small muted">
                      {categoryLabel(record.category)} · {record.author} · {formatWhen(record.at, now)}{" "}
                      <RecordTag
                        kind="report"
                        code={record.id}
                        open={openId === record.id}
                        onToggle={() => onToggle({ kind: "report", id: record.id })}
                      />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
        <div>
          <dt>On the chart</dt>
          <dd>
            <p className="small muted answer-chart-label">Usual for this resident</p>
            <ul className="plain-list">
              {answer.usual.map((fact) => (
                <li key={fact}>{fact}</li>
              ))}
            </ul>
            {answer.chartNote && <p className="answer-chart-note">{answer.chartNote}</p>}
          </dd>
        </div>
        <div>
          <dt>Doctor&apos;s orders, as written</dt>
          <dd>
            {answer.orders.length === 0 ? (
              <span className="muted">No active order.</span>
            ) : (
              <ul className="plain-list">
                {answer.orders.map((order) => (
                  <li key={order.id}>
                    {order.text}
                    {order.detail && <span className="muted">, {order.detail}</span>}{" "}
                    <RecordTag
                      kind="order"
                      code={order.id}
                      open={openId === order.id}
                      onToggle={() => onToggle({ kind: "order", id: order.id })}
                    />
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
        <div>
          <dt>Open for this shift</dt>
          <dd>
            {(answer.openItems ?? []).length === 0 ? (
              <span className="muted">Nothing open.</span>
            ) : (
              <ul className="plain-list">
                {(answer.openItems ?? []).map((item) => (
                  <li key={item.id}>
                    {item.text}
                    {item.dueAt ? `, due ${formatWhen(item.dueAt, now)}` : ""}{" "}
                    <RecordTag
                      kind={item.kind}
                      code={item.id}
                      open={openId === item.id}
                      onToggle={() => onToggle({ kind: item.kind, id: item.id })}
                    />
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>

      {vitals && (
        <div className="vitals" aria-label="Baseline vitals on the chart">
          <div className="vital">
            <small>Blood pressure</small>
            <b>{vitals.bloodPressure}</b>
          </div>
          <div className="vital">
            <small>Pulse</small>
            <b>{vitals.pulse}</b>
          </div>
          <div className="vital">
            <small>Breathing</small>
            <b>{vitals.respiratoryRate}/min</b>
          </div>
          <div className="vital">
            <small>Temperature</small>
            <b>{typeof vitals.temperatureC === "number" ? vitals.temperatureC.toFixed(1) : "—"} °C</b>
          </div>
          <div className="vital">
            <small>SpO₂</small>
            <b>{vitals.spo2} %</b>
          </div>
        </div>
      )}
      <p className="small muted">Baseline on the chart, not a current reading. Invented data.</p>
    </article>
  );
}
