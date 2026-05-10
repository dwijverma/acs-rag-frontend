"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  deleteDocument,
  getDocument,
  getDocumentAssets,
  getDocumentChunks,
  ingestDocument,
  listDocuments,
} from "@/lib/api";
import { DocumentDetail } from "@/components/documents/DocumentDetail";
import { DocumentList } from "@/components/documents/DocumentList";

function getDocumentId(document) {
  return document?.document_id || document?.id || document?._id || document?.name;
}

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.documents)) return payload.documents;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

export function DocumentsPanel({ userEmail }) {
  const fileInputRef = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [assets, setAssets] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");

  const healthyCount = useMemo(
    () =>
      documents.filter((document) => {
        const status = String(
          document.health || document.status || document.index_status || "",
        ).toLowerCase();
        return ["healthy", "completed", "ready", "indexed"].includes(status);
      }).length,
    [documents],
  );

  async function refreshDocuments() {
    setIsLoadingList(true);
    setError("");
    try {
      const payload = await listDocuments();
      setDocuments(normalizeList(payload));
    } catch (requestError) {
      setError(requestError.message);
      setDocuments([]);
    } finally {
      setIsLoadingList(false);
    }
  }

  async function selectDocument(document) {
    const documentId = getDocumentId(document);
    if (!documentId) return;

    setSelectedDocument(document);
    setChunks([]);
    setAssets([]);
    setDetailError("");
    setIsLoadingDetail(true);

    const [detailResult, chunksResult, assetsResult] = await Promise.allSettled([
      getDocument(documentId),
      getDocumentChunks(documentId),
      getDocumentAssets(documentId),
    ]);

    if (detailResult.status === "fulfilled") {
      setSelectedDocument(detailResult.value);
    }
    if (chunksResult.status === "fulfilled") {
      setChunks(normalizeList({ items: chunksResult.value?.chunks || chunksResult.value }));
    }
    if (assetsResult.status === "fulfilled") {
      setAssets(normalizeList({ items: assetsResult.value?.assets || assetsResult.value }));
    }

    const failures = [detailResult, chunksResult, assetsResult].filter(
      (result) => result.status === "rejected",
    );
    if (failures.length) {
      setDetailError(failures.map((failure) => failure.reason.message).join(" | "));
    }

    setIsLoadingDetail(false);
  }

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setMessage("Uploading document and waiting for ingestion result...");
    setError("");

    try {
      const result = await ingestDocument(file, userEmail);
      setMessage(
        `Ingest ${result.status || "submitted"}: ${result.document_id || file.name}`,
      );
      await refreshDocuments();
    } catch (requestError) {
      setError(requestError.message);
      setMessage("");
    } finally {
      event.target.value = "";
    }
  }

  async function handleDelete(document) {
    const documentId = getDocumentId(document);
    if (!documentId) return;

    setError("");
    setMessage(`Deleting ${documentId}...`);
    try {
      await deleteDocument(documentId);
      setMessage(`Deleted ${documentId}`);
      if (getDocumentId(selectedDocument) === documentId) {
        setSelectedDocument(null);
        setChunks([]);
        setAssets([]);
      }
      await refreshDocuments();
    } catch (requestError) {
      setError(requestError.message);
      setMessage("");
    }
  }

  useEffect(() => {
    let ignore = false;

    listDocuments()
      .then((payload) => {
        if (!ignore) {
          setDocuments(normalizeList(payload));
          setError("");
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setDocuments([]);
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (!ignore) {
          setIsLoadingList(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="flex h-full min-h-0">
      <section className="w-full min-w-0 overflow-y-auto p-4 lg:w-[420px] lg:shrink-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Documents</h2>
            <p className="mt-1 text-xs text-[#706b61]">
              {healthyCount}/{documents.length} healthy or indexed
            </p>
          </div>
          <button
            onClick={refreshDocuments}
            className="rounded-md border border-[#d6d2c8] bg-white px-3 py-2 text-sm hover:bg-[#f3f1eb]"
          >
            Refresh
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.doc,.docx,.txt,.md,.html,.png,.jpg,.jpeg"
          onChange={handleUpload}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="mb-3 w-full rounded-md bg-[#24231f] px-4 py-2.5 text-sm font-medium text-white hover:bg-black"
        >
          Upload Document
        </button>

        {message && (
          <div className="mb-3 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <DocumentList
          documents={documents}
          selectedDocumentId={getDocumentId(selectedDocument)}
          onSelectDocument={selectDocument}
          onDeleteDocument={handleDelete}
          isLoading={isLoadingList}
        />
      </section>
      <DocumentDetail
        document={selectedDocument}
        chunks={chunks}
        assets={assets}
        isLoading={isLoadingDetail}
        error={detailError}
      />
    </div>
  );
}
