import type { MediaInput } from "../providers/types.js";

/** Tipos MIME aceptados en el MVP (solo striking: video corto o imagen). */
export const ACCEPTED_VIDEO_MIME = ["video/mp4", "video/quicktime"];
export const ACCEPTED_IMAGE_MIME = ["image/jpeg", "image/png"];
export const ACCEPTED_MIME = [...ACCEPTED_VIDEO_MIME, ...ACCEPTED_IMAGE_MIME];

export class MediaValidationError extends Error {
  code: string;
  constructor(message: string, code = "INVALID_MEDIA") {
    super(message);
    this.name = "MediaValidationError";
    this.code = code;
  }
}

export interface MediaLimits {
  maxFileBytes: number;
  /** Solo informativo en servidor; la duración real se valida en cliente. */
  maxVideoSeconds: number;
}

export function limitsFromEnv(env: NodeJS.ProcessEnv): MediaLimits {
  const maxFileMb = Number(env.MAX_FILE_MB ?? 4);
  const maxVideoSeconds = Number(env.MAX_VIDEO_SECONDS ?? 30);
  return {
    maxFileBytes: Math.max(1, maxFileMb) * 1024 * 1024,
    maxVideoSeconds: Math.max(1, maxVideoSeconds),
  };
}

/** Calcula el tamaño en bytes de un string base64 (sin decodificarlo entero). */
export function base64Bytes(b64: string): number {
  const len = b64.length;
  if (len === 0) return 0;
  const padding = b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0;
  return Math.floor((len * 3) / 4) - padding;
}

interface RawUpload {
  filename: string;
  mimeType: string;
  dataBase64: string;
}

/**
 * Valida el archivo subido y lo normaliza a MediaInput.
 *
 * NOTA (Fase 0): no usamos ffmpeg aquí. La duración del video se valida en el
 * cliente con la metadata del elemento <video>. La interfaz queda preparada para
 * insertar validación con fluent-ffmpeg / extracción de cuadros en una fase futura.
 */
export function validateAndNormalize(
  upload: RawUpload,
  limits: MediaLimits
): MediaInput {
  const { filename, mimeType, dataBase64 } = upload;

  if (!dataBase64 || typeof dataBase64 !== "string") {
    throw new MediaValidationError("No se recibió contenido del archivo.", "EMPTY_FILE");
  }
  // Limpia un posible prefijo data: por robustez.
  const clean = dataBase64.includes(",")
    ? dataBase64.slice(dataBase64.indexOf(",") + 1)
    : dataBase64;

  if (!ACCEPTED_MIME.includes(mimeType)) {
    throw new MediaValidationError(
      `Formato no soportado (${mimeType || "desconocido"}). Usa mp4, mov, jpg o png.`,
      "UNSUPPORTED_FORMAT"
    );
  }

  const bytes = base64Bytes(clean);
  if (bytes <= 0) {
    throw new MediaValidationError("El archivo está vacío.", "EMPTY_FILE");
  }
  if (bytes > limits.maxFileBytes) {
    const mb = (bytes / (1024 * 1024)).toFixed(1);
    const maxMb = (limits.maxFileBytes / (1024 * 1024)).toFixed(0);
    throw new MediaValidationError(
      `El archivo pesa ${mb}MB y el máximo es ${maxMb}MB.`,
      "FILE_TOO_LARGE"
    );
  }

  const kind: MediaInput["kind"] = ACCEPTED_VIDEO_MIME.includes(mimeType)
    ? "video"
    : "image";

  return { dataBase64: clean, mimeType, kind, filename: filename || "clip" };
}
