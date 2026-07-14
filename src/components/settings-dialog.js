import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export function SettingsDialog({ open, initialSettings, onClose, onSave, }) {
    const [baseUrl, setBaseUrl] = useState(initialSettings.baseUrl);
    const [apiKey, setApiKey] = useState(initialSettings.apiKey);
    const [model, setModel] = useState(initialSettings.model);
    if (!open)
        return null;
    function handleSave() {
        onSave({ baseUrl: baseUrl.trim(), apiKey: apiKey.trim(), model: model.trim() });
        onClose();
    }
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60", children: _jsxs("div", { className: "w-full max-w-md rounded-lg border border-neutral-800 bg-neutral-950 p-5 text-neutral-200 shadow-xl", children: [_jsx("h2", { className: "mb-4 text-base font-semibold text-neutral-100", children: "Settings" }), _jsxs("label", { className: "mb-3 block text-sm", children: [_jsx("span", { className: "mb-1 block text-neutral-400", children: "API base URL" }), _jsx("input", { value: baseUrl, onChange: (e) => setBaseUrl(e.target.value), placeholder: "https://api.example.com/v1", className: "w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-500" })] }), _jsxs("label", { className: "mb-3 block text-sm", children: [_jsx("span", { className: "mb-1 block text-neutral-400", children: "API key" }), _jsx("input", { value: apiKey, onChange: (e) => setApiKey(e.target.value), type: "password", placeholder: "sk-...", className: "w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-500" })] }), _jsxs("label", { className: "mb-5 block text-sm", children: [_jsx("span", { className: "mb-1 block text-neutral-400", children: "Model" }), _jsx("input", { value: model, onChange: (e) => setModel(e.target.value), placeholder: "gpt-4o-mini", className: "w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-neutral-500" })] }), _jsxs("div", { className: "flex justify-end gap-2", children: [_jsx("button", { type: "button", onClick: onClose, className: "rounded-md px-3 py-2 text-sm text-neutral-400 hover:text-neutral-200", children: "Cancel" }), _jsx("button", { type: "button", onClick: handleSave, className: "rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500", children: "Save" })] })] }) }));
}
