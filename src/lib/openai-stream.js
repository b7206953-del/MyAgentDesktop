function toApiMessages(messages) {
    return messages
        .filter((m) => !m.pending || m.content.length > 0)
        .map((m) => ({ role: m.role, content: m.content }));
}
/**
 * Streams a chat completion from an OpenAI-compatible `/chat/completions`
 * endpoint, yielding incremental assistant text as it arrives over SSE.
 */
export async function* streamChatCompletion({ settings, messages, signal, }) {
    const baseUrl = settings.baseUrl.replace(/\/+$/, "");
    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        signal,
        headers: {
            "Content-Type": "application/json",
            ...(settings.apiKey ? { Authorization: `Bearer ${settings.apiKey}` } : {}),
        },
        body: JSON.stringify({
            model: settings.model,
            messages: toApiMessages(messages),
            stream: true,
        }),
    });
    if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(`Request failed (${response.status}): ${detail || response.statusText}`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
        const { done, value } = await reader.read();
        if (done)
            break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:"))
                continue;
            const data = trimmed.slice("data:".length).trim();
            if (data === "[DONE]")
                return;
            let parsed;
            try {
                parsed = JSON.parse(data);
            }
            catch {
                continue;
            }
            const delta = parsed?.choices?.[0]?.delta?.content;
            if (delta)
                yield delta;
        }
    }
}
