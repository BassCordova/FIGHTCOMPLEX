import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, AlertOctagon } from "lucide-react";
import type { AppState, StrikingAnalysis } from "./lib/types";
import { analyzeMedia, AnalyzeError } from "./lib/api";
import { Logo } from "./components/Logo";
import { UploadZone } from "./components/UploadZone";
import { AnalyzingState } from "./components/AnalyzingState";
import { ReportDashboard } from "./components/ReportDashboard";

export default function App() {
  const [state, setState] = useState<AppState>("idle");
  const [analysis, setAnalysis] = useState<StrikingAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");

  const handleFile = useCallback(async (file: File) => {
    setState("uploading");
    setErrorMsg("");
    try {
      // El upload (lectura base64 + POST) y el análisis ocurren dentro de analyzeMedia.
      setState("analyzing");
      const result = await analyzeMedia(file);
      setAnalysis(result);
      setState("report");
    } catch (err) {
      const message =
        err instanceof AnalyzeError
          ? err.message
          : "Ocurrió un error inesperado al analizar el clip.";
      setErrorMsg(message);
      setState("error");
    }
  }, []);

  const reset = useCallback(() => {
    setAnalysis(null);
    setErrorMsg("");
    setState("idle");
  }, []);

  return (
    <div className="app-backdrop">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-8">
        {/* Header */}
        <header className="flex items-center justify-between">
          <Logo className="text-xl sm:text-2xl" />
          {state === "report" && (
            <button
              onClick={reset}
              className="font-display text-stencil inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-bone-muted transition-colors hover:border-heat/50 hover:text-heat"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Analizar otro
            </button>
          )}
        </header>

        {/* Contenido */}
        <main className="flex flex-1 flex-col justify-center py-8">
          <AnimatePresence mode="wait">
            {state === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
                className="mx-auto w-full max-w-2xl text-center"
              >
                <h1 className="font-display text-stencil mb-3 text-4xl leading-[1.05] text-bone sm:text-6xl">
                  El ojo del córner,
                  <br />
                  <span className="text-heat">cuadro a cuadro</span>
                </h1>
                <p className="mx-auto mb-10 max-w-lg text-sm text-bone-muted sm:text-base">
                  Sube un intercambio de striking y recibe un análisis técnico de
                  combate por IA: biomecánica, técnica, táctica y estrategia.
                </p>
                <UploadZone onFileAccepted={handleFile} />
              </motion.div>
            )}

            {(state === "uploading" || state === "analyzing") && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <AnalyzingState />
              </motion.div>
            )}

            {state === "report" && analysis && (
              <motion.div
                key="report"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <ReportDashboard analysis={analysis} />
              </motion.div>
            )}

            {state === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
                className="mx-auto w-full max-w-md text-center"
              >
                <div className="panel p-8">
                  <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-heat/10 text-heat">
                    <AlertOctagon className="h-7 w-7" />
                  </span>
                  <h2 className="font-display text-stencil text-2xl text-bone">
                    El análisis no salió
                  </h2>
                  <p className="mt-3 text-sm text-bone-muted">{errorMsg}</p>
                  <button
                    onClick={reset}
                    className="font-display text-stencil mt-7 inline-flex items-center gap-2 rounded-full bg-heat px-6 py-3 text-sm text-ink-950 transition-transform hover:scale-[1.03]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Intentar de nuevo
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="pt-6 text-center text-[11px] text-bone-faint">
          FIGHTCOMPLEX · MVP · Análisis de striking por IA — solo coaching, no jueceo oficial.
        </footer>
      </div>
    </div>
  );
}
