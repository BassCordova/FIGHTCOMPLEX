import { motion } from "framer-motion";
import { Crosshair } from "lucide-react";
import type { MomentoClave } from "../lib/types";

export function KeyMomentsTimeline({ momentos }: { momentos: MomentoClave[] }) {
  if (!momentos || momentos.length === 0) return null;

  return (
    <section className="panel p-6">
      <header className="mb-6 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-heat/10 text-heat">
          <Crosshair className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <h3 className="font-display text-stencil text-xl text-bone">
          Momentos clave
        </h3>
      </header>

      {/* Timeline horizontal con scroll en móvil. */}
      <div className="relative overflow-x-auto pb-2">
        <div className="absolute left-0 right-0 top-[14px] h-px bg-gradient-to-r from-heat/60 via-white/15 to-transparent" />
        <ol className="flex gap-5">
          {momentos.map((m, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.07 }}
              className="relative min-w-[200px] max-w-[240px] flex-1"
            >
              <span className="relative z-10 mb-3 block h-3 w-3 rounded-full bg-heat shadow-[0_0_10px_rgba(255,77,28,0.7)]" />
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                {m.timestamp_aprox && (
                  <span className="font-display tabular-nums text-sm text-heat">
                    {m.timestamp_aprox}
                  </span>
                )}
                <p className="mt-1 text-sm leading-snug text-bone/90">
                  {m.descripcion}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
