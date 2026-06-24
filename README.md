# 🥊 FIGHTCOMPLEX

**Análisis técnico de _striking_ por IA multimodal.**
Sube un clip corto (o una imagen) de un intercambio de pie — boxeo, kickboxing, MMA de pie — y recibe un informe de combate generado por IA, organizado en cuatro dimensiones: **biomecánica, técnica, táctica y estrategia**, con scores, momentos clave y recomendaciones de coach.

> MVP deliberadamente acotado. **Solo striking de pie.** Sin grappling, clinch ni suelo.

---

## ✨ Qué hace

1. Subes un video (`mp4`/`mov`) o imagen (`jpg`/`png`) por _drag & drop_.
2. Se valida en cliente (formato, tamaño, duración) y en servidor.
3. El backend lo envía a un modelo multimodal con comprensión nativa de video (**Gemini**).
4. El modelo devuelve **solo JSON**, validado con `zod` contra un esquema estricto.
5. Se renderiza un dashboard cinematográfico oscuro con todo el análisis.

Estados de la app: `idle → uploading → analyzing → report` (con `error` y reintento).

---

## 🧱 Stack

| Capa | Tecnología |
|------|------------|
| Frontend | React + Vite + TypeScript + Tailwind CSS + framer-motion + lucide-react |
| Backend (local) | Node.js + Express (`server/devServer.ts`) |
| Backend (producción) | Función serverless de Vercel (`api/analyze.ts`) |
| IA | Capa de proveedor abstraída (`AnalysisProvider`). Implementado: **Gemini** (video nativo) |
| Validación | `zod` (servidor, fuente de verdad del contrato) |

El servidor Express (dev) y la función serverless (Vercel) comparten **exactamente el mismo núcleo** (`server/core/runAnalysis.ts`), así que no hay lógica duplicada.

---

## 📁 Estructura

```
fightcomplex/
├── api/
│   └── analyze.ts            # función serverless Vercel → runAnalysis()
├── server/
│   ├── core/runAnalysis.ts   # orquestación agnóstica del transporte
│   ├── devServer.ts          # Express (solo desarrollo local)
│   ├── providers/
│   │   ├── types.ts          # interfaz AnalysisProvider (extensible)
│   │   └── gemini.ts         # implementación Gemini (inline, video nativo)
│   ├── prompts/strikingSystemPrompt.ts
│   └── lib/
│       ├── media.ts          # validación de media (ffmpeg = fase futura)
│       └── schema.ts         # parseo + reparación + validación zod
├── shared/
│   └── analysis.ts           # esquema zod + tipos (fuente de verdad compartida)
├── src/                      # cliente React
│   ├── components/           # UploadZone, AnalyzingState, ReportDashboard, ...
│   ├── lib/{api,types}.ts
│   └── App.tsx               # máquina de estados
├── vercel.json
└── .env.example
```

---

## 🚀 Cómo correrlo en local

### 1. Requisitos
- Node.js ≥ 20 (probado en 22).

### 2. Instala
```bash
npm install
```

### 3. Configura el entorno
```bash
cp .env.example .env
```
Rellena **`AI_API_KEY`** con una key de [Google AI Studio](https://aistudio.google.com/app/apikey).

### 4. Arranca (cliente + servidor a la vez)
```bash
npm run dev
```
- Cliente: http://localhost:5173
- Servidor: http://localhost:8787 (proxy `/api` ya configurado en Vite)

Sube un clip de striking y verás el informe real.

---

## 🔑 Variables de entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `AI_PROVIDER` | `gemini` | Proveedor de IA. Implementado: `gemini`. |
| `AI_MODEL` | `gemini-2.5-flash` | Modelo (con comprensión de video). P. ej. `gemini-2.5-pro`. |
| `AI_API_KEY` | — | **Requerida.** API key del proveedor. Solo en backend. |
| `MAX_VIDEO_SECONDS` | `30` | Duración máxima de video (validada en cliente). |
| `MAX_FILE_MB` | `4` | Tamaño máximo de archivo. Ver nota de Vercel abajo. |
| `PORT` | `8787` | Puerto del Express en local (ignorado en Vercel). |

Para que el **cliente** muestre los mismos límites en build, puedes definir además `VITE_MAX_FILE_MB` y `VITE_MAX_VIDEO_SECONDS` (opcional; el servidor siempre es la autoridad).

---

## ☁️ Deploy en Vercel

El repo está listo para Vercel (framework Vite + función serverless en `api/`).

1. Importa el repo en Vercel (o `vercel`/`vercel --prod` con la CLI).
2. En **Settings → Environment Variables**, añade al menos `AI_API_KEY` (y opcionalmente `AI_MODEL`, `MAX_FILE_MB`, etc.).
3. Deploy. Vercel hace `npm run build` y sirve `dist/` + `/api/analyze`.

> **⚠️ Límite de tamaño en Vercel:** las funciones serverless aceptan un _body_ de ~4.5 MB. Como el archivo viaja en base64, el MVP usa `MAX_FILE_MB=4` por defecto en producción. Sirve perfecto para **imágenes y clips cortos de baja resolución**. Para videos grandes, la ruta de crecimiento es subir a storage y usar la _File API_ de Gemini (ver Fase 1).

---

## 🧩 El contrato de IA

El servidor exige al modelo **solo JSON** que cumpla el esquema de `shared/analysis.ts`. Si el JSON viene malformado o no valida con `zod`, **se reintenta una vez** pidiendo corrección (`GeminiProvider.analyzeStriking`); si vuelve a fallar, se devuelve un error controlado (`MALFORMED_JSON`). El system prompt del analista vive en `server/prompts/strikingSystemPrompt.ts`.

Dimensiones del informe: `resumen`, `biomecanico`, `tecnico`, `tactico`, `estrategico`, `puntuacion` (0-10), `momentos_clave`, `confianza_analisis` y `limitaciones`.

---

## ➕ Añadir otro proveedor de IA (Claude / GPT)

La arquitectura está preparada para extenderse **sin reescribir la base**:

1. Crea `server/providers/claude.ts` (o `openai.ts`) implementando la interfaz `AnalysisProvider`:
   ```ts
   export class ClaudeProvider implements AnalysisProvider {
     readonly name = "claude";
     async analyzeStriking(media: MediaInput): Promise<StrikingAnalysis> { /* ... */ }
   }
   ```
   Para proveedores sin video nativo, muestrea cuadros del clip (aquí entra `fluent-ffmpeg`) y envíalos como imágenes.
2. Regístralo en el `switch` de `createProvider()` en `server/core/runAnalysis.ts`.
3. Cambia `AI_PROVIDER` / `AI_MODEL` en el entorno. Nada más.

---

## 🗺️ Fuera del MVP (preparado para Fase 1)

No incluido aquí, pero la base lo soporta sin reescritura:
- Pose estimation / overlays de esqueleto.
- Tracking e identificación de peleadores.
- Reconocimiento de acciones con visión propia.
- Grappling / clinch / suelo.
- Base de datos, autenticación, multi-pelea, scouting, pagos.

`server/lib/media.ts` deja el punto de extensión para validación de duración con `ffmpeg` y extracción de cuadros clave.

---

## 📜 Scripts

| Script | Acción |
|--------|--------|
| `npm run dev` | Cliente (Vite) + servidor (Express) en paralelo. |
| `npm run build` | Typecheck + build de producción a `dist/`. |
| `npm run typecheck` | Typecheck de cliente y servidor sin emitir. |
| `npm run preview` | Sirve el build de producción localmente. |

---

_FIGHTCOMPLEX es una herramienta de coaching. No emite jueceo oficial ni diagnósticos médicos._
