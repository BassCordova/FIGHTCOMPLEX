import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { StrikingAnalysis } from "../lib/types";

/** Hook: cuenta de 0 a `target` para la animación de scores. */
function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function ScoreRing({
  label,
  score,
  large = false,
}: {
  label: string;
  score: number;
  large?: boolean;
}) {
  const value = useCountUp(score);
  const size = large ? 168 : 104;
  const stroke = large ? 10 : 7;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(10, value)) / 10;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="#ff4d1c"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: circ * (1 - pct) }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            style={{ filter: "drop-shadow(0 0 6px rgba(255,77,28,0.5))" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`font-display tabular-nums ${
              large ? "text-5xl" : "text-3xl"
            } text-bone`}
          >
            {value.toFixed(1)}
          </span>
          {large && (
            <span className="font-display text-stencil text-xs text-bone-faint">
              / 10
            </span>
          )}
        </div>
      </div>
      <span className="font-display text-stencil text-xs tracking-widest text-bone-muted">
        {label}
      </span>
    </div>
  );
}

export function ScorePanel({ analysis }: { analysis: StrikingAnalysis }) {
  const p = analysis.puntuacion;
  return (
    <div className="panel panel-heat p-6 sm:p-8">
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col items-center sm:items-start">
          <span className="font-display text-stencil text-xs tracking-[0.25em] text-heat">
            Puntuación global
          </span>
          <div className="mt-4">
            <ScoreRing label="Global" score={p.global} large />
          </div>
        </div>

        <div className="hidden h-32 w-px bg-white/10 sm:block" />

        <div className="grid grid-cols-3 gap-6 sm:gap-8">
          <ScoreRing label="Biomecánica" score={p.biomecanica} />
          <ScoreRing label="Técnica" score={p.tecnica} />
          <ScoreRing label="Táctica" score={p.tactica} />
        </div>
      </div>
    </div>
  );
}
