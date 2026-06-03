const {
  buildProductAssistantPrompt,
  sanitizeProductAssistantResult,
} = require("./ai-product-assistant-knowledge")

const DEEPSEEK_PRODUCT_ASSISTANT_URL = "https://api.deepseek.com/chat/completions"
const DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL = "deepseek-v4-flash"

async function requestDeepSeekProductAssistant({
  messages,
  apiKey,
  model = process.env.DEEPSEEK_MODEL || DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL,
  fetchImpl = globalThis.fetch,
} = {}) {
  if (!apiKey || typeof apiKey !== "string" || !apiKey.trim()) {
    throw new Error("DEEPSEEK_API_KEY manquant.")
  }

  if (typeof fetchImpl !== "function") {
    throw new Error("Fetch API indisponible pour appeler DeepSeek.")
  }

  const prompt = buildProductAssistantPrompt(messages)
  const response = await fetchImpl(DEEPSEEK_PRODUCT_ASSISTANT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey.trim()}`,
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
      temperature: 0.2,
      max_tokens: 900,
    }),
  })

  const json = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(`DeepSeek a refusé la recommandation produit (HTTP ${response.status}).`)
  }

  const content = json?.choices?.[0]?.message?.content
  if (!content || typeof content !== "string") {
    throw new Error("DeepSeek n'a pas retourné de contenu exploitable.")
  }

  const result = normalizeDeepSeekProductResult(
    sanitizeProductAssistantResult(JSON.parse(extractJsonObject(content)))
  )

  return {
    result,
    model: json?.model || model,
    usage: json?.usage || null,
  }
}

function extractJsonObject(content) {
  const trimmed = String(content || "").trim()
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
  const candidate = fenced ? fenced[1].trim() : trimmed
  const firstBrace = candidate.indexOf("{")
  const lastBrace = candidate.lastIndexOf("}")

  if (firstBrace < 0 || lastBrace <= firstBrace) {
    throw new Error("DeepSeek response did not contain a JSON object.")
  }

  return candidate.slice(firstBrace, lastBrace + 1)
}

function normalizeDeepSeekProductResult(result) {
  if (result?.recommendedProduct !== "autre" || result?.confidence !== "low") {
    return result
  }

  const privateServiceWarnings = Array.isArray(result.warnings)
    ? result.warnings.filter((warning) => /service privé indépendant/i.test(String(warning || "")))
    : []

  if (!privateServiceWarnings.length || privateServiceWarnings.length === result.warnings.length) {
    return result
  }

  return {
    ...result,
    warnings: privateServiceWarnings,
  }
}

exports.DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL = DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL
exports.DEEPSEEK_PRODUCT_ASSISTANT_URL = DEEPSEEK_PRODUCT_ASSISTANT_URL
exports.requestDeepSeekProductAssistant = requestDeepSeekProductAssistant
