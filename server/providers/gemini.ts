import {
  STRIKING_SYSTEM_PROMPT,
  SCHEMA_REMINDER,
} from "../prompts/strikingSystemPrompt.js";
import { parseStrikingAnalysis } from "../lib/schema.js";
import type { StrikingAnalysis } from "../../shared/analysis.js";
import {
  ProviderError,
  type AnalysisProvider,
  type MediaInput,
} from "./types.js";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

interface GeminiPart {
  text?: string;
  inline_data?: { mime_type: string; data: string };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
}

/**
 * Proveedor Gemini. Sube el media de forma NATIVA (inline base64) y pide JSON.
 *
 * Gemini procesa video e imagen nativamente, por eso es el primer proveedor.
 * Para clips/archivos grandes habría que pasar a la File API de Gemini; en el
 * MVP usamos inline_data (apto para clips cortos / imágenes), lo que además
 * encaja con los límites de body de las funciones serverless.
 */
export class GeminiProvider implements AnalysisProvider {
  readonly name = "gemini";
  private apiKey: string;
  private model: string;

  constructor(opts: { apiKey: string; model: string }) {
    if (!opts.apiKey) {
      throw new ProviderError(
        "Falta AI_API_KEY en el servidor.",
        "MISSING_API_KEY"
      );
    }
    this.apiKey = opts.apiKey;
    this.model = opts.model || "gemini-2.5-flash";
  }

  async analyzeStriking(media: MediaInput): Promise<StrikingAnalysis> {
    // Intento 1: prompt normal.
    const first = await this.generate([
      { inline_data: { mime_type: media.mimeType, data: media.dataBase64 } },
      { text: SCHEMA_REMINDER },
    ]);

    const parsed1 = parseStrikingAnalysis(first);
    if (parsed1.ok && parsed1.data) return parsed1.data;

    // Intento 2 (único reintento): pedir corrección del JSON, reenviando el media.
    const repaired = await this.generate([
      { inline_data: { mime_type: media.mimeType, data: media.dataBase64 } },
      {
        text:
          `Tu respuesta anterior NO era JSON válido según el esquema. Error: ${parsed1.error}.\n` +
          `Corrige el JSON para cumplir EXACTAMENTE el esquema. Responde solo con el objeto JSON.\n\n` +
          SCHEMA_REMINDER,
      },
    ]);

    const parsed2 = parseStrikingAnalysis(repaired);
    if (parsed2.ok && parsed2.data) return parsed2.data;

    throw new ProviderError(
      `El modelo no devolvió un JSON válido tras reintentar (${parsed2.error}).`,
      "MALFORMED_JSON"
    );
  }

  /** Una llamada a generateContent. Devuelve el texto crudo del candidato. */
  private async generate(parts: GeminiPart[]): Promise<string> {
    const url = `${GEMINI_BASE}/${encodeURIComponent(
      this.model
    )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const body = {
      system_instruction: { parts: [{ text: STRIKING_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.4,
        maxOutputTokens: 4096,
      },
    };

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch (e) {
      throw new ProviderError(
        `No se pudo contactar al proveedor de IA: ${(e as Error).message}`,
        "NETWORK_ERROR"
      );
    }

    const json = (await res.json().catch(() => ({}))) as GeminiResponse;

    if (!res.ok) {
      const msg = json.error?.message || `HTTP ${res.status}`;
      const code =
        res.status === 401 || res.status === 403
          ? "BAD_API_KEY"
          : res.status === 429
            ? "RATE_LIMITED"
            : "PROVIDER_HTTP_ERROR";
      throw new ProviderError(`Error del proveedor de IA: ${msg}`, code);
    }

    if (json.promptFeedback?.blockReason) {
      throw new ProviderError(
        `El contenido fue bloqueado por el proveedor (${json.promptFeedback.blockReason}).`,
        "CONTENT_BLOCKED"
      );
    }

    const text = json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();

    if (!text) {
      throw new ProviderError(
        "El proveedor de IA devolvió una respuesta vacía.",
        "EMPTY_RESPONSE"
      );
    }
    return text;
  }
}
