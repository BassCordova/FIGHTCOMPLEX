import { useCallback, useRef, useState } from "react";
import { UploadCloud, Film, ImageIcon, AlertTriangle } from "lucide-react";
import {
  ACCEPTED_EXTENSIONS,
  ACCEPTED_MIME,
  CLIENT_LIMITS,
} from "../lib/types";
import { getVideoDurationSeconds } from "../lib/api";

interface UploadZoneProps {
  onFileAccepted: (file: File) => void;
  disabled?: boolean;
}

/** Validación de archivo en cliente: formato, tamaño y (si es video) duración. */
async function validateFile(file: File): Promise<string | null> {
  const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
  const okType =
    ACCEPTED_MIME.includes(file.type) || ACCEPTED_EXTENSIONS.includes(ext);
  if (!okType) {
    return "Formato no soportado. Usa video (mp4, mov) o imagen (jpg, png).";
  }

  const maxBytes = CLIENT_LIMITS.maxFileMb * 1024 * 1024;
  if (file.size > maxBytes) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return `El archivo pesa ${mb}MB. El máximo es ${CLIENT_LIMITS.maxFileMb}MB.`;
  }

  const isVideo = file.type.startsWith("video") || [".mp4", ".mov"].includes(ext);
  if (isVideo) {
    try {
      const dur = await getVideoDurationSeconds(file);
      if (dur > CLIENT_LIMITS.maxVideoSeconds + 0.5) {
        return `El video dura ${dur.toFixed(0)}s. El máximo es ${CLIENT_LIMITS.maxVideoSeconds}s.`;
      }
    } catch {
      // Si no se puede leer la duración, dejamos pasar; el servidor sigue validando tamaño.
    }
  }
  return null;
}

export function UploadZone({ onFileAccepted, disabled }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File | undefined) => {
      if (!file || disabled) return;
      setError(null);
      setChecking(true);
      const problem = await validateFile(file);
      setChecking(false);
      if (problem) {
        setError(problem);
        return;
      }
      onFileAccepted(file);
    },
    [onFileAccepted, disabled]
  );

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        aria-label="Zona de carga de archivo"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !disabled)
            inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={[
          "group relative flex flex-col items-center justify-center text-center",
          "rounded-2xl px-8 py-16 transition-all duration-300 cursor-pointer",
          "panel",
          dragging
            ? "panel-heat scale-[1.01]"
            : "hover:border-white/20 hover:bg-white/[0.04]",
          disabled ? "opacity-50 cursor-not-allowed" : "",
        ].join(" ")}
      >
        {/* línea de escaneo al hacer drag */}
        {dragging && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            <div className="absolute inset-y-0 w-1/3 animate-scan bg-gradient-to-r from-transparent via-heat/15 to-transparent" />
          </div>
        )}

        <div
          className={[
            "mb-5 grid h-16 w-16 place-items-center rounded-full transition-colors",
            dragging ? "bg-heat/20 text-heat" : "bg-white/[0.05] text-bone-muted group-hover:text-heat",
          ].join(" ")}
        >
          <UploadCloud className="h-8 w-8" strokeWidth={1.5} />
        </div>

        <p className="font-display text-stencil text-2xl text-bone">
          {checking ? "Validando…" : "Arrastra tu clip de striking"}
        </p>
        <p className="mt-2 max-w-md text-sm text-bone-muted">
          o haz clic para seleccionar. Un intercambio corto basta:
          un cruce de manos, una combinación, un par de patadas.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-bone-faint">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1">
            <Film className="h-3.5 w-3.5" /> mp4 · mov
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1">
            <ImageIcon className="h-3.5 w-3.5" /> jpg · png
          </span>
          <span className="rounded-full border border-white/10 px-3 py-1">
            máx {CLIENT_LIMITS.maxVideoSeconds}s · {CLIENT_LIMITS.maxFileMb}MB
          </span>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={[...ACCEPTED_MIME, ...ACCEPTED_EXTENSIONS].join(",")}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
          disabled={disabled}
        />
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-heat/30 bg-heat/[0.07] px-4 py-3 text-sm text-heat-400">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
