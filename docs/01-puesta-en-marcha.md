# 1. Puesta en marcha

## Requisitos

| Herramienta | Versión                     | Por qué esa                                                                                                                                                                    |
| ----------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Node.js     | **≥ 23.6** (probado con 26) | `scripts/generateSitemap.js` importa archivos `.ts` directamente; Node los carga quitando los tipos de serie desde la 23.6 (la 22.6 lo hace con `--experimental-strip-types`). |
| pnpm        | 10 o 12                     | La aprobación de scripts de build está declarada para las dos (ver abajo).                                                                                                     |

No hace falta instalar Vite+ de forma global: el paquete `vite-plus` es una
dependencia de desarrollo y trae los binarios `vp` y `vpx` a
`node_modules/.bin`. Los scripts de `package.json` lo llaman por ahí.

```bash
pnpm install
```

### Scripts de build de dependencias

pnpm bloquea los `postinstall` de las dependencias salvo los aprobados. La
lista está escrita **dos veces a propósito**:

- `pnpm-workspace.yaml` → `allowBuilds`, que es lo que lee pnpm 12.
- `pnpm-workspace.yaml` / `package.json` → `onlyBuiltDependencies`, que es lo
  que lee pnpm 10 (lo que usaría un CI).

Se aprueban `@swc/core`, `@tailwindcss/oxide` y `esbuild`, que compilan
binarios nativos. `core-js` queda sin aprobar: su `postinstall` solo imprime un
mensaje de donaciones.

## Variables de entorno

Se leen con `import.meta.env` y están declaradas en `src/vite-env.d.ts` (una
variable sin declarar sería `any` y se propagaría por los tipos). El archivo
`.env` está en `.gitignore`.

| Variable                        | Para qué                                                      | Si falta                                                                      |
| ------------------------------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`             | URL base de la API propia                                     | Se prueba `VITE_API_URL`, luego `VITE_BACKEND_URL`                            |
| `VITE_API_URL`                  | Alias de la anterior; también la usa el generador de sitemap  | —                                                                             |
| `VITE_BACKEND_URL`              | Tercer alias                                                  | En desarrollo `http://localhost:3000`; en producción `https://api.viadca.app` |
| `VITE_CLOUDINARY_CLOUD_NAME`    | Nube de Cloudinary para subir imágenes desde el panel         | Hay un nombre de nube por defecto escrito en `cloudinaryService.ts`           |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Preset sin firma: activa la subida **directa** a Cloudinary   | La imagen se sube por la API (`/admin/upload/image[s]`), que es el respaldo   |
| `VITE_OPENWEATHER_API_KEY`      | Clima en la ficha de paquete                                  | La petición sale sin clave, falla, y el bloque del clima enseña su error      |
| `VITE_PEXELS_API_KEY`           | Sugerencias de imagen de destino en el panel                  | El gestor de imágenes avisa de que la clave no está configurada               |
| `VITE_ES_TILE_URL`              | Plantilla de teselas propia para `RouteMap`                   | Se prueba MapTiler                                                            |
| `VITE_MAPTILER_KEY`             | Teselas de MapTiler en español                                | Teselas de OpenStreetMap                                                      |
| `VITE_GOOGLE_MAPS_API_KEY`      | Declarada, sin uso: la integración de Google Places se retiró | —                                                                             |

La resolución de la URL de la API vive en `src/shared/api/baseUrl.ts`
(`resolveApiBase`) y quita la barra final.

> **Ojo en desarrollo:** sin backend local, `GET /contacto` falla y la app
> enseña `CONTACTO_POR_DEFECTO`. Esos valores **se publican de verdad** cuando
> la API cae en producción, así que un valor por defecto que no se puede
> verificar va vacío, no inventado (ver `src/shared/api/schemas/contacto.ts`).

## Comandos

| Comando                 | Qué hace                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm dev`              | Servidor de desarrollo (`vp dev`)                                                             |
| `pnpm build`            | Genera `public/sitemap.xml` y luego construye a `dist/` (`vp build`)                          |
| `pnpm preview`          | Sirve `dist/` como lo serviría producción                                                     |
| `pnpm lint`             | Oxlint con comprobación de tipos (`vp lint .`)                                                |
| `pnpm typecheck`        | `tsc --noEmit`                                                                                |
| `pnpm test`             | Vitest una vez; `pnpm test:watch` en modo vigilancia                                          |
| `pnpm format`           | Oxfmt, con orden canónico de clases Tailwind (`vp fmt .`)                                     |
| **`pnpm verify`**       | **lint → typecheck → test → build**. Es lo que hay que pasar antes de dar un cambio por bueno |
| `pnpm build:gzip`       | Tamaños comprimidos de `dist/`, para comparar entre cambios                                   |
| `pnpm build:analyze`    | Analizador de bundle                                                                          |
| `pnpm generate-sitemap` | Solo el sitemap                                                                               |

El hook de pre-commit (`staged` en `vite.config.js`) corre `vp check --fix`
sobre los archivos preparados.

### Por qué `pnpm preview` y no solo `pnpm dev`

Hay comportamientos que **solo existen en el build de producción**:

- `terser` corre con `drop_console: true`: en producción **no hay consola**.
- Los chunks perezosos y la precarga de rutas solo se comportan como en
  producción con los archivos separados de verdad.
- `StrictMode` duplica efectos en desarrollo y no en producción.
- Las curvas `linear()` del movimiento: si una está mal formada, el navegador
  descarta la declaración sin avisar.

Por eso la verificación manual se hace contra `pnpm build && pnpm preview`
(puerto 4173; la configuración está en `.claude/launch.json`).

## Página del sistema de diseño

En desarrollo existe `/__design` (`src/shared/components/dev/DesignSystemPage.tsx`),
que muestra los componentes base y los tokens. No se monta en producción
(`import.meta.env.DEV`).

## Atajo de teclado

`Ctrl + Alt + M` alterna las animaciones aunque el sistema tenga
`prefers-reduced-motion` activo (`src/main.tsx` → `useMotionStore`). Sirve para
revisar el movimiento desde una máquina configurada con movimiento reducido.
