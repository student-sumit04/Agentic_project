export type TicketStatus = "open" | "waiting_for_customer" | "resolved" | "escalated";

export interface TicketSummary {
  ticket_id: string;
  customer_id: string;
  subject: string;
  status: TicketStatus;
  priority: "low" | "medium" | "high" | "urgent";
  intent?: string | null;
}

export interface ChatMessage {
  role: "customer" | "assistant" | "agent" | "system";
  content: string;
}

export interface RetrievedDocument {
  document_id: string;
  title: string;
  category: string;
  score?: number;
  snippet: string;
}

export interface AttemptedStep {
  step_id: string;
  title: string;
  customer_result?: string | null;
  outcome: "waiting" | "resolved" | "failed" | "unclear";
}

export interface RuntimeInfo {
  orchestration: "langgraph";
  language_model: "groq" | "deterministic";
  model?: string | null;
  retrieval: "chroma" | "keyword";
  fallback_reason?: string | null;
}

export interface AgentResponse {
  ticket: TicketSummary;
  assistant_message: string;
  intent: {
    intent: string;
    category: string;
    confidence: number;
    priority: string;
    reasoning_summary: string;
  };
  entities: Record<string, string | null>;
  missing_fields: string[];
  retrieved_documents: RetrievedDocument[];
  attempted_steps: AttemptedStep[];
  resolution_status: "unknown" | "waiting_for_customer" | "resolved" | "unresolved" | "escalated";
  escalation_summary?: string | null;
  runtime: RuntimeInfo;
}
