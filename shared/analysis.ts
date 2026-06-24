import { z } from "zod";

/**
 * Contrato de salida del análisis de striking.
 *
 * Esta es la ÚNICA fuente de verdad: el servidor valida la respuesta del modelo
 * contra este esquema `zod`, y el cliente importa el tipo inferido `StrikingAnalysis`.
 * Así client y server nunca se desincronizan.
 */

const nonEmptyString = z.string().min(1);

export const golpeSchema = z.object({
  tipo: z.string(), // jab, cross, hook, uppercut, low kick, teep, etc.
  lado: z.string(), // adelantado/atrasado, izq/der
  cantidad_aprox: z.number(),
  calidad: z.string(), // ejecución limpia / técnica deficiente / etc.
  timestamp_aprox: z.string().nullable(),
});

export const momentoClaveSchema = z.object({
  timestamp_aprox: z.string().nullable(),
  descripcion: nonEmptyString,
});

export const strikingAnalysisSchema = z.object({
  resumen: z.object({
    contexto: z.string(),
    peleadores_detectados: z.number(),
    enfoque: z.string(),
    duracion_estimada_seg: z.number().nullable(),
  }),
  biomecanico: z.object({
    base_y_postura: z.array(z.string()),
    cadena_cinetica: z.array(z.string()),
    balance_y_recuperacion: z.array(z.string()),
    observaciones: z.array(z.string()),
  }),
  tecnico: z.object({
    golpes_detectados: z.array(golpeSchema),
    defensa: z.array(z.string()),
    errores_tecnicos: z.array(z.string()),
  }),
  tactico: z.object({
    manejo_distancia: z.string(),
    combinaciones: z.array(z.string()),
    ritmo_y_volumen: z.string(),
    reacciones_y_lecturas: z.array(z.string()),
    control_del_intercambio: z.string(),
  }),
  estrategico: z.object({
    tendencias: z.array(z.string()),
    fortalezas: z.array(z.string()),
    debilidades_explotables: z.array(z.string()),
    recomendaciones_coach: z.array(z.string()),
  }),
  puntuacion: z.object({
    biomecanica: z.number().min(0).max(10),
    tecnica: z.number().min(0).max(10),
    tactica: z.number().min(0).max(10),
    global: z.number().min(0).max(10),
  }),
  momentos_clave: z.array(momentoClaveSchema),
  confianza_analisis: z.enum(["alta", "media", "baja"]),
  limitaciones: z.array(z.string()),
});

export type Golpe = z.infer<typeof golpeSchema>;
export type MomentoClave = z.infer<typeof momentoClaveSchema>;
export type StrikingAnalysis = z.infer<typeof strikingAnalysisSchema>;

/** Forma del payload que el cliente envía al backend (archivo en base64). */
export interface AnalyzeRequestBody {
  filename: string;
  mimeType: string;
  /** Contenido del archivo codificado en base64 (sin el prefijo data:). */
  dataBase64: string;
}

/** Respuesta de error estándar del backend. */
export interface ApiErrorBody {
  error: string;
  /** Código corto para que el cliente decida el mensaje. */
  code?: string;
}
