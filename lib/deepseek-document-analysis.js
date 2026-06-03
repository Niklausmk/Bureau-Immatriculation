const {
  buildDeepSeekDocumentPrompt,
  parseDeepSeekExtractionResponse,
} = require("./document-ai-extraction")

const DEEPSEEK_CHAT_COMPLETIONS_URL = "https://api.deepseek.com/chat/completions"
const DEFAULT_DEEPSEEK_MODEL = "deepseek-v4-flash"

async function requestDeepSeekDocumentAnalysis({
  orderId,
  documents,
  apiKey,
  referenceDateIso,
  model = process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_MODEL,
  fetchImpl = globalThis.fetch,
}) {
  if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
    throw new Error("DEEPSEEK_API_KEY manquant.")
  }

  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch API indisponible pour appeler DeepSeek.")
  }

  const prompt = buildDeepSeekDocumentPrompt({
    orderId,
    referenceDateIso,
    documents,
  })
  const response = await fetchImpl(DEEPSEEK_CHAT_COMPLETIONS_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: prompt.system },
        { role: "user", content: prompt.user },
      ],
      response_format: { type: "json_object" },
      thinking: { type: "disabled" },
      temperature: 0,
      max_tokens: 2400,
    }),
  })

  const json = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(`DeepSeek a refuse l'analyse des documents (HTTP ${response.status}).`)
  }

  const content = json?.choices?.[0]?.message?.content
  if (!content || typeof content !== "string") {
    throw new Error("DeepSeek n'a pas retourne de contenu exploitable.")
  }

  return {
    result: parseDeepSeekExtractionResponse(content, { referenceDateIso }),
    model: json?.model || model,
    usage: json?.usage || null,
    promptDocuments: prompt.documents,
  }
}

exports.DEFAULT_DEEPSEEK_MODEL = DEFAULT_DEEPSEEK_MODEL
exports.DEEPSEEK_CHAT_COMPLETIONS_URL = DEEPSEEK_CHAT_COMPLETIONS_URL
exports.requestDeepSeekDocumentAnalysis = requestDeepSeekDocumentAnalysis
