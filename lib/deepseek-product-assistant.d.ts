import type { ProductAssistantMessage, ProductAssistantResult } from "./ai-product-assistant-knowledge"

export const DEEPSEEK_PRODUCT_ASSISTANT_URL: string
export const DEFAULT_DEEPSEEK_PRODUCT_ASSISTANT_MODEL: string

export function requestDeepSeekProductAssistant(input: {
  messages: readonly ProductAssistantMessage[]
  apiKey?: string
  model?: string
  fetchImpl?: typeof fetch
}): Promise<{
  result: ProductAssistantResult
  model: string
  usage: unknown
}>
