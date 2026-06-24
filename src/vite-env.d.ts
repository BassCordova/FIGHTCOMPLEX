/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MAX_FILE_MB?: string;
  readonly VITE_MAX_VIDEO_SECONDS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
