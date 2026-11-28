import axios from "axios";
import type { AgentResponse, ChatMessage, RetrievedDocument, TicketSummary } from "../types/support";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000"
});

export async function sendMessage(message: string, ticketId?: string): Promise<AgentResponse> {
  const response = await api.post<AgentResponse>("/messages", {
    ticket_id: ticketId,
    customer_id: "CUST-DEMO",
    message
  });
  return response.data;
}

export async function listTickets(): Promise<TicketSummary[]> {
  const response = await api.get<TicketSummary[]>("/tickets");
  return response.data;
}

export async function listMessages(ticketId: string): Promise<ChatMessage[]> {
  const response = await api.get<ChatMessage[]>(`/messages/${ticketId}`);
  return response.data;
}

export async function listKnowledge(): Promise<RetrievedDocument[]> {
  const response = await api.get<RetrievedDocument[]>("/knowledge");
  return response.data;
}

export async function listEscalations(): Promise<Array<{ ticket: TicketSummary; summary: string | null }>> {
  const response = await api.get<Array<{ ticket: TicketSummary; summary: string | null }>>("/agents/escalations");
  return response.data;
}

