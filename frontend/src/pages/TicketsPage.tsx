import { useEffect, useState } from "react";
import { listTickets } from "../services/api";
import { StatusBadge } from "../components/StatusBadge";
import type { TicketSummary } from "../types/support";

export function TicketsPage() {
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    listTickets()
      .then(setTickets)
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="page-band">
      <h1>Ticket History</h1>
      <div className="table">
        {tickets.map((ticket) => (
          <div className="table-row" key={ticket.ticket_id}>
            <strong>{ticket.ticket_id}</strong>
            <span>{ticket.subject}</span>
            <span>{ticket.intent ?? "unclassified"}</span>
            <StatusBadge status={ticket.status} />
          </div>
        ))}
        {isLoading && <p className="muted table-message">Loading tickets...</p>}
        {error && <p className="form-error table-message">Could not load tickets. Check that the API is running.</p>}
        {!isLoading && !error && !tickets.length && <p className="muted table-message">No tickets yet. Send a chat message to create one.</p>}
      </div>
    </section>
  );
}
