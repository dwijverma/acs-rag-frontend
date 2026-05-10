import { StatusDot } from "@/components/documents/StatusDot";

function getDocumentId(document) {
  return document.document_id || document.id || document._id || document.name;
}

export function DocumentList({
  documents,
  selectedDocumentId,
  onSelectDocument,
  onDeleteDocument,
  isLoading,
}) {
  if (isLoading) {
    return (
      <div className="rounded-md border border-[#dedbd2] bg-white p-4 text-sm text-[#706b61]">
        Loading documents...
      </div>
    );
  }

  if (!documents.length) {
    return (
      <div className="rounded-md border border-[#dedbd2] bg-white p-4 text-sm text-[#706b61]">
        No documents returned by the backend yet.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((document) => {
        const documentId = getDocumentId(document);
        const title = document.name || document.filename || document.title || documentId;
        const status = document.health || document.status || document.index_status;

        return (
          <article
            key={documentId}
            className={`rounded-md border bg-white p-3 ${
              selectedDocumentId === documentId
                ? "border-[#14a17d] ring-1 ring-[#14a17d]"
                : "border-[#dedbd2]"
            }`}
          >
            <button
              onClick={() => onSelectDocument(document)}
              className="block w-full text-left"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold">{title}</h3>
                  <p className="mt-1 truncate text-xs text-[#706b61]">{documentId}</p>
                </div>
                <StatusDot status={status} />
              </div>
            </button>
            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() => onSelectDocument(document)}
                className="rounded-md border border-[#d6d2c8] px-2.5 py-1 text-xs hover:bg-[#f3f1eb]"
              >
                View
              </button>
              <button
                onClick={() => onDeleteDocument(document)}
                className="rounded-md border border-red-200 px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
