# 9. Calidad: lint, tipos y pruebas

La puerta es un solo comando:

```bash
pnpm verify   # lint → typecheck → test → build
```

Estado medido al escribir esto (20 de diciembre de 2026): **lint y typecheck
sin salida (cero errores y cero avisos), 284 pruebas en 31 suites, todas en
verde.**

## Linter: Oxlint vía Vite+

La configuración está en el bloque `lint` de `vite.config.js` (no hay
`.eslintrc` ni `.oxlintrc.json`: se fusionaron ahí al migrar a Vite+). Corre
**con comprobación de tipos** (`typeAware`, `typeCheck`).

| Grupo                                                    | Qué impone                                                                                                                                                                                                        |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript/no-unsafe-*`                                 | En error. Ningún `any` puede propagarse. Se cierra con lectores que estrechan o con el genérico que falta, no con `as`                                                                                            |
| `typescript/no-floating-promises`, `no-misused-promises` | En error. Las promesas de fuego y olvido llevan `void` delante (`void navigate(…)`). `checksVoidReturn.attributes` está apagado, como recomienda typescript-eslint para React (`onSubmit={handleSubmit(enviar)}`) |
| `typescript/no-unnecessary-type-assertion`               | En error. **Cuidado con `--fix`**: en este repo ha quitado aserciones que sí cargaban peso (ver abajo)                                                                                                            |
| `react/exhaustive-deps`, `rules-of-hooks`                | En error                                                                                                                                                                                                          |
| `jsx-a11y/*` (11 reglas)                                 | En error. `no-noninteractive-element-interactions` excluye `onLoad`/`onError` (son el ciclo de carga de un `<img>`, no interacciones); `label-has-associated-control` usa `depth: 4`                              |
| `@tanstack/query/*`                                      | `exhaustive-deps` de claves, cliente estable, orden de propiedades                                                                                                                                                |
| `boundaries/dependencies`                                | En error: `shared` no importa de `features` ni de `app` ([doc 2](02-arquitectura.md))                                                                                                                             |
| `no-restricted-imports`                                  | `axios` y `axiosConfig` solo dentro de `src/shared/api/**`                                                                                                                                                        |
| `viadca/no-font-serif`                                   | Regla propia (`scripts/oxlint-viadca.js`): `font-serif` en un literal o plantilla                                                                                                                                 |

### Cuando una regla parece equivocada

- **`exhaustive-deps` no se arregla añadiendo la dependencia que falta.** En
  tres sitios del repo añadirla rompía el comportamiento (un temporizador que
  se reiniciaba en cada render, una cuenta animada que se congelaba). El patrón
  es **un ref al valor vigente**, asignado en un efecto y no en el render.
- **Los `disable` llevan su razón escrita al lado**, en la misma línea:

  ```ts
  // oxlint-disable-next-line <regla> -- <por qué>
  ```

  Hoy quedan siete en todo `src` (sin contar pruebas). El único de
  `exhaustive-deps` es el de `useSEO`, que depende del `config` serializado y
  la regla no puede verlo.

- **`no-unnecessary-type-assertion` no ve el ensanchamiento entre tipos de
  `z.looseObject`**, porque su firma de índice los hace intercambiables. Esa
  aserción (en `usePackage`) lleva un `disable` con la razón.

### Formato

`pnpm format` (Oxfmt) ordena también las clases de Tailwind dentro de `cn`,
`cva`, `clsx` y `twMerge`. El hook de pre-commit corre `vp check --fix` sobre
lo preparado.

## TypeScript

`tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
`isolatedModules`, sin `allowJs`. El alias `@/*` apunta a `src/*`.

- `noUncheckedIndexedAccess` se cierra **con guardas, no con `!`**
  (`if (!x) continue`, `?? ""`). En las pruebas sí se usa `!` cuando la línea
  anterior ya comprobó la longitud.
- Los tipos del dominio salen de los esquemas con `z.infer`.

Dos trampas que ya costaron horas:

1. **No hagas `Omit<T, K>` sobre un tipo con firma de índice** (cualquier
   `z.infer` de un `z.looseObject`). `keyof T` es `string | number` y cada
   propiedad nombrada colapsa a `{}`.
2. **Una clave que `z.looseObject` no declara tiene tipo `{}`**, que no es un
   `ReactNode`. Si el compilador se queja de eso, lo normal es que la clave no
   exista (`user.nombre` cuando la real es `nombre_completo`) y que un `||` de
   respaldo lo estuviera tapando.

## Pruebas

Vitest en jsdom, con `@testing-library/react` y `jest-dom`. Todas las suites
viven en `src/test/`, espejando `src/`. El anfitrión compartido para montar
subformularios del paquete sobre un React Hook Form real es
`src/test/packageFormHarness.tsx`.

El alcance es **estrecho a propósito**: superficies puras donde un fallo es
silencioso, y costuras que no se pueden verificar de otra forma.

| Área                  | Suites                                                                                               | Qué fija                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Rutas                 | `app/routes`                                                                                         | `SITEMAP_ROUTES ⊆ ROUTES`                                                              |
| Sesión                | `app/AuthContext`                                                                                    | Visita anónima sin pedir el perfil, login/logout, limpieza ante 401, bajo `StrictMode` |
| Preferencias          | `app/themeStore`, `app/motionStore`, `app/layout/ThemeSwitcher`, `profile/ProfilePreferencesCard`    | Tres estados, `sistema` borra el atributo                                              |
| Capa de datos         | `shared/api/parseResponse`, `shared/api/schemas/terceros`                                            | Validación permisiva, esquemas de dominio y de terceros                                |
| Estado en URL         | `shared/hooks/useUrlState`                                                                           | Varias escrituras en el mismo tick                                                     |
| PATCH                 | `shared/utils/patchHelper`                                                                           | Detección de cambios en destinos (incluido el caso `NaN === NaN`)                      |
| Diseño                | `shared/utils/cn`, `shared/utils/spring`, `shared/components/ui/Dialog`, `LightboxModal`             | Conflictos de tokens, **la curva de los muelles**, foco, cierre diferido               |
| Formularios           | `auth/schemas`, `profile/schemas`, `admin/schemas`, `admin/packageFormTypes`                         | Un caso por rama de fallo                                                              |
| Formulario de paquete | `packageFormMapper`, `packagePayload`, `usePackageForm`, los cuatro subformularios, `NewPackagePage` | Ida y vuelta backend ↔ formulario; editar manda solo lo cambiado; el `FormProvider`    |
| Panel                 | `AdminPackagesPage`, `AdminUsersPage`, `AdminNav`                                                    | Render con hooks simulados                                                             |
| Auth                  | `VerifyEmailPage`                                                                                    | El token de un solo uso se consume una vez bajo `StrictMode`                           |

**Por qué hay pruebas de páginas del panel:** en el entorno de desarrollo no
hay credenciales de admin, así que montar la página con datos falsos es la
única verificación posible de esas pantallas.

### Cómo escribir una prueba que valga algo

- **Medirla en los dos sentidos.** Una prueba nueva debe **fallar** con el
  defecto puesto y pasar sin él. Si pasa en los dos casos, no prueba nada.
- **Incluir un control.** Por ejemplo, en el aviso de error de
  `AdminUsersPage`, una prueba de que sin error la lista sí aparece: sin ella,
  un aviso que saliera siempre pasaría por bueno.
- **Usar `StrictMode`** cuando el defecto depende de efectos duplicados.
- **No intentar probar CSS en jsdom.** jsdom no ejecuta CSS ni tiene Web
  Animations API: `animationName` es `"none"`. Las pruebas fijan la costura
  (qué clase llega a qué elemento), y el efecto se verifica en el navegador
  contra `pnpm preview`.

## Smoke manual

Sin pruebas de extremo a extremo, esta lista **es** la prueba de regresión.
Se recorre contra un build de producción (`pnpm build && pnpm preview`):

1. `/` — héroe, carrusel, animaciones de scroll
2. `/paquetes` — filtrar y paginar
3. `/paquetes/<código-conocido>` — galería, mapa, clima
4. `/contacto`
5. `/preguntas-frecuentes` · `/terminos` · `/privacidad` · `/cookies`
6. `/iniciar-sesion` como admin → `/perfil` → `/mis-paquetes`
7. `/admin` · `/admin/paquetes` (filtrar, ordenar, paginar)
8. `/admin/paquetes/nuevo` — crear
9. `/admin/paquetes/editar/:id` — editar, **revisando el payload del PATCH en
   la pestaña de red**
10. `/admin/usuarios` · `/admin/mayoristas` · `/admin/papelera`
11. `/admin/cola` — sondeo
12. Una URL inventada → 404
13. Un CTA de WhatsApp y un mapa de Leaflet
14. Cada ruta **en claro y en oscuro**, y también oscuro **elegido a mano con
    el sistema en claro** (son dos estados distintos)
15. Cada ruta a **320×568, 390×844 y 844×390**

### Trampas de medición conocidas

- **Un literal en un archivo no es un elemento en pantalla.** Contar `<h1>` o
  clases con grep cuenta comentarios y ramas excluyentes. Se mide en el DOM.
- **`getComputedStyle` de un hijo dentro de un padre con `display: none`
  devuelve el valor propio del hijo.** Para saber si algo se ve, hay que
  recorrer los ancestros.
- **El CSS del build es una sola línea** y el minificador quita espacios:
  `grep -c` cuenta líneas, y hay que buscar `min-height:34rem`, no
  `min-height: 34rem`.
- **Un detector de contraste tiene que componer el alfa** (`bg-card` en
  oscuro es blanco al 8 %) y entender `oklab()`; pintar en un `<canvas>` 1×1
  resuelve las dos cosas.
