import { useStore } from "@nanostores/react";
import clsx from "clsx";
import {
  activeSessionIdAtom,
  createSession,
  deleteSession,
  sessionsAtom,
} from "@/lib/sessions-store";

interface SidebarProps {
  onOpenSettings: () => void;
}

export function Sidebar({ onOpenSettings }: SidebarProps) {
  const sessions = useStore(sessionsAtom);
  const activeSessionId = useStore(activeSessionIdAtom);

  return (
    <aside className="flex h-full w-64 flex-col border-r border-neutral-800 bg-neutral-950 text-neutral-200">
      <div className="p-3">
        <button
          type="button"
          onClick={() => createSession()}
          className="w-full rounded-md bg-neutral-800 px-3 py-2 text-left text-sm font-medium text-neutral-100 hover:bg-neutral-700"
        >
          + New chat
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2">
        {sessions.length === 0 && (
          <p className="px-2 py-4 text-sm text-neutral-500">No sessions yet</p>
        )}
        {sessions.map((session) => (
          <div
            key={session.id}
            className={clsx(
              "group mb-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer",
              session.id === activeSessionId
                ? "bg-neutral-800 text-neutral-50"
                : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200",
            )}
            onClick={() => activeSessionIdAtom.set(session.id)}
          >
            <span className="flex-1 truncate">{session.title}</span>
            <button
              type="button"
              aria-label="Delete session"
              className="hidden shrink-0 rounded px-1 text-neutral-500 hover:text-neutral-200 group-hover:block"
              onClick={(e) => {
                e.stopPropagation();
                deleteSession(session.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
      </nav>

      <div className="border-t border-neutral-800 p-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full rounded-md px-3 py-2 text-left text-sm text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
        >
          ⚙ Settings
        </button>
      </div>
    </aside>
  );
}
