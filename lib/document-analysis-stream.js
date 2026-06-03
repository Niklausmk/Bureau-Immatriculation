function parseDocumentAnalysisStreamText(text) {
  const lines = String(text || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  let finalEvent = null

  for (const line of lines) {
    let event

    try {
      event = JSON.parse(line)
    } catch {
      continue
    }

    if (event && (event.type === "result" || event.type === "error")) {
      finalEvent = event
    }
  }

  if (!finalEvent) {
    throw new Error("Analyse IA sans resultat exploitable.")
  }

  if (finalEvent.type === "error") {
    return {
      type: "error",
      error: finalEvent.error ? String(finalEvent.error) : "Impossible d'analyser les documents.",
    }
  }

  return {
    type: "result",
    payload: finalEvent,
  }
}

exports.parseDocumentAnalysisStreamText = parseDocumentAnalysisStreamText
