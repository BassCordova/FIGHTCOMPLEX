import { motion } from "framer-motion";
import { Megaphone } from "lucide-react";

export function CoachRecommendations({ items }: { items: string[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section className="panel panel-heat overflow-hidden p-6 sm:p-8">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-heat text-ink-950">
          <Megaphone className="h-5 w-5" strokeWidth={2} />
        </span>
        <div>
          <p className="font-display text-stencil text-xs tracking-[0.25em] text-heat">
            Esquina · órdenes del coach
          </p>
          <h3 className="font-display text-stencil text-2xl text-bone">
            Recomendaciones
          </h3>
        </div>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {items.map((rec, i) => (
          <motion.li
            key={i}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-ink-950/40 p-4"
          >
            <span className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-heat/15 text-sm text-heat">
              {i + 1}
            </span>
            <span className="text-sm leading-relaxed text-bone">{rec}</span>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
