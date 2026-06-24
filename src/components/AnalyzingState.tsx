import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const MESSAGES = [
  "Leyendo la distancia…",
  "Midiendo la cadena cinética…",
  "Analizando el volumen y el ritmo…",
  "Detectando aperturas defensivas…",
  "Evaluando la transferencia de peso…",
  "Mapeando combinaciones y timing…",
  "Buscando errores explotables…",
];

export function AnalyzingState() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      {/* Anillo rotando estilo radar de combate */}
      <div className="relative mb-10 h-28 w-28">
        <div className="absolute inset-0 rounded-full border border-white/10" />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-heat"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, ease: "linear", duration: 1.1 }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border-2 border-transparent border-b-heat/40"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, ease: "linear", duration: 1.8 }}
        />
        <div className="absolute inset-0 grid place-items-center">
          <span className="animate-pulse-heat font-display text-2xl text-heat">
            FC
          </span>
        </div>
      </div>

      <p className="font-display text-stencil text-sm tracking-[0.25em] text-bone-faint">
        Analizando intercambio
      </p>

      <div className="mt-3 h-8 overflow-hidden">
        <motion.p
          key={index}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="font-display text-2xl text-bone"
        >
          {MESSAGES[index]}
        </motion.p>
      </div>

      <div className="mt-8 flex gap-1.5">
        {MESSAGES.map((_, i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all duration-300 ${
              i === index ? "w-6 bg-heat" : "w-1.5 bg-white/15"
            }`}
          />
        ))}
      </div>

      <p className="mt-8 max-w-xs text-xs text-bone-faint">
        El modelo está viendo el clip cuadro a cuadro. Esto puede tardar unos segundos.
      </p>
    </div>
  );
}
