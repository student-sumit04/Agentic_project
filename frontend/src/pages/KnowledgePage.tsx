import { useEffect, useState } from "react";
import { listKnowledge } from "../services/api";
import type { RetrievedDocument } from "../types/support";

export function KnowledgePage() {
  const [documents, setDocuments] = useState<RetrievedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    listKnowledge()
      .then(setDocuments)
      .catch(() => setError(true))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <section className="page-band">
      <h1>Knowledge Base</h1>
      <div className="grid-list">
        {isLoading && <p className="muted">Loading knowledge base...</p>}
        {error && <p className="form-error">Could not load the knowledge base. Check that the API is running.</p>}
        {documents.map((document) => (
          <article className="ticket-card" key={document.document_id}>
            <div>
              <strong>{document.document_id}</strong>
              <span>{document.category}</span>
            </div>
            <h2>{document.title}</h2>
            <p>{document.snippet}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
