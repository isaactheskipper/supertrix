/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly BASE_URL: string;
  readonly VITE_CHAT_API_BASE?: string;
  readonly VITE_STATIC_CHAT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
