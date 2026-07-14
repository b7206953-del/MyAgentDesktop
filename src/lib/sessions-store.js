import { atom } from "nanostores";
const STORAGE_KEY = "myAgentDesktop.sessions.v1";
function loadSessions() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    }
    catch {
        return [];
    }
}
export const sessionsAtom = atom(loadSessions());
export const activeSessionIdAtom = atom(sessionsAtom.get()[0]?.id ?? null);
sessionsAtom.subscribe((sessions) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
});
function makeId() {
    return crypto.randomUUID();
}
export function createSession() {
    const session = {
        id: makeId(),
        title: "New chat",
        createdAt: Date.now(),
        messages: [],
    };
    sessionsAtom.set([session, ...sessionsAtom.get()]);
    activeSessionIdAtom.set(session.id);
    return session;
}
export function deleteSession(sessionId) {
    const remaining = sessionsAtom.get().filter((s) => s.id !== sessionId);
    sessionsAtom.set(remaining);
    if (activeSessionIdAtom.get() === sessionId) {
        activeSessionIdAtom.set(remaining[0]?.id ?? null);
    }
}
export function getSession(sessionId) {
    return sessionsAtom.get().find((s) => s.id === sessionId);
}
function updateSession(sessionId, update) {
    sessionsAtom.set(sessionsAtom.get().map((s) => (s.id === sessionId ? update(s) : s)));
}
export function appendMessage(sessionId, message) {
    updateSession(sessionId, (session) => {
        const messages = [...session.messages, message];
        const title = session.messages.length === 0 && message.role === "user"
            ? deriveTitle(message.content)
            : session.title;
        return { ...session, messages, title };
    });
}
export function patchMessage(sessionId, messageId, patch) {
    updateSession(sessionId, (session) => ({
        ...session,
        messages: session.messages.map((m) => m.id === messageId ? { ...m, ...patch } : m),
    }));
}
function deriveTitle(firstMessage) {
    const trimmed = firstMessage.trim().replace(/\s+/g, " ");
    return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed || "New chat";
}
