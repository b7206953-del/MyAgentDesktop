import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useStore } from "@nanostores/react";
import clsx from "clsx";
import { activeSessionIdAtom, createSession, deleteSession, sessionsAtom, } from "@/lib/sessions-store";
export function Sidebar({ onOpenSettings }) {
    const sessions = useStore(sessionsAtom);
    const activeSessionId = useStore(activeSessionIdAtom);
    return (_jsxs("aside", { className: "flex h-full w-64 flex-col border-r border-neutral-800 bg-neutral-950 text-neutral-200", children: [_jsx("div", { className: "p-3", children: _jsx("button", { type: "button", onClick: () => createSession(), className: "w-full rounded-md bg-neutral-800 px-3 py-2 text-left text-sm font-medium text-neutral-100 hover:bg-neutral-700", children: "+ New chat" }) }), _jsxs("nav", { className: "flex-1 overflow-y-auto px-2", children: [sessions.length === 0 && (_jsx("p", { className: "px-2 py-4 text-sm text-neutral-500", children: "No sessions yet" })), sessions.map((session) => (_jsxs("div", { className: clsx("group mb-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm cursor-pointer", session.id === activeSessionId
                            ? "bg-neutral-800 text-neutral-50"
                            : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"), onClick: () => activeSessionIdAtom.set(session.id), children: [_jsx("span", { className: "flex-1 truncate", children: session.title }), _jsx("button", { type: "button", "aria-label": "Delete session", className: "hidden shrink-0 rounded px-1 text-neutral-500 hover:text-neutral-200 group-hover:block", onClick: (e) => {
                                    e.stopPropagation();
                                    deleteSession(session.id);
                                }, children: "\u00D7" })] }, session.id)))] }), _jsx("div", { className: "border-t border-neutral-800 p-2", children: _jsx("button", { type: "button", onClick: onOpenSettings, className: "w-full rounded-md px-3 py-2 text-left text-sm text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200", children: "\u2699 Settings" }) })] }));
}
