import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt: string | undefined = body?.prompt;
    const messages = body?.messages;
    const allowedModels = [
      "google/gemini-2.0-flash",
      "meta-llama/llama-3.1-8b-instruct",
      "qwen/qwen2.5-7b-instruct",
      "mistralai/mistral-small",
      "openai/gpt-4o-mini",
    ];
    const defaultModel = "google/gemini-2.0-flash";
    const requestedModel: string | undefined = body?.model;
    const model = requestedModel && typeof requestedModel === "string" ? requestedModel : defaultModel;

    if (!prompt && !messages) {
      return NextResponse.json({ code: "invalid_request", error: "prompt_or_messages_required" }, { status: 400 });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ code: "missing_api_key", error: "Server missing OPENROUTER_API_KEY" }, { status: 401 });
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";

    const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": origin,
        "X-Title": "CV Builder",
      },
      body: JSON.stringify({
        model: allowedModels.includes(model) ? model : defaultModel,
        messages: messages || [{ role: "user", content: prompt }],
      }),
    });

    if (!r.ok) {
      const text = await r.text();
      return NextResponse.json({ code: "upstream_error", error: text }, { status: r.status });
    }

    const data = await r.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ code: "server_error", error: e?.message || "unknown" }, { status: 500 });
  }
}
