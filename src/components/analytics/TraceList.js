export function TraceList({ traces, selectedTraceId, onSelectTrace, isLoading }) {
  if (isLoading) {
    return (
      <div className="rounded-md border border-[#dedbd2] bg-white p-4 text-sm text-[#706b61]">
        Loading traces...
      </div>
    );
  }

  if (!traces.length) {
    return (
      <div className="rounded-md border border-[#dedbd2] bg-white p-4 text-sm text-[#706b61]">
        No trace list returned. Use a trace id from a chat response to load detail.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {traces.map((trace, index) => {
        const traceId = trace.trace_id || trace.id || String(index);
        const query = trace.query || trace.user_query || trace.user_input || "Untitled trace";
        return (
          <button
            key={traceId}
            onClick={() => onSelectTrace(trace)}
            className={`block w-full rounded-md border bg-white p-3 text-left ${
              selectedTraceId === traceId
                ? "border-[#14a17d] ring-1 ring-[#14a17d]"
                : "border-[#dedbd2]"
            }`}
          >
            <div className="text-sm font-semibold leading-5">{query}</div>
            <div className="mt-2 flex flex-wrap gap-2 text-xs text-[#706b61]">
              <span>{traceId}</span>
              {(trace.latency_ms || trace.latency) && (
                <span>{trace.latency_ms || trace.latency} ms</span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
