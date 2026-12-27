export interface LlmTextResult {
  text: string;
  provider: string;
  model: string;
}

interface LlmVisionInput {
  systemPrompt: string;
  userPrompt: string;
  imageBase64: string;
  mimeType: string;
  maxTokens?: number;
}

export interface LlmChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface LlmTextInput {
  systemPrompt: string;
  userPrompt: string;
  history?: LlmChatMessage[];
  maxTokens?: number;
  timeoutMs?: number;
}

function normalizeOpenAiBase(url: string): string {
  return url.replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
}

async function callGemini(
  apiKey: string,
  input: {
    systemPrompt: string;
    userPrompt: string;
    history?: LlmChatMessage[];
    imageBase64?: string;
    mimeType?: string;
    maxTokens?: number;
    timeoutMs?: number;
  }
): Promise<LlmTextResult | null> {
  const model = "gemini-2.0-flash";
  const parts: Array<Record<string, unknown>> = [{ text: input.userPrompt }];
  if (input.imageBase64 && input.mimeType) {
    parts.push({
      inline_data: {
        mime_type: input.mimeType,
        data: input.imageBase64,
      },
    });
  }

  const contents = [
    ...(input.history ?? []).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    { role: "user", parts },
  ];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(input.timeoutMs ?? 15000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: input.systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: input.maxTokens ?? 350,
        },
      }),
    }
  );

  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  } | null;
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) return null;
  return { text, provider: "gemini", model };
}

async function callOpenAiCompatible(
  provider: string,
  baseUrl: string,
  apiKey: string,
  model: string,
  input: {
    systemPrompt: string;
    userPrompt: string;
    history?: LlmChatMessage[];
    imageDataUrl?: string;
    maxTokens?: number;
    timeoutMs?: number;
  }
): Promise<LlmTextResult | null> {
  const userContent = input.imageDataUrl
    ? [
        { type: "text", text: input.userPrompt },
        { type: "image_url", image_url: { url: input.imageDataUrl } },
      ]
    : input.userPrompt;

  const messages = [
    { role: "system", content: input.systemPrompt },
    ...(input.history ?? []).map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: userContent },
  ];

  const isFreeLlmText = provider === "freellmapi" && !input.imageDataUrl;
  const isGroqReasoning =
    provider === "groq" && !input.imageDataUrl && model.startsWith("openai/gpt-oss");
  const effectiveMaxTokens =
    isFreeLlmText || isGroqReasoning
      ? Math.max(input.maxTokens ?? 350, 900)
      : (input.maxTokens ?? 350);

  const res = await fetch(`${normalizeOpenAiBase(baseUrl)}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(input.timeoutMs ?? 15000),
    body: JSON.stringify({
      model,
      temperature: input.imageDataUrl ? 0.2 : 0.45,
      max_tokens: effectiveMaxTokens,
      ...(isGroqReasoning ? { reasoning_effort: "low" } : {}),
      ...(isFreeLlmText
        ? {
            reasoning_effort: "low",
            chat_template_kwargs: { enable_thinking: false },
          }
        : {}),
      messages,
    }),
  });

  if (!res.ok) return null;
  const data = (await res.json().catch(() => null)) as {
    choices?: Array<{ message?: { content?: string } }>;
  } | null;
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) return null;
  return { text, provider, model };
}

export async function runTextLlm(input: LlmTextInput): Promise<LlmTextResult | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const hit = await callGemini(geminiKey, input);
      if (hit) return hit;
    } catch {
      // Try next provider
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    const groqModels = [
      process.env.GROQ_TEXT_MODEL?.trim(),
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "qwen/qwen3.8-27b",
    ].filter((m): m is string => Boolean(m));
    for (const model of groqModels) {
      try {
        const hit = await callOpenAiCompatible(
          "groq",
          "https://api.groq.com/openai/v1",
          groqKey,
          model,
          input
        );
        if (hit) return hit;
      } catch {
        // Try next Groq model
      }
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    try {
      const hit = await callOpenAiCompatible(
        "openrouter",
        "https://openrouter.ai/api/v1",
        openRouterKey,
        "qwen/qwen3-14b:free",
        input
      );
      if (hit) return hit;
    } catch {
      // Try next provider
    }
  }

  const freeUrl = process.env.FREELLMAPI_BASE_URL?.trim();
  const freeKey = process.env.FREELLMAPI_API_KEY?.trim();
  if (freeUrl && freeKey) {
    const freeModels = [
      process.env.FREELLMAPI_TEXT_MODEL?.trim(),
      "auto",
      "qwen3.8-27b",
    ].filter((m): m is string => Boolean(m));
    for (const model of freeModels) {
      try {
        const hit = await callOpenAiCompatible("freellmapi", freeUrl, freeKey, model, input);
        if (hit) return hit;
      } catch {
        // Try next FreeLLMAPI model / fallback to local DB responder
      }
    }
  }

  return null;
}

export function pingFreeLlmWarmup(): void {
  const freeUrl = process.env.FREELLMAPI_BASE_URL?.trim();
  const freeKey = process.env.FREELLMAPI_API_KEY?.trim();
  if (!freeUrl || !freeKey) return;
  void fetch(`${normalizeOpenAiBase(freeUrl)}/models`, {
    headers: { Authorization: `Bearer ${freeKey}` },
    signal: AbortSignal.timeout(8000),
  }).catch(() => {});
}

export async function runVisionLlm(input: LlmVisionInput): Promise<LlmTextResult | null> {
  const imageDataUrl = `data:${input.mimeType};base64,${input.imageBase64}`;

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (geminiKey) {
    try {
      const hit = await callGemini(geminiKey, input);
      if (hit) return hit;
    } catch {
      // Try next provider
    }
  }

  const groqKey = process.env.GROQ_API_KEY?.trim();
  if (groqKey) {
    try {
      const hit = await callOpenAiCompatible(
        "groq",
        "https://api.groq.com/openai/v1",
        groqKey,
        "meta-llama/llama-4-scout-17b-16e-instruct",
        { ...input, imageDataUrl }
      );
      if (hit) return hit;
    } catch {
      // Try next provider
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    try {
      const hit = await callOpenAiCompatible(
        "openrouter",
        "https://openrouter.ai/api/v1",
        openRouterKey,
        "qwen/qwen2.5-vl-72b-instruct:free",
        { ...input, imageDataUrl }
      );
      if (hit) return hit;
    } catch {
      // Try next provider
    }
  }

  const freeUrl = process.env.FREELLMAPI_BASE_URL?.trim();
  const freeKey = process.env.FREELLMAPI_API_KEY?.trim();
  if (freeUrl && freeKey) {
    for (const model of ["auto", "qwen2.5-vl-72b", "qwen3-vl-30b-a3b", "nemotron-3.5-super-vl", "nemotron3-omni-30b"]) {
      try {
        const hit = await callOpenAiCompatible("freellmapi", freeUrl, freeKey, model, {
          ...input,
          imageDataUrl,
        });
        if (hit) return hit;
      } catch {
        // Try next model
      }
    }
  }

  return null;
}
