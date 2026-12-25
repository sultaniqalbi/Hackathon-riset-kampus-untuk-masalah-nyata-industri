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

interface LlmTextInput {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
}

function normalizeOpenAiBase(url: string): string {
  return url.replace(/\/+$/, "").replace(/\/chat\/completions$/, "");
}

async function callGemini(
  apiKey: string,
  input: { systemPrompt: string; userPrompt: string; imageBase64?: string; mimeType?: string; maxTokens?: number }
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

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: input.systemPrompt }] },
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: 0.2,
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
  input: { systemPrompt: string; userPrompt: string; imageDataUrl?: string; maxTokens?: number }
): Promise<LlmTextResult | null> {
  const userContent = input.imageDataUrl
    ? [
        { type: "text", text: input.userPrompt },
        { type: "image_url", image_url: { url: input.imageDataUrl } },
      ]
    : input.userPrompt;

  const res = await fetch(`${normalizeOpenAiBase(baseUrl)}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: input.maxTokens ?? 350,
      messages: [
        { role: "system", content: input.systemPrompt },
        { role: "user", content: userContent },
      ],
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
    try {
      const hit = await callOpenAiCompatible(
        "groq",
        "https://api.groq.com/openai/v1",
        groqKey,
        "llama-3.3-70b-versatile",
        input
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
    for (const model of ["auto", "qwen3.8-27b", "gemma-4-26b-a4b", "llama-3.3-70b"]) {
      try {
        const hit = await callOpenAiCompatible("freellmapi", freeUrl, freeKey, model, input);
        if (hit) return hit;
      } catch {
        // Try next model
      }
    }
  }

  return null;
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
    for (const model of ["qwen2.5-vl-72b", "qwen3-vl-30b-a3b", "nemotron-3.5-super-vl", "nemotron3-omni-30b"]) {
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
