import { atom } from "nanostores";
import type { ChatMessage, Session } from "./types";

const STORAGE_KEY = "myAgentDesktop.sessions.v1";

function loadSessions(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const sessionsAtom = atom<Session[]>(loadSessions());
export const activeSessionIdAtom = atom<string | null>(
  sessionsAtom.get()[0]?.id ?? null,
);

sessionsAtom.subscribe((sessions) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
});

function makeId(): string {
  return crypto.randomUUID();
}

export function createSession(): Session {
  const session: Session = {
    id: makeId(),
    title: "New chat",
    createdAt: Date.now(),
    messages: [],
  };
  sessionsAtom.set([session, ...sessionsAtom.get()]);
  activeSessionIdAtom.set(session.id);
  return session;
}

export function deleteSession(sessionId: string): void {
  const remaining = sessionsAtom.get().filter((s) => s.id !== sessionId);
  sessionsAtom.set(remaining);
  if (activeSessionIdAtom.get() === sessionId) {
    activeSessionIdAtom.set(remaining[0]?.id ?? null);
  }
}

export function getSession(sessionId: string): Session | undefined {
  return sessionsAtom.get().find((s) => s.id === sessionId);
}

function updateSession(sessionId: string, update: (session: Session) => Session): void {
  sessionsAtom.set(
    sessionsAtom.get().map((s) => (s.id === sessionId ? update(s) : s)),
  );
}

export function appendMessage(sessionId: string, message: ChatMessage): void {
  updateSession(sessionId, (session) => {
    const messages = [...session.messages, message];
    const title =
      session.messages.length === 0 && message.role === "user"
        ? deriveTitle(message.content)
        : session.title;
    return { ...session, messages, title };
  });
}

export function patchMessage(
  sessionId: string,
  messageId: string,
  patch: Partial<ChatMessage>,
): void {
  updateSession(sessionId, (session) => ({
    ...session,
    messages: session.messages.map((m) =>
      m.id === messageId ? { ...m, ...patch } : m,
    ),
  }));
}

function deriveTitle(firstMessage: string): string {
  const trimmed = firstMessage.trim().replace(/\s+/g, " ");
  return trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed || "New chat";
}
