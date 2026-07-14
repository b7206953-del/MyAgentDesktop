import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@nanostores/react";
import { Sidebar } from "@/components/sidebar";
import { ChatThread } from "@/components/chat-thread";
import { Composer } from "@/components/composer";
import { SettingsDialog } from "@/components/settings-dialog";
import { activeSessionIdAtom, appendMessage, createSession, patchMessage, sessionsAtom, } from "@/lib/sessions-store";
import { streamChatCompletion } from "@/lib/openai-stream";
const EMPTY_SETTINGS = { baseUrl: "", apiKey: "", model: "" };
export function App() {
    const sessions = useStore(sessionsAtom);
    const activeSessionId = useStore(activeSessionIdAtom);
    const activeSession = sessions.find((s) => s.id === activeSessionId);
    const [settings, setSettings] = useState(EMPTY_SETTINGS);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [isStreaming, setIsStreaming] = useState(false);
    const abortRef = useRef(null);
    useEffect(() => {
        window.myAgentDesktop.getSettings().then((loaded) => {
            setSettings(loaded);
            if (!loaded.baseUrl)
                setSettingsOpen(true);
        });
    }, []);
    useEffect(() => {
        return () => abortRef.current?.abort();
    }, []);
    async function handleSubmit(text) {
        if (!settings.baseUrl) {
            setSettingsOpen(true);
            return;
        }
        const session = activeSession ?? createSession();
        const sessionId = session.id;
        const userMessage = {
            id: crypto.randomUUID(),
            role: "user",
            content: text,
        };
        appendMessage(sessionId, userMessage);
        const assistantId = crypto.randomUUID();
        appendMessage(sessionId, {
            id: assistantId,
            role: "assistant",
            content: "",
            pending: true,
        });
        const controller = new AbortController();
        abortRef.current = controller;
        setIsStreaming(true);
        let accumulated = "";
        let flushScheduled = false;
        const flush = () => {
            flushScheduled = false;
            patchMessage(sessionId, assistantId, { content: accumulated });
        };
        const scheduleFlush = () => {
            if (flushScheduled)
                return;
            flushScheduled = true;
            requestAnimationFrame(flush);
        };
        try {
            const priorMessages = [...session.messages, userMessage];
            for await (const delta of streamChatCompletion({
                settings,
                messages: priorMessages,
                signal: controller.signal,
            })) {
                accumulated += delta;
                scheduleFlush();
            }
            patchMessage(sessionId, assistantId, { content: accumulated, pending: false });
        }
        catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            patchMessage(sessionId, assistantId, {
                pending: false,
                error: message,
            });
        }
        finally {
            setIsStreaming(false);
            abortRef.current = null;
        }
    }
    return (_jsxs("div", { className: "flex h-screen w-screen bg-neutral-900 text-neutral-100", children: [_jsx(Sidebar, { onOpenSettings: () => setSettingsOpen(true) }), _jsxs("main", { className: "flex min-w-0 flex-1 flex-col", children: [_jsx(ChatThread, { messages: activeSession?.messages ?? [] }), _jsx(Composer, { disabled: isStreaming, placeholder: settings.baseUrl ? "Message your agent…" : "Configure settings to start chatting", onSubmit: handleSubmit })] }), _jsx(SettingsDialog, { open: settingsOpen, initialSettings: settings, onClose: () => setSettingsOpen(false), onSave: (next) => {
                    setSettings(next);
                    window.myAgentDesktop.saveSettings(next);
                } })] }));
}
