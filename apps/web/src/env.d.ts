/// <reference types="vite/client" />

/**
 * Build-time values. The two sheet variables are set in apps/web/.env.local for local work
 * and in Cloudflare for the deployed app (docs/SETUP-SHEET.md); both are optional, and the
 * app shares nothing when they are absent.
 */
interface ImportMetaEnv {
  readonly VITE_SHEET_URL?: string;
  readonly VITE_SHEET_TOKEN?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/** The commit the app was built from, stamped by vite.config.ts. */
declare const __APP_VERSION__: string;
