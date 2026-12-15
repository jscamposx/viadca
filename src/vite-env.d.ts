/// <reference types="vite/client" />
/// <reference types="@testing-library/jest-dom" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_APP_ENV?: string;
  readonly VITE_CLOUDINARY_CLOUD_NAME?: string;
  readonly VITE_CLOUDINARY_UPLOAD_PRESET?: string;
  readonly VITE_OPENWEATHER_API_KEY?: string;
  readonly VITE_PEXELS_API_KEY?: string;
  readonly VITE_GOOGLE_MAPS_API_KEY?: string;
  // Sin declarar eran `any`, y ese `any` salia por `import.meta.env` a
  // `RouteMap` y a `uploadFallbackApi`. Declararlas es la raiz: `vite/client`
  // tipa `ImportMetaEnv` con una firma de indice `any` para lo no declarado.
  readonly VITE_MAPTILER_KEY?: string;
  readonly VITE_ES_TILE_URL?: string;
  readonly VITE_BACKEND_URL?: string;
  readonly NODE_ENV?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface Window {
  opera?: string;
  // oxlint-disable-next-line @typescript-eslint/no-explicit-any
  google?: any;
  gtag?: (...args: unknown[]) => void;
}
