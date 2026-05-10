const navItems = [
  { id: "chat", label: "Chat", icon: "C" },
  { id: "documents", label: "Documents", icon: "D" },
  { id: "analytics", label: "Analytics", icon: "A" },
];

export function Sidebar({ activePanel, onPanelChange }) {
  return (
    <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[#dedbd2] bg-[#262521] text-white md:flex">
      <div className="border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#14a17d] text-sm font-bold">
            ACS
          </div>
          <div>
            <div className="text-sm font-semibold">Knowledge Ops</div>
            <div className="text-xs text-white/55">SOP RAG Console</div>
          </div>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onPanelChange(item.id)}
            className={`flex h-10 items-center gap-3 rounded-md px-3 text-left text-sm ${
              activePanel === item.id
                ? "bg-white text-[#181713]"
                : "text-white/78 hover:bg-white/10"
            }`}
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-white/10 text-xs">
              {item.icon}
            </span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4 text-xs leading-5 text-white/55">
        Local development shell for employee chat, admin ingestion, and RAG trace review.
      </div>
    </aside>
  );
}
