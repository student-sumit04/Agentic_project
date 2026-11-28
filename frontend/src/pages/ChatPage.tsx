import { FormEvent, useState } from "react";
import axios from "axios";
import { SendHorizonal } from "lucide-react";
import { sendMessage } from "../services/api";
import type { AgentResponse, ChatMessage } from "../types/support";

export function ChatPage() {
  const [ticketId, setTicketId] = useState<string>();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [lastRun, setLastRun] = useState<AgentResponse | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;

    const outgoing = message.trim();
    setMessages((current) => [...current, { role: "customer", content: outgoing }]);
    setMessage("");
    setIsSending(true);
    setError(null);

    try {
      const response = await sendMessage(outgoing, ticketId);
      setTicketId(response.ticket.ticket_id);
      setLastRun(response);
      setMessages((current) => [...current, { role: "assistant", content: response.assistant_message }]);
    } catch (requestError) {
      const detail = axios.isAxiosError(requestError)
        ? requestError.response?.data?.detail
        : null;
      setError(typeof detail === "string" ? detail : "Support is temporarily unavailable. Please try again.");
      setMessage(outgoing);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section className="workspace">
      <div className="chat-pane">
        <header className="pane-header">
          <div>
            <p className="eyebrow">QuickCart Support</p>
            <h1>Resolution Agent</h1>
          </div>
          <span className="ticket-chip">{ticketId ?? "New ticket"}</span>
        </header>

        <div className="messages">
          {messages.length === 0 ? (
            <div className="empty-state">Start with a payment, login, or delivery issue.</div>
          ) : (
            messages.map((item, index) => (
              <div className={`message ${item.role}`} key={`${item.role}-${index}`}>
                {item.content}
              </div>
            ))
          )}
        </div>

        <form className="composer" onSubmit={submit}>
          <div className="composer-field">
            <label className="sr-only" htmlFor="support-message">Support message</label>
            <textarea
              id="support-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type your support question..."
              disabled={isSending}
              rows={3}
            />
            {error && <p className="form-error" role="alert">{error}</p>}
          </div>
          <button aria-label="Send message" disabled={isSending || !message.trim()} title="Send message">
            <SendHorizonal size={18} />
          </button>
        </form>
      </div>

      <aside className="inspector">
        <h2>Workflow State</h2>
        {lastRun ? (
          <>
            <dl>
              <dt>Intent</dt>
              <dd>{formatLabel(lastRun.intent.intent)}</dd>
              <dt>Confidence</dt>
              <dd>{Math.round(lastRun.intent.confidence * 100)}%</dd>
              <dt>Status</dt>
              <dd>{formatLabel(lastRun.resolution_status)}</dd>
            </dl>

            <h3>Runtime</h3>
            <dl>
              <dt>Orchestrator</dt>
              <dd>LangGraph</dd>
              <dt>Language</dt>
              <dd>{lastRun.runtime.language_model === "groq" ? "Groq LLM" : "Rule fallback"}</dd>
              <dt>Retrieval</dt>
              <dd>{lastRun.runtime.retrieval === "chroma" ? "Chroma" : "Keyword fallback"}</dd>
              {lastRun.runtime.model && (
                <>
                  <dt>Model</dt>
                  <dd className="model-name">{lastRun.runtime.model}</dd>
                </>
              )}
            </dl>
            {lastRun.runtime.fallback_reason && (
              <p className="runtime-note">Groq was unavailable for part of this turn, so the approved fallback completed it.</p>
            )}

            <h3>Missing Fields</h3>
            <div className="pill-row">
              {lastRun.missing_fields.length ? lastRun.missing_fields.map((field) => <span key={field}>{formatLabel(field)}</span>) : <span>None</span>}
            </div>

            <h3>Retrieved Knowledge</h3>
            {lastRun.retrieved_documents.map((doc) => (
              <article className="knowledge-item" key={doc.document_id}>
                <strong>{doc.document_id}</strong>
                <p>{doc.title}</p>
                {typeof doc.score === "number" && <small>{Math.round(doc.score * 100)}% match</small>}
              </article>
            ))}

            <h3>Attempts</h3>
            {lastRun.attempted_steps.map((step) => (
              <article className="knowledge-item" key={step.step_id}>
                <strong>{step.title}</strong>
                <p>{step.outcome}</p>
              </article>
            ))}
          </>
        ) : (
          <p className="muted">The node outputs will appear after the first message.</p>
        )}
      </aside>
    </section>
  );
}

function formatLabel(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter: string) => letter.toUpperCase());
}
