# Documentación técnica — Viadca Frontend

Sitio público y panel de administración de **Viadca Viajes**, agencia de
viajes en Durango. Producción: <https://viadca.app> (el host `www` redirige con
301 al apex).

Esta carpeta explica **cómo está construido el frontend y por qué**. Es para
quien llega nuevo al repositorio y para quien vuelve después de meses.

> **Relación con `CLAUDE.md`.** `CLAUDE.md`, en la raíz, contiene las
> **reglas** del proyecto y la bitácora de decisiones medidas, fase por fase.
> Estos documentos no la sustituyen: la ordenan por temas. Si alguna vez no
> coinciden, manda el código, y después `CLAUDE.md`.

## Índice

| #   | Documento                                                  | Qué responde                                                          |
| --- | ---------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | [Puesta en marcha](01-puesta-en-marcha.md)                 | Instalar, configurar variables de entorno, comandos de cada día       |
| 2   | [Arquitectura](02-arquitectura.md)                         | Capas, fronteras entre módulos, árbol de providers, mapa de rutas     |
| 3   | [Datos y API](03-datos-y-api.md)                           | Cliente HTTP, servicios, esquemas Zod, TanStack Query, endpoints      |
| 4   | [Autenticación y sesión](04-autenticacion.md)              | Token, cookie, store de sesión, roles, rutas protegidas               |
| 5   | [Estado y formularios](05-estado-y-formularios.md)         | Qué estado va en la URL, en Zustand o en Query; RHF + Zod             |
| 6   | [Navegación y rendimiento](06-navegacion-y-rendimiento.md) | Rutas perezosas, transición, "Volver" y scroll, precarga, chunks      |
| 7   | [Sistema de diseño](07-sistema-de-diseno.md)               | Tokens Adwaita, tema y acento, variantes `amplio`/`corto`, muelles    |
| 8   | [SEO](08-seo.md)                                           | `useSEO`, metadatos por ruta, sitemap, JSON-LD, Open Graph            |
| 9   | [Calidad: lint, tipos y pruebas](09-calidad.md)            | Reglas del linter, TypeScript estricto, suites de prueba, smoke       |
| 10  | [Despliegue e infraestructura](10-despliegue.md)           | Render, Cloudflare, cabeceras, lo que falta del lado del servidor     |
| 11  | [Recetas](11-recetas.md)                                   | Paso a paso: página nueva, endpoint nuevo, formulario, token de color |

## El proyecto en una pantalla

| Aspecto           | Elección                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Lenguaje          | TypeScript estricto (`strict` + `noUncheckedIndexedAccess`), **cero** `.js` en `src`           |
| UI                | React 19, react-router-dom 7 con `<Routes>` declarativo                                        |
| Herramientas      | **Vite+** (`vp`): Vite/Rolldown, Vitest, Oxlint y Oxfmt en una CLI                             |
| Estilos           | Tailwind CSS 4, CSS-first (sin `tailwind.config.js`), tokens Adwaita en `src/styles/theme.css` |
| Datos de servidor | TanStack Query 5 sobre axios, respuestas validadas con Zod 4 (de forma permisiva)              |
| Estado de cliente | URL (`useSearchParams`) para filtros/paginación; Zustand solo para sesión y preferencias       |
| Formularios       | React Hook Form + Zod en todos                                                                 |
| Primitivas        | Radix sin estilo (`dialog`) para foco, Escape y restitución de foco                            |
| Animación         | Muelles calculados y emitidos como `linear()` de CSS; View Transitions API; GSAP en el héroe   |
| Mapas             | Leaflet + react-leaflet                                                                        |
| Gestor            | pnpm                                                                                           |
| Hosting           | Origen en **Render**, con **Cloudflare** delante como CDN                                      |

## Convenciones de esta documentación

- **El dominio no se traduce.** Los nombres del cable y de los tipos van en
  español (`Paquete`, `Mayorista`, `Usuario`, `rol`, `contrasena`), y así se
  citan aquí.
- Las rutas de archivo son relativas a la raíz del repositorio.
- Cuando algo se afirma como **medido**, se midió; cuando es una decisión, se
  dice por qué. Lo que no se pudo verificar se marca como tal.
