import type { VercelRequest, VercelResponse } from "@vercel/node";
import { runAnalysis } from "../server/core/runAnalysis.js";

/**
 * Función serverless de Vercel: POST /api/analyze
 *
 * Recibe { filename, mimeType, dataBase64 } como JSON, delega en runAnalysis()
 * (el mismo núcleo que usa el servidor Express en local) y responde el análisis
 * o un error controlado.
 *
 * Límite de body de Vercel: ~4.5MB. Por eso el MVP usa clips cortos / imágenes
 * (ver MAX_FILE_MB). Para archivos grandes habría que subir a storage + File API.
 */
export const config = {
  api: {
    bodyParser: { sizeLimit: "6mb" },
  },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" });
    return;
  }

  // Vercel ya parsea application/json a req.body.
  let body: unknown = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: "JSON de entrada inválido.", code: "BAD_REQUEST" });
      return;
    }
  }

  const result = await runAnalysis(body, process.env);
  res.status(result.status).json(result.body);
}
