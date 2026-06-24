import { GeminiProvider } from "../providers/gemini.js";
import { ProviderError, type AnalysisProvider } from "../providers/types.js";
import {
  limitsFromEnv,
  validateAndNormalize,
  MediaValidationError,
} from "../lib/media.js";
import type { StrikingAnalysis, AnalyzeRequestBody } from "../../shared/analysis.js";

/** Fábrica de proveedor según AI_PROVIDER. Preparada para añadir claude/openai. */
export function createProvider(env: NodeJS.ProcessEnv): AnalysisProvider {
  const provider = (env.AI_PROVIDER ?? "gemini").toLowerCase();
  const apiKey = env.AI_API_KEY ?? "";
  const model = env.AI_MODEL ?? "gemini-2.5-flash";

  switch (provider) {
    case "gemini":
      return new GeminiProvider({ apiKey, model });
    // case "claude": return new ClaudeProvider({ apiKey, model });  // Fase futura
    // case "openai": return new OpenAIProvider({ apiKey, model });  // Fase futura
    default:
      throw new ProviderError(
        `Proveedor de IA no soportado: "${provider}".`,
        "UNSUPPORTED_PROVIDER"
      );
  }
}

export interface RunResult {
  status: number;
  body:
    | StrikingAnalysis
    | { error: string; code?: string };
}

/**
 * Punto de entrada agnóstico del transporte HTTP.
 * Recibe el body ya parseado y devuelve { status, body } listo para responder.
 * Tanto Express (dev) como la función serverless de Vercel llaman aquí.
 */
export async function runAnalysis(
  rawBody: unknown,
  env: NodeJS.ProcessEnv
): Promise<RunResult> {
  const body = rawBody as Partial<AnalyzeRequestBody> | undefined;

  if (!body || typeof body !== "object") {
    return { status: 400, body: { error: "Petición inválida.", code: "BAD_REQUEST" } };
  }
  const { filename, mimeType, dataBase64 } = body;
  if (!mimeType || !dataBase64) {
    return {
      status: 400,
      body: { error: "Faltan datos del archivo (mimeType / dataBase64).", code: "BAD_REQUEST" },
    };
  }

  try {
    const limits = limitsFromEnv(env);
    const media = validateAndNormalize(
      { filename: filename ?? "clip", mimeType, dataBase64 },
      limits
    );

    const provider = createProvider(env);
    const analysis = await provider.analyzeStriking(media);
    return { status: 200, body: analysis };
  } catch (err) {
    if (err instanceof MediaValidationError) {
      return { status: 400, body: { error: err.message, code: err.code } };
    }
    if (err instanceof ProviderError) {
      // Errores de configuración → 500; de proveedor → 502.
      const status =
        err.code === "MISSING_API_KEY" || err.code === "UNSUPPORTED_PROVIDER"
          ? 500
          : 502;
      return { status, body: { error: err.message, code: err.code } };
    }
    const message = err instanceof Error ? err.message : "Error desconocido.";
    return { status: 500, body: { error: `Error inesperado: ${message}`, code: "UNEXPECTED" } };
  }
}
