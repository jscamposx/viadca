# 7. Sistema de diseño

El lenguaje visual es **GNOME / Adwaita** (el de Zorin OS) con el azul de
Viadca como acento: **una rampa neutra, un acento, y color semántico solo para
destructivo, aviso y éxito.**

- En `/admin` se aplica el idioma completo: barra de cabecera, barra lateral,
  listas en caja.
- El sitio público hereda paleta, tipografía, radios y planitud, pero conserva
  la imagen y el video del héroe a sangre: vende viajes, no es un diálogo de
  escritorio.

Para ver todo junto, en desarrollo: **`/__design`**.

## Dónde vive

| Archivo                            | Contenido                                                                                                                                |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/theme.css`             | Variables `--vd-*` en `:root`, bloques de tema oscuro y de acento, `@theme inline` que las expone a Tailwind, variantes `amplio`/`corto` |
| `src/styles/animations.css`        | Keyframes y clases de animación, transiciones de vista, `prefers-reduced-motion`                                                         |
| `src/index.css`                    | Importa Tailwind y los dos anteriores; capa base (cursor, logos adaptativos, scrollbars)                                                 |
| `shared/components/ui/variants.ts` | Variantes `cva` de botón, tarjeta, insignia…                                                                                             |
| `shared/utils/cn.ts`               | `cn()` = `clsx` + `tailwind-merge` con los tokens propios declarados                                                                     |

Tailwind 4 es **CSS-first**: no hay `tailwind.config.js`.

### Por qué dos capas de variables

Los valores viven en `:root` como `--vd-*` y el bloque `@theme inline` los
aliasa como `--color-*`, `--radius-*`, etc. **`@theme inline` no emite las
variables a `:root`**: solo inlinea su valor en las utilidades que genera. Si
un token se declarase solo ahí, un `var(--ease-abrir)` escrito en un `.css`
no resolvería y la animación saldría lineal sin avisar.

## Tokens

### Color

| Utilidad de Tailwind                                             | Claro              | Oscuro                   | Uso                                                                |
| ---------------------------------------------------------------- | ------------------ | ------------------------ | ------------------------------------------------------------------ |
| `bg-window`                                                      | `#fafafa`          | `#242424`                | **Fondo de página.** Opaco en los dos temas                        |
| `bg-view`                                                        | `#ffffff`          | `#1e1e1e`                | Áreas de contenido                                                 |
| `bg-headerbar`                                                   | `#ebebeb`          | `#303030`                | Barras de cabecera                                                 |
| `bg-card`                                                        | `#ffffff`          | `rgb(255 255 255 / .08)` | Tarjetas. **Translúcido en oscuro: no sirve como fondo de página** |
| `border-border-subtle`                                           | `rgb(0 0 0 / .15)` | `rgb(255 255 255 / .15)` | Borde de 1 px                                                      |
| `bg-divider`                                                     | `rgb(0 0 0 / .08)` | `rgb(255 255 255 / .1)`  | Divisores, hover plano                                             |
| `text-fg`                                                        | `#1d1d20`          | `#ffffff`                | Texto                                                              |
| `text-muted`                                                     | `rgb(0 0 0 / .55)` | `rgb(255 255 255 / .7)`  | Texto secundario                                                   |
| `text-accent`                                                    | `#0b4fa3`          | `#7ab4ea`                | Enlaces, texto de acento                                           |
| `bg-accent-bg` + `text-accent-fg`                                | `#0b4fa3` + blanco | `#1a6fd4` + blanco       | Botón sugerido                                                     |
| `text-accent-on-image`                                           | `#7ab4ea`          |                          | Acento sobre foto o video                                          |
| `destructive`, `warning`, `success` (cada uno con `-bg` y `-fg`) |                    |                          | Semánticos                                                         |

**El azul de marca `#0b4fa3` solo se usa literal en claro.** En oscuro va un
tinte más claro de la misma marca, porque `#0b4fa3` sobre `#1e1e1e` no llega
al contraste mínimo.

**Retirados:** `indigo`, `purple` y la rampa `gray` completa. El neutro único es
`slate`, y solo para velos sobre foto.

**Excepción:** los colores de marcas ajenas se quedan como están (`#25D366`
WhatsApp, `#1877F2` Facebook, `#FF0000` YouTube). Son logos, no paleta.

### Regla del par fondo/texto

Sobre un fondo sólido, el texto sale **del mismo token y de la misma cadena de
clases**:

```tsx
// ✅ el par viaja junto: no se pueden desincronizar
const estilo = verificado
  ? "bg-success-bg text-success-fg"
  : "bg-warning-bg text-warning-fg";

// ❌ text-white suelto en el contenedor y el fondo elegido en otro sitio
```

Cuando el fondo lo elige un ternario, un prop, un mapa de datos o una función,
el token de texto va **en la misma cadena que el de fondo**. Así se cerró un
barrido de contraste de 32 archivos: el peor par era `text-accent` sobre
`bg-accent-bg`, que en claro son el mismo color (1,00:1, invisible).

No se usan degradados detrás de texto: con un degradado el contraste depende de
dónde cae cada letra y no se puede enunciar como un número.

### Radios, elevación y tipografía

| Token             | Valor | Uso                |
| ----------------- | ----- | ------------------ |
| `rounded-control` | 6 px  | Botones, inputs    |
| `rounded-popover` | 9 px  | Popovers, menús    |
| `rounded-card`    | 12 px | Tarjetas, diálogos |
| `rounded-full`    |       | Pills              |
| `shadow-dialog`   |       | **Solo** diálogos  |
| `shadow-popover`  |       | **Solo** popovers  |

Los radios tienen nombres propios en vez de pisar `rounded-sm/md/lg` porque la
app tenía más de 1.400 usos de los radios de fábrica.

**Adwaita es plano:** borde de 1 px y divisores. No se usan `shadow-lg`,
`shadow-xl` ni `shadow-2xl`.

**Inter, una sola familia**, cargada por `<link>` en `index.html`. `font-serif`
está **prohibido por el linter** (regla propia `viadca/no-font-serif` en
`scripts/oxlint-viadca.js`): no está declarado en el `@theme`, así que
resolvería en silencio a Georgia/Times. Para añadir un serif de display hay que
declarar el token y quitar la regla, como decisión deliberada.

## Tema, acento y movimiento

Los tres se eligen en `ThemeSwitcher` (`app/layout`) y se guardan en los
stores de [doc 5](05-estado-y-formularios.md#en-zustand). Se aplican como
atributos en `<html>`:

| Preferencia | Atributo                                                                            | Ausente =                        |
| ----------- | ----------------------------------------------------------------------------------- | -------------------------------- |
| Tema        | `data-theme="light"` / `"dark"`                                                     | sigue a `prefers-color-scheme`   |
| Acento      | `data-acento="teal"` / `verde` / `naranja` / `rojo` / `rosa` / `morado` / `pizarra` | azul Viadca                      |
| Movimiento  | `data-movimiento="normal"` / `"reducido"`                                           | sigue a `prefers-reduced-motion` |

Puntos delicados:

- **El bloque de tema oscuro está escrito dos veces** (dentro de
  `@media (prefers-color-scheme: dark)` y en `:root[data-theme="dark"]`). CSS
  no permite compartir un cuerpo de reglas, y `light-dark()` exige Safari 17.5,
  por encima del `Safari >= 13` del `browserslist`.
- **`html` y `body` pintan `--color-window`.** Antes eran transparentes y el
  fondo lo ponía el lienzo del navegador: con el sistema en claro y "Oscuro"
  elegido a mano, el lienzo seguía blanco y el texto daba 1,00:1.
- **El orden de los bloques de acento es parte del mecanismo.** El
  `:root[data-acento]` claro tiene la misma especificidad que
  `:root[data-theme="light"]` y tiene que ir después; los de oscuro suben
  especificidad. Moverlos deja un tema pintando el acento del otro.
- **Hay ocho acentos y la regla de "un solo acento" se cumple**: en una visita
  dada hay uno activo. Cada tono se calculó contra su objetivo de contraste
  (texto sobre ventana, blanco sobre relleno), no a ojo.
- **El cambio de tema usa una transición de vista** con revelado circular
  desde el botón pulsado (`shared/utils/viewTransition.ts`). La curva es
  `--ease-suave`, monótona: un muelle con rebote haría que el círculo se
  pasara y volviera a enseñar el tema viejo.

### Logos monocromos en oscuro

La clase `logo-adaptativo` aplica `invert(1) hue-rotate(180deg)` en oscuro. Se
eligió midiendo los píxeles del archivo: las letras casi negras pasan de
1,00:1 a 7,25:1, y el azul de marca vuelve a sí mismo (invertir y girar 180°
deja un tono igual). `brightness(0) invert(1)` daba más contraste pero pintaba
el logo entero de blanco.

## Responsividad

Además de los breakpoints de Tailwind hay dos variantes propias que **miran
también la altura**:

```css
@custom-variant amplio (@media (min-width: 48rem) and (min-height: 34rem));
@custom-variant corto  (@media (max-height: 34rem));
```

Un teléfono en apaisado (844 × 390) dispara `md:` por el ancho y recibía el
diseño de tablet con 390 px de alto. **`amplio:` sustituye a `md:` donde el
diseño asume dos paneles** (paneles decorativos de auth, pies, escala del
titular del héroe). **`corto:` solo recorta relleno vertical.** El corte de
34rem (544 px) separa el teléfono apaisado más alto (plegables, ~540 px) de un
iPad en apaisado (768 px).

Al verificar un cambio de layout, probar al menos **320×568, 390×844 y
844×390**.

Otras reglas:

- `dvh` en vez de `vh` (ver [doc 6](06-navegacion-y-rendimiento.md#100vh-frente-a-dvh)).
- Un item de rejilla o flex que contiene una tira con `overflow-x-auto` necesita
  **`min-w-0` en el item**, no en la tira: el item computa `min-width: auto` e
  ignora el de dentro. Así se arregló el desbordamiento del FAQ a 320 px.

## Movimiento: muelles como `linear()`

Las curvas de abrir y cerrar ventanas **no son beziers**: son un muelle
integrado numéricamente y escrito como `linear(0, 0.06, 0.176, …, 1)`. El
navegador interpola entre las muestras, así que hay rebote sin un solo frame de
JavaScript.

| Token             | Valor                              | Uso                           |
| ----------------- | ---------------------------------- | ----------------------------- |
| `ease-abrir`      | muelle, rebote 0,12                | entrada de diálogos y páginas |
| `duration-abrir`  | 317 ms                             |                               |
| `ease-cerrar`     | muelle, rebote 0,1                 | salida                        |
| `duration-cerrar` | 167 ms                             | cerrar no debe hacer esperar  |
| `ease-suave`      | `cubic-bezier(0.333, 0, 0.667, 1)` | revelado de tema              |

**El generador es `shared/utils/spring.ts` y su prueba es la fuente.** Los
snapshots de `src/test/shared/utils/spring.test.ts` son literalmente los
valores escritos en `theme.css`. Para cambiar un muelle:

1. Edita `MUELLES` en `spring.ts`.
2. `pnpm test` → la prueba falla e imprime la curva nueva.
3. Pega esa curva en `--vd-ease-*` / `--vd-duration-*` de `theme.css` y
   actualiza el snapshot.

Un `linear()` mal formado no da error: el navegador descarta la declaración y
la animación sale lineal. Por eso la prueba fija también las invariantes de la
curva.

### Quién lo usa

- **`Dialog`** (Radix): se engancha por `data-state` con las clases
  `animate-ventana-entra/sale` y `animate-velo-entra/sale`. Radix espera el
  `animationend` antes de desmontar, así que la salida se ve sin código extra.
- **`LightboxModal`**: portal propio, así que porta la espera a mano: pone la
  clase de salida con `flushSync`, espera a `getAnimations()` del contenedor
  (con un plazo de 400 ms) y entonces avisa al padre. El `flushSync` no es
  optativo, y en jsdom no se puede probar.
- **Menús al apuntar** (`useMenuConHover`, `useCierreAnimado`).
- **La navegación entre páginas** ([doc 6](06-navegacion-y-rendimiento.md)).

Con movimiento reducido las animaciones se anulan y los diálogos aparecen
enteros y opacos.

## Clases: `cn()` y `cva`

- Clases dinámicas **siempre con `cn()`**, nunca con un template literal con
  ternarios dentro del `className`.
- Componentes con varias variantes visuales → `cva` en `variants.ts` (aparte
  del componente, para no romper Fast Refresh). Así un `<Link>` puede tener
  aspecto de botón sin arrastrar el componente:

```tsx
<Link to={ROUTES.packages} className={buttonVariants({ variant: "suggested" })}>
  Ver paquetes
</Link>
```

Variantes de botón (nombres de libadwaita): `default`, `suggested`,
`destructive`, `flat`; tamaños `sm`, `md`, `lg`, `icon`; `pill`.

**Si añades un token de una escala nueva** (radio, sombra, animación),
decláralo en `cn.ts`. Si no, `tailwind-merge` no lo ve en conflicto con los de
fábrica y deja las dos clases puestas.

## Accesibilidad

- Prohibido `<div onClick>`: `<button>`, `<Link>` o una primitiva de Radix. Un
  control que **solo navega** es un `<Link>`, no un botón.
- Toda imagen lleva `alt` descriptivo. Un `<main>` por página y **un solo
  `<h1>` visible** (las variantes móvil/escritorio del mismo título están
  ocultas con `display: none` y no cuentan).
- Cuando un clic sobre una superficie solo duplica un control que ya existe, el
  envoltorio lleva `role="presentation"`, **nunca** sobre el `<img>` (perdería
  su `alt`).
- Si no existe vía de teclado, se crea: el zoom del visor tiene botón, y
  reordenar imágenes del paquete tiene botones de mover, además del arrastre.
- Los controles que solo aparecen con `group-hover` llevan también
  `group-focus-within`.
- `cursor: pointer` se repone en la capa base (Tailwind 4 lo quitó del
  preflight), excepto en `:disabled` y `[aria-disabled]`.
- Las once reglas de `jsx-a11y` están en error en el linter.
