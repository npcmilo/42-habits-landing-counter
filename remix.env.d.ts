/// <reference types="@remix-run/node" />
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_CONVEX_URL?: string;
  readonly VITE_CONVEX_COUNT_QUERY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
