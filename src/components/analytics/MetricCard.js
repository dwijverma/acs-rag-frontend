export function MetricCard({ label, value, detail }) {
  return (
    <div className="rounded-md border border-[#dedbd2] bg-white p-4">
      <div className="text-2xl font-semibold text-[#171717]">{value}</div>
      <div className="mt-1 text-sm font-medium">{label}</div>
      {detail && <div className="mt-2 text-xs text-[#706b61]">{detail}</div>}
    </div>
  );
}
