# 9. Calidad: lint, tipos y pruebas

La puerta es un solo comando:

```bash
pnpm verify   # lint → typecheck → test → build
```

Estado medido al escribir esto (28 de diciembre de 2026): **lint y typecheck
sin salida (cero errores y cero avisos), 576 pruebas en 76 suites, todas en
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

| Área                  | Suites                                                                                                         | Qué fija                                                                                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rutas                 | `app/routes`, `app/ProtectedRoute`, `app/App`                                                                  | `SITEMAP_ROUTES ⊆ ROUTES`; sin sesión se va al acceso una sola vez, no en bucle; cada paquete monta su ficha                                                                                                                                               |
| "Volver" y scroll     | `rastro`, `destinos`, `scrollDePagina`, `BackLink`, `ScrollTopButton`, `SkipLink`, `Footer`                    | A dónde lleva y cuántos pasos, qué se salta, que el scroll se sostiene y se suelta, que al volver de otra web sigue en su sitio, que volver deslizando no se anima, y que cerrar una foto no mueve la página                                               |
| Página como se dejó   | `useRecordado`, `useNavegacionAnimada`, `PackageResultsGrid`, `FaqPage`, `Itinerary`                           | Al volver sigue desplegado lo que se desplegó, también si se filtró con otra página pedida; entrar de nuevo empieza de cero; el itinerario cuenta los días que enseña                                                                                      |
| Cabecera              | `UnifiedNav`                                                                                                   | Menú móvil; qué sección está activa y a qué altura se queda al saltar a ella                                                                                                                                                                               |
| Dibujado              | `MontajeEscalonado`, `conPrecarga`, `useEnVista`, `HomePage`                                                   | Las secciones de la portada entran por tandas, y de golpe al volver; un `lazy` ya cargado no suspende; si su trozo no llega, la portada se queda                                                                                                           |
| Ficha                 | `PackageViewPage`, `PackageTopBar`, `RouteMapDeferred`, `enRatoLibre`, `useParalaje`, `WeatherForecast`        | Lleva todas sus secciones; bajar no la calcula entera otra vez, ni pasar de foto; entra por tandas, y de golpe al volver; si el mapa no llega, lo dice en su hueco; el mapa se pide en un rato libre; cada día del pronóstico sale una vez, y «Hoy» se lee |
| Fotos                 | `useFotoAbierta`, `ImageCarousel`, `LightboxModal`                                                             | "Atrás" cierra la foto y se queda en la ficha; la que se abre es la que se pulsa; con otra página en camino no toca el historial; teclado, foco y gestos con los dedos; la salida se ve, menos al volver deslizando                                        |
| Textos sin `Intl`     | `priceUtils`, `dateHelpers`, `seoUtils`                                                                        | Precio, fecha y hora se escriben igual que con `Intl`                                                                                                                                                                                                      |
| Sesión                | `app/AuthContext`                                                                                              | Visita anónima sin pedir el perfil, login/logout, limpieza ante 401, bajo `StrictMode`                                                                                                                                                                     |
| Preferencias          | `app/themeStore`, `app/motionStore`, `app/layout/ThemeSwitcher`, `profile/ProfilePreferencesCard`              | Tres estados, `sistema` borra el atributo                                                                                                                                                                                                                  |
| Capa de datos         | `shared/api/parseResponse`, `shared/api/schemas/terceros`, `usePackage`                                        | Validación permisiva, esquemas de dominio y de terceros; un refresco que falla no quita lo que se veía                                                                                                                                                     |
| Estado en URL         | `useUrlState`, `useUsers`, `usePaginatedPackages`, `useNavegacionAnimada`                                      | Varias escrituras en el mismo tick; filtrar vuelve a la primera página; corregir un buscador no mueve el cursor (con el arranque de `main.tsx`)                                                                                                            |
| PATCH                 | `shared/utils/patchHelper`                                                                                     | Detección de cambios en destinos (incluido el caso `NaN === NaN`)                                                                                                                                                                                          |
| Diseño                | `shared/utils/cn`, `shared/utils/spring`, `shared/components/ui/Dialog`                                        | Conflictos de tokens, **la curva de los muelles**, y que las clases de abrir y cerrar llegan al diálogo                                                                                                                                                    |
| Formularios           | `auth/schemas`, `profile/schemas`, `admin/schemas`, `admin/packageFormTypes`                                   | Un caso por rama de fallo                                                                                                                                                                                                                                  |
| Formulario de paquete | `packageFormMapper`, `packagePayload`, `usePackageForm`, los cuatro subformularios, `NewPackagePage`           | Ida y vuelta backend ↔ formulario; editar manda solo lo cambiado; el `FormProvider`                                                                                                                                                                        |
| Panel                 | `AdminPackagesPage`, `AdminUsersPage`, `AdminNav`                                                              | Render con hooks simulados                                                                                                                                                                                                                                 |
| Listas del panel      | `AdminMayoristasPage`, `PapeleraPage`, `usePaginaQueExiste`, `usePackageActions`, `usePendingPackageOperation` | Página y filtros en la dirección; una página sin coincidencias conserva la paginación, y de una que ya no existe se pasa a la última; con la API simulada, guardar vuelve a la lista como estaba; borrar el aviso no le quita la cuenta al router          |
| Auth                  | `VerifyEmailPage`, `LoginPage`, `RegisterPage`, `ResetPasswordPage`                                            | El token se consume una vez bajo `StrictMode`; irse antes no trae de vuelta                                                                                                                                                                                |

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
- **jsdom junta dos `history.go(-1)` seguidos en uno.** Un doble clic que
  retrocede de más pasa por bueno mirando a dónde se llega; `BackLink.test.tsx`
  cuenta las llamadas.
- **`MemoryRouter` cambia de dirección en una transición**, y dentro de una
  transición `useDeferredValue` no va por detrás: la prueba que dependa de ese
  retraso pasa siempre. En la app sí va por detrás, porque la página recibe la
  dirección en un render urgente. Se imita con `useTransitions={false}`.

## Smoke manual

Sin pruebas de extremo a extremo, esta lista **es** la prueba de regresión.
Se recorre contra un build de producción (`pnpm build && pnpm preview`):

1. `/` — héroe, carrusel, animaciones de scroll
2. `/paquetes` — filtrar, ordenar y bajar hasta que salgan más tarjetas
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
16. **Volver**: filtrar `/paquetes`, bajar, abrir una ficha y volver: mismo
    filtro y misma altura. Y abrir una ficha por enlace directo: su flecha dice
    "Ir a paquetes"

### Trampas de medición conocidas

- **Un literal en un archivo no es un elemento en pantalla.** Contar `<h1>` o
  clases con grep cuenta comentarios y ramas excluyentes. Se mide en el DOM.
- **`getComputedStyle` de un hijo dentro de un padre con `display: none`
  devuelve el valor propio del hijo.** Para saber si algo se ve, hay que
  recorrer los ancestros.
- **El CSS del build es una sola línea** y el minificador quita espacios:
  `grep -c` cuenta líneas, y hay que buscar `min-height:34rem`, no
  `min-height: 34rem`.
- **Un clic durante la transición de página se pierde**: el navegador no lo
  reparte (unos 300 ms). Un guion que pulsa nada más cambiar la dirección ve
  fallos que no existen; hay que esperar a que acabe.
- **Una pestaña en segundo plano casi no pinta fotogramas**, y sin ellos no hay
  evento de scroll: el botón de subir no sale nunca. Cada página que se mide va
  en su propia ventana.
- **Un detector de contraste tiene que componer el alfa** (`bg-card` en
  oscuro es blanco al 8 %) y entender `oklab()`; pintar en un `<canvas>` 1×1
  resuelve las dos cosas.
