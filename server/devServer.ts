import express from "express";
import { runAnalysis } from "./core/runAnalysis.js";

/**
 * Servidor Express SOLO para desarrollo local.
 *
 * Expone exactamente la misma ruta que la función serverless de Vercel
 * (POST /api/analyze) y delega en el mismo núcleo runAnalysis(). En producción
 * (Vercel) este archivo no se usa: lo sirve api/analyze.ts.
 */

// Carga .env si existe (Node 22+). No falla si no está.
try {
  process.loadEnvFile(".env");
} catch {
  // sin .env: se usarán las variables del entorno del sistema.
}

const app = express();
const PORT = Number(process.env.PORT ?? 8787);

// Body grande: el cliente envía el archivo en base64.
const MAX_FILE_MB = Number(process.env.MAX_FILE_MB ?? 4);
app.use(express.json({ limit: `${Math.ceil(MAX_FILE_MB * 1.4) + 1}mb` }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, provider: process.env.AI_PROVIDER ?? "gemini" });
});

app.post("/api/analyze", async (req, res) => {
  const result = await runAnalysis(req.body, process.env);
  res.status(result.status).json(result.body);
});

app.listen(PORT, () => {
  const hasKey = Boolean(process.env.AI_API_KEY);
  console.log(`\n🥊  FIGHTCOMPLEX server escuchando en http://localhost:${PORT}`);
  console.log(`    Proveedor: ${process.env.AI_PROVIDER ?? "gemini"} · Modelo: ${process.env.AI_MODEL ?? "gemini-2.5-flash"}`);
  if (!hasKey) {
    console.warn("    ⚠️  AI_API_KEY no está configurada — rellénala en .env\n");
  } else {
    console.log("    ✓ AI_API_KEY detectada\n");
  }
});
