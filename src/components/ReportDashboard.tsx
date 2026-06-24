import { motion } from "framer-motion";
import {
  Activity,
  Swords,
  Brain,
  Target,
  Info,
  ShieldAlert,
  Gauge,
} from "lucide-react";
import type { StrikingAnalysis } from "../lib/types";
import { ScorePanel } from "./ScorePanel";
import { DimensionCard, Field, TextField } from "./DimensionCard";
import { KeyMomentsTimeline } from "./KeyMomentsTimeline";
import { CoachRecommendations } from "./CoachRecommendations";

const CONFIANZA_STYLES: Record<string, string> = {
  alta: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  media: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  baja: "text-heat-400 border-heat/30 bg-heat/10",
};

export function ReportDashboard({ analysis }: { analysis: StrikingAnalysis }) {
  const { resumen, biomecanico, tecnico, tactico, estrategico } = analysis;

  return (
    <div className="space-y-6">
      {/* Resumen / contexto */}
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="panel p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-display text-stencil text-xs tracking-[0.25em] text-heat">
              Informe de combate
            </p>
            <h2 className="mt-2 text-lg leading-relaxed text-bone sm:text-xl">
              {resumen.contexto}
            </h2>
          </div>
          <span
            className={`font-display text-stencil shrink-0 rounded-full border px-3 py-1.5 text-xs ${
              CONFIANZA_STYLES[analysis.confianza_analisis] ?? CONFIANZA_STYLES.media
            }`}
          >
            Confianza {analysis.confianza_analisis}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <Meta label="Peleadores" value={String(resumen.peleadores_detectados)} />
          <Meta label="Enfoque" value={resumen.enfoque || "—"} />
          <Meta
            label="Duración aprox."
            value={
              resumen.duracion_estimada_seg != null
                ? `${resumen.duracion_estimada_seg}s`
                : "—"
            }
          />
        </div>
      </motion.header>

      {/* Scores */}
      <ScorePanel analysis={analysis} />

      {/* Las 4 dimensiones */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DimensionCard icon={Activity} title="Biomecánica" index={0}>
          <Field label="Base y postura" items={biomecanico.base_y_postura} />
          <Field label="Cadena cinética" items={biomecanico.cadena_cinetica} />
          <Field
            label="Balance y recuperación"
            items={biomecanico.balance_y_recuperacion}
          />
          <Field label="Observaciones" items={biomecanico.observaciones} />
        </DimensionCard>

        <DimensionCard icon={Swords} title="Técnica" index={1}>
          {tecnico.golpes_detectados.length > 0 && (
            <div>
              <p className="font-display text-stencil mb-2 text-[11px] tracking-widest text-bone-faint">
                Golpes detectados
              </p>
              <div className="overflow-hidden rounded-xl border border-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.04] text-[11px] uppercase tracking-wider text-bone-faint">
                    <tr>
                      <th className="px-3 py-2 font-500">Golpe</th>
                      <th className="px-3 py-2 font-500">Lado</th>
                      <th className="px-3 py-2 font-500 text-center">≈</th>
                      <th className="px-3 py-2 font-500">Calidad</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {tecnico.golpes_detectados.map((g, i) => (
                      <tr key={i} className="text-bone/90">
                        <td className="px-3 py-2 font-500 text-bone">{g.tipo}</td>
                        <td className="px-3 py-2 text-bone-muted">{g.lado}</td>
                        <td className="px-3 py-2 text-center tabular-nums text-heat">
                          {g.cantidad_aprox}
                        </td>
                        <td className="px-3 py-2 text-bone-muted">{g.calidad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <Field label="Defensa" items={tecnico.defensa} />
          <Field label="Errores técnicos" items={tecnico.errores_tecnicos} />
        </DimensionCard>

        <DimensionCard icon={Target} title="Táctica" index={2}>
          <TextField label="Manejo de distancia" text={tactico.manejo_distancia} />
          <Field label="Combinaciones" items={tactico.combinaciones} />
          <TextField label="Ritmo y volumen" text={tactico.ritmo_y_volumen} />
          <Field
            label="Reacciones y lecturas"
            items={tactico.reacciones_y_lecturas}
          />
          <TextField
            label="Control del intercambio"
            text={tactico.control_del_intercambio}
          />
        </DimensionCard>

        <DimensionCard icon={Brain} title="Estrategia" index={3}>
          <Field label="Tendencias" items={estrategico.tendencias} />
          <Field label="Fortalezas" items={estrategico.fortalezas} />
          <Field
            label="Debilidades explotables"
            items={estrategico.debilidades_explotables}
          />
        </DimensionCard>
      </div>

      {/* Momentos clave */}
      <KeyMomentsTimeline momentos={analysis.momentos_clave} />

      {/* Recomendaciones de coach (bloque prioritario) */}
      <CoachRecommendations items={estrategico.recomendaciones_coach} />

      {/* Limitaciones */}
      {analysis.limitaciones.length > 0 && (
        <section className="panel flex flex-col gap-3 p-6 text-sm text-bone-muted sm:flex-row sm:items-start">
          <ShieldAlert className="h-5 w-5 shrink-0 text-bone-faint" />
          <div>
            <p className="font-display text-stencil mb-1 text-[11px] tracking-widest text-bone-faint">
              Limitaciones del análisis
            </p>
            <ul className="list-inside list-disc space-y-1">
              {analysis.limitaciones.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <p className="flex items-center justify-center gap-2 pt-2 text-center text-xs text-bone-faint">
        <Info className="h-3.5 w-3.5" />
        Herramienta de coaching. No es jueceo oficial ni diagnóstico médico.
      </p>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <Gauge className="h-4 w-4 text-bone-faint" />
      <span className="text-bone-faint">{label}:</span>
      <span className="text-bone">{value}</span>
    </div>
  );
}
