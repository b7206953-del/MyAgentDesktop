export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  /** True while an assistant message is still streaming in. */
  pending?: boolean;
  /** Set if the assistant turn ended in an error instead of a normal completion. */
  error?: string;
}

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  messages: ChatMessage[];
}

export interface AppSettings {
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface MyAgentDesktopBridge {
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: AppSettings) => Promise<boolean>;
  getVersion: () => Promise<string>;
}

declare global {
  interface Window {
    myAgentDesktop: MyAgentDesktopBridge;
  }
}
