/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly ALLOWED_EMAIL_DOMAINS?: string;
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
