import type { ReactNode } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface DimensionCardProps {
  icon: LucideIcon;
  title: string;
  /** Etiqueta corta arriba a la derecha (p. ej. score textual). */
  tag?: string;
  index?: number;
  children: ReactNode;
}

/** Tarjeta cinematográfica reutilizable para cada dimensión del análisis. */
export function DimensionCard({
  icon: Icon,
  title,
  tag,
  index = 0,
  children,
}: DimensionCardProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="panel p-6"
    >
      <header className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-heat/10 text-heat">
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </span>
          <h3 className="font-display text-stencil text-xl text-bone">{title}</h3>
        </div>
        {tag && (
          <span className="font-display text-stencil rounded-full border border-white/10 px-3 py-1 text-xs text-bone-muted">
            {tag}
          </span>
        )}
      </header>
      <div className="space-y-5">{children}</div>
    </motion.section>
  );
}

/** Bloque etiqueta + lista de bullets. Oculta el bloque si la lista está vacía. */
export function Field({
  label,
  items,
}: {
  label: string;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="font-display text-stencil mb-2 text-[11px] tracking-widest text-bone-faint">
        {label}
      </p>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-bone/90">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-heat" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Bloque etiqueta + texto simple. */
export function TextField({ label, text }: { label: string; text: string }) {
  if (!text) return null;
  return (
    <div>
      <p className="font-display text-stencil mb-1.5 text-[11px] tracking-widest text-bone-faint">
        {label}
      </p>
      <p className="text-sm leading-relaxed text-bone/90">{text}</p>
    </div>
  );
}
