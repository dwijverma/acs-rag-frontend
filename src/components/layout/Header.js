const panelTitles = {
  chat: "SOP Assistant",
  documents: "Knowledge Base",
  analytics: "RAG Performance",
};

export function Header({
  activePanel,
  health,
  userEmail,
  onEmailChange,
  onRefreshHealth,
}) {
  const isConnected = health.status === "connected";
  const isChecking = health.status === "checking";

  return (
    <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#dedbd2] bg-white px-4 py-3 lg:px-6">
      <div>
        <h1 className="text-base font-semibold text-[#111111]">
          {panelTitles[activePanel]}
        </h1>
        <p className="text-xs text-[#6f6a60]">FastAPI RAG backend at local dev API</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 rounded-md border border-[#d6d2c8] bg-[#fbfaf7] px-3 py-2 text-sm">
          <span className="text-xs font-medium text-[#6f6a60]">User</span>
          <input
            value={userEmail}
            onChange={(event) => onEmailChange(event.target.value)}
            className="w-48 bg-transparent text-sm outline-none"
            aria-label="User email"
          />
        </label>
        <button
          onClick={onRefreshHealth}
          className="flex h-10 items-center gap-2 rounded-md border border-[#d6d2c8] bg-white px-3 text-sm hover:bg-[#f3f1eb]"
          title={health.detail}
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? "bg-emerald-500" : isChecking ? "bg-amber-400" : "bg-red-500"
            }`}
          />
          {isConnected ? "Connected" : isChecking ? "Checking" : "Disconnected"}
        </button>
      </div>
    </header>
  );
}
