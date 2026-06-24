import {
  strikingAnalysisSchema,
  type StrikingAnalysis,
} from "../../shared/analysis.js";

export { strikingAnalysisSchema };
export type { StrikingAnalysis };

/**
 * Intenta extraer un objeto JSON de un texto que (idealmente) es solo JSON,
 * pero que a veces viene envuelto en ```json ... ``` o con texto alrededor.
 */
export function extractJsonObject(raw: string): string | null {
  if (!raw) return null;
  let text = raw.trim();

  // Quita fences de markdown si los hubiera.
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();

  // Si ya empieza por { asumimos JSON directo.
  if (text.startsWith("{") && text.endsWith("}")) return text;

  // Si no, recorta desde la primera { hasta la última } balanceada.
  const first = text.indexOf("{");
  const last = text.lastIndexOf("}");
  if (first !== -1 && last !== -1 && last > first) {
    return text.slice(first, last + 1);
  }
  return null;
}

export interface ParseResult {
  ok: boolean;
  data?: StrikingAnalysis;
  /** Mensaje de error legible (para reintento/log), si ok === false. */
  error?: string;
}

/**
 * Parsea + valida la salida cruda del modelo contra el esquema zod.
 * No lanza: devuelve un resultado para que el orquestador decida reintentar.
 */
export function parseStrikingAnalysis(raw: string): ParseResult {
  const jsonText = extractJsonObject(raw);
  if (!jsonText) {
    return { ok: false, error: "No se encontró un objeto JSON en la respuesta." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    return {
      ok: false,
      error: `JSON sintácticamente inválido: ${(e as Error).message}`,
    };
  }

  const result = strikingAnalysisSchema.safeParse(parsed);
  if (!result.success) {
    return {
      ok: false,
      error: `JSON no cumple el esquema: ${result.error.issues
        .slice(0, 6)
        .map((i) => `${i.path.join(".") || "(raíz)"}: ${i.message}`)
        .join("; ")}`,
    };
  }

  return { ok: true, data: result.data };
}
