function JsonBlock({ title, value }) {
  return (
    <section className="rounded-md border border-[#dedbd2] bg-white p-3">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      {value === undefined || value === null ? (
        <p className="text-sm text-[#706b61]">Not present in this trace.</p>
      ) : (
        <pre className="max-h-72 overflow-auto rounded-md bg-[#24231f] p-3 text-xs leading-5 text-white">
          {JSON.stringify(value, null, 2)}
        </pre>
      )}
    </section>
  );
}

export function TraceDetail({ trace }) {
  if (!trace) {
    return (
      <section className="flex min-h-0 flex-1 items-center justify-center border-l border-[#dedbd2] bg-[#fbfaf7] p-6 text-sm text-[#706b61]">
        Select a trace or enter a trace id from a chat response.
      </section>
    );
  }

  return (
    <section className="min-h-0 flex-1 overflow-y-auto border-l border-[#dedbd2] bg-[#fbfaf7] p-4">
      <div className="mb-4">
        <h2 className="text-base font-semibold">
          {trace.trace_id || trace.id || "Trace detail"}
        </h2>
        <p className="mt-1 text-xs text-[#706b61]">
          Latency {trace.latency_ms ?? trace.latency ?? "unknown"} ms
        </p>
      </div>

      <div className="grid gap-4">
        <section className="rounded-md border border-[#dedbd2] bg-white p-3">
          <h3 className="mb-2 text-sm font-semibold">Query</h3>
          <p className="whitespace-pre-wrap text-sm leading-6">
            {trace.query || trace.user_query || trace.user_input || "No query recorded."}
          </p>
        </section>

        <section className="rounded-md border border-[#dedbd2] bg-white p-3">
          <h3 className="mb-2 text-sm font-semibold">Answer</h3>
          <p className="whitespace-pre-wrap text-sm leading-6">
            {trace.answer || trace.final_answer || "No answer recorded."}
          </p>
        </section>

        <JsonBlock title="Dense Results" value={trace.dense_results} />
        <JsonBlock title="Sparse Results" value={trace.sparse_results} />
        <JsonBlock title="Merged Results" value={trace.merged_results} />
        <JsonBlock title="Reranked Results" value={trace.reranked_results} />
        <JsonBlock title="Scores" value={trace.scores || trace.quality_signals} />
        <JsonBlock title="Errors" value={trace.errors || trace.error} />
        <JsonBlock title="Raw Trace" value={trace} />
      </div>
    </section>
  );
}
