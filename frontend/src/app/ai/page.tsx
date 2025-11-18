"use client";

import { useState } from "react";
import Button from "../components/Button";

type Msg = { role: "user" | "assistant"; content: string };

export default function AIPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string>("google/gemini-2.0-flash");

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, model }),
      });
      if (!res.ok) throw new Error("İstek başarısız");
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content || "";
      setMessages((m) => [...m, { role: "assistant", content }]);
    } catch (e: any) {
      setError(e.message || "Hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-6 py-10">
      <h1 className="text-2xl font-bold mb-4">AI Asistan</h1>
      <div className="mb-3 flex items-center gap-3">
        <label htmlFor="model" className="text-sm">Model</label>
        <select id="model" className="border p-2 rounded" value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="google/gemini-2.0-flash">Gemini 2.0 Flash (hızlı)</option>
          <option value="meta-llama/llama-3.1-8b-instruct">Llama 3.1 8B Instruct</option>
          <option value="qwen/qwen2.5-7b-instruct">Qwen 2.5 7B Instruct</option>
          <option value="mistralai/mistral-small">Mistral Small</option>
          <option value="openai/gpt-4o-mini">GPT-4o mini</option>
        </select>
      </div>
      <div className="rounded border p-4 mb-4 min-h-[200px]">
        {messages.length === 0 && <p className="text-sm opacity-60">Mesajlar burada görünecek.</p>}
        <ul className="space-y-3">
          {messages.map((m, i) => (
            <li key={i} className={m.role === "user" ? "text-black dark:text-white" : "text-zinc-700 dark:text-zinc-300"}>{m.content}</li>
          ))}
        </ul>
      </div>
      <div className="flex gap-2">
        <input
          className="flex-1 border p-2 rounded"
          placeholder="Mesajınızı yazın"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Mesaj giriş alanı"
        />
        <Button onClick={send} disabled={loading} ariaLabel="Gönder">
          {loading ? "Gönderiliyor..." : "Gönder"}
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
