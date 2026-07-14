import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef } from "react";
import clsx from "clsx";
export function ChatThread({ messages }) {
    const bottomRef = useRef(null);
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: "end" });
    }, [messages]);
    if (messages.length === 0) {
        return (_jsx("div", { className: "flex flex-1 items-center justify-center text-neutral-500", children: "Start a new conversation" }));
    }
    return (_jsx("div", { className: "flex-1 overflow-y-auto px-6 py-4", children: _jsxs("div", { className: "mx-auto flex max-w-3xl flex-col gap-4", children: [messages.map((message) => (_jsx("div", { className: clsx("flex", message.role === "user" ? "justify-end" : "justify-start"), children: _jsxs("div", { className: clsx("max-w-[80%] whitespace-pre-wrap rounded-lg px-4 py-2 text-sm", message.role === "user"
                            ? "bg-blue-600 text-white"
                            : "bg-neutral-800 text-neutral-100", message.error && "border border-red-500 text-red-300"), children: [message.content || (message.pending ? "…" : ""), message.error && (_jsx("div", { className: "mt-1 text-xs text-red-400", children: message.error }))] }) }, message.id))), _jsx("div", { ref: bottomRef })] }) }));
}
