export function StatusDot({ status }) {
  const normalized = String(status || "").toLowerCase();
  const healthy =
    normalized === "healthy" ||
    normalized === "completed" ||
    normalized === "ready" ||
    normalized === "indexed";

  return (
    <span className="inline-flex items-center gap-2 text-xs text-[#706b61]">
      <span
        className={`h-2.5 w-2.5 rounded-full ${
          healthy ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {status || "unknown"}
    </span>
  );
}
