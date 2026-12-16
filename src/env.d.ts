declare namespace NodeJS {
  interface ProcessEnv {
    readonly PUBLIC_ASSET_BASE_URL?: string;
    readonly PUBLIC_CF_WEB_ANALYTICS_TOKEN?: string;
    readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  }
}

declare module "*.css";
