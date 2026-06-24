import type { StrikingAnalysis, ApiErrorBody } from "./types";

/** Error con mensaje legible para mostrar al usuario. */
export class AnalyzeError extends Error {
  code?: string;
  constructor(message: string, code?: string) {
    super(message);
    this.name = "AnalyzeError";
    this.code = code;
  }
}

/** Lee un File como base64 (sin el prefijo data:...,). */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new AnalyzeError("No se pudo leer el archivo."));
    reader.onload = () => {
      const result = reader.result as string;
      const comma = result.indexOf(",");
      resolve(comma !== -1 ? result.slice(comma + 1) : result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Obtiene la duración (s) de un video en el cliente, leyendo su metadata.
 * Permite validar la duración sin ffmpeg en el servidor.
 */
export function getVideoDurationSeconds(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(video.duration || 0);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new AnalyzeError("No se pudo leer la metadata del video."));
    };
    video.src = url;
  });
}

/** Envía el media al backend y devuelve el análisis validado. */
export async function analyzeMedia(file: File): Promise<StrikingAnalysis> {
  const dataBase64 = await fileToBase64(file);

  let res: Response;
  try {
    res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type,
        dataBase64,
      }),
    });
  } catch {
    throw new AnalyzeError(
      "No se pudo conectar con el servidor. Revisa tu conexión.",
      "NETWORK"
    );
  }

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    // respuesta no-JSON
  }

  if (!res.ok) {
    const err = payload as ApiErrorBody | null;
    throw new AnalyzeError(
      err?.error ?? `El análisis falló (HTTP ${res.status}).`,
      err?.code
    );
  }

  return payload as StrikingAnalysis;
}
