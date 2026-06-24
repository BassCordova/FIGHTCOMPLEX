/**
 * Tipos del esquema de análisis para el cliente.
 * Reexportados desde el contrato compartido para no duplicar la definición:
 * el servidor valida con zod y el cliente consume el mismo tipo inferido.
 */
export type {
  StrikingAnalysis,
  Golpe,
  MomentoClave,
  AnalyzeRequestBody,
  ApiErrorBody,
} from "../../shared/analysis";

/** Estados de la máquina de la app. */
export type AppState = "idle" | "uploading" | "analyzing" | "report" | "error";

/** Límites de validación en cliente (overridable por env de build). */
export const CLIENT_LIMITS = {
  maxFileMb: Number(import.meta.env.VITE_MAX_FILE_MB ?? 4),
  maxVideoSeconds: Number(import.meta.env.VITE_MAX_VIDEO_SECONDS ?? 30),
};

export const ACCEPTED_EXTENSIONS = [".mp4", ".mov", ".jpg", ".jpeg", ".png"];
export const ACCEPTED_MIME = [
  "video/mp4",
  "video/quicktime",
  "image/jpeg",
  "image/png",
];
