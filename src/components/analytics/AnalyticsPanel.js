"use client";

import { useEffect, useMemo, useState } from "react";
import { getTrace, listTraces } from "@/lib/api";
import { MetricCard } from "@/components/analytics/MetricCard";
import { TraceDetail } from "@/components/analytics/TraceDetail";
import { TraceList } from "@/components/analytics/TraceList";

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.traces)) return payload.traces;
  if (Array.isArray(payload?.items)) return payload.items;
  return [];
}

function getTraceId(trace) {
  return trace?.trace_id || trace?.id || "";
}

export function AnalyticsPanel() {
  const [traces, setTraces] = useState([]);
  const [selectedTrace, setSelectedTrace] = useState(null);
  const [traceIdInput, setTraceIdInput] = useState("");
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingTrace, setIsLoadingTrace] = useState(false);
  const [error, setError] = useState("");

  const metrics = useMemo(() => {
    const latencies = traces
      .map((trace) => Number(trace.latency_ms || trace.latency))
      .filter((value) => Number.isFinite(value));
    const avgLatency = latencies.length
      ? Math.round(latencies.reduce((sum, value) => sum + value, 0) / latencies.length)
      : null;
    const errorCount = traces.filter((trace) => trace.error || trace.errors).length;

    return [
      { label: "Traces", value: traces.length, detail: "Returned by analytics list" },
      {
        label: "Avg Latency",
        value: avgLatency === null ? "n/a" : `${avgLatency} ms`,
        detail: "Computed from loaded traces",
      },
      { label: "Errors", value: errorCount, detail: "Traces with error fields" },
    ];
  }, [traces]);

  async function refreshTraces() {
    setIsLoadingList(true);
    setError("");
    try {
      const payload = await listTraces();
      setTraces(normalizeList(payload));
    } catch (requestError) {
      setTraces([]);
      setError(
        `Trace list unavailable: ${requestError.message}. Direct trace lookup still works if /analytics/traces/{trace_id} is implemented.`,
      );
    } finally {
      setIsLoadingList(false);
    }
  }

  async function loadTraceById(traceId) {
    const trimmedTraceId = traceId.trim();
    if (!trimmedTraceId) return;

    setIsLoadingTrace(true);
    setError("");
    try {
      const payload = await getTrace(trimmedTraceId);
      setSelectedTrace(payload);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoadingTrace(false);
    }
  }

  async function selectTrace(trace) {
    const traceId = getTraceId(trace);
    if (!traceId) {
      setSelectedTrace(trace);
      return;
    }
    await loadTraceById(traceId);
  }

  useEffect(() => {
    let ignore = false;

    listTraces()
      .then((payload) => {
        if (!ignore) {
          setTraces(normalizeList(payload));
          setError("");
        }
      })
      .catch((requestError) => {
        if (!ignore) {
          setTraces([]);
          setError(
            `Trace list unavailable: ${requestError.message}. Direct trace lookup still works if /analytics/traces/{trace_id} is implemented.`,
          );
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
      <section className="w-full min-w-0 overflow-y-auto p-4 lg:w-[440px] lg:shrink-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Trace Analytics</h2>
            <p className="mt-1 text-xs text-[#706b61]">
              Retrieval, reranking, answer quality, latency, and errors
            </p>
          </div>
          <button
            onClick={refreshTraces}
            className="rounded-md border border-[#d6d2c8] bg-white px-3 py-2 text-sm hover:bg-[#f3f1eb]"
          >
            Refresh
          </button>
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            loadTraceById(traceIdInput);
          }}
          className="mb-3 flex gap-2"
        >
          <input
            value={traceIdInput}
            onChange={(event) => setTraceIdInput(event.target.value)}
            placeholder="Trace id"
            className="h-10 min-w-0 flex-1 rounded-md border border-[#d6d2c8] bg-white px-3 text-sm outline-none focus:border-[#14a17d]"
          />
          <button
            disabled={isLoadingTrace || !traceIdInput.trim()}
            className="rounded-md bg-[#24231f] px-4 text-sm font-medium text-white hover:bg-black disabled:bg-[#c9c4b8]"
          >
            Open
          </button>
        </form>

        {error && (
          <div className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {error}
          </div>
        )}
        {isLoadingTrace && (
          <div className="mb-3 rounded-md border border-[#dedbd2] bg-white px-3 py-2 text-sm text-[#706b61]">
            Loading trace detail...
          </div>
        )}

        <TraceList
          traces={traces}
          selectedTraceId={getTraceId(selectedTrace)}
          onSelectTrace={selectTrace}
          isLoading={isLoadingList}
        />
      </section>
      <TraceDetail trace={selectedTrace} />
    </div>
  );
}
