import type { StrikingAnalysis } from "../../shared/analysis.js";

/** Media normalizado que recibe el proveedor de IA. */
export interface MediaInput {
  /** base64 del archivo (sin prefijo data:). */
  dataBase64: string;
  /** mime type, p. ej. video/mp4, image/jpeg. */
  mimeType: string;
  /** "video" | "image" — derivado del mime. */
  kind: "video" | "image";
  filename: string;
}

/**
 * Interfaz abstracta de proveedor de análisis.
 *
 * Cualquier proveedor (Gemini hoy; Claude/GPT mañana con muestreo de cuadros)
 * implementa este contrato. El resto de la app no conoce el proveedor concreto.
 */
export interface AnalysisProvider {
  readonly name: string;
  /** Analiza el media de striking y devuelve el análisis estructurado (ya validado). */
  analyzeStriking(media: MediaInput): Promise<StrikingAnalysis>;
}

/** Error de dominio del proveedor, con código para que el cliente reaccione. */
export class ProviderError extends Error {
  code: string;
  constructor(message: string, code = "PROVIDER_ERROR") {
    super(message);
    this.name = "ProviderError";
    this.code = code;
  }
}
