# 6. Navegación y rendimiento

## Idea central: se espera, y luego se mueve

No hay pantallas de carga en la app: ni spinners, ni esqueletos, ni un
fallback de ruta. Se puede prescindir de ellas porque **la navegación espera**:
al pulsar un enlace, la página vieja sigue en pantalla, entera y usable, hasta
que la nueva está lista. Después la página nueva **crece desde la tarjeta que
se pulsó**, que es la transición de contenedor de libadwaita. Al volver atrás,
se encoge de vuelta a ella.

```mermaid
sequenceDiagram
  participant U as Usuario
  participant R as Router
  participant N as useNavegacionAnimada
  participant P as perezosa (registro)
  participant VT as View Transition

  U->>R: pulsa un enlace
  R-->>N: location cambia
  Note over N: se sigue pintando "mostrada" (la vieja)
  N->>N: mide la superficie pulsada (con la página vieja en pantalla)
  N->>P: precargarRuta(pathname) y espera
  P-->>N: chunk listo
  N->>VT: startViewTransition(…)
  VT->>N: callback: mostrada = location, colocar el scroll
  VT-->>U: la página nueva crece desde la tarjeta
```

### Las tres piezas

| Archivo                       | Responsabilidad                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `app/perezosa.tsx`            | Registro de rutas perezosas **por patrón de ruta**, para poder preguntar "¿qué chunk atiende este pathname?"   |
| `app/useNavegacionAnimada.ts` | El orden: medir → esperar el chunk → cambiar de página dentro de la transición                                 |
| `app/navegacionAnimada.ts`    | El movimiento: keyframes calculados al vuelo sobre `::view-transition-old/new(root)` con la Web Animations API |

### `perezosa` en lugar de `React.lazy`

`React.lazy` **suspende siempre la primera vez que se renderiza**, aunque el
módulo ya esté en memoria. Eso costaba un destello de 306 ms del `Suspense` de
fuera en cada primera visita a una ruta, con el chunk precargado o sin él.
`perezosa` envuelve `lazy` pero, en cuanto la precarga resuelve, **devuelve el
componente directamente** sin pasar por `lazy`. Medido: 0 ms en las rutas
públicas.

Registrar una ruta:

```ts
const ContactPage = perezosa(
  ROUTES.contact,
  () => import("./features/contact/pages/ContactPage"),
);

const AdminUsersPage = perezosa(
  ROUTES.adminUsers,
  () => import("./features/admin/pages/AdminUsersPage"),
  { publica: false }, // fuera de la precarga ociosa
);
```

### Detalles que no son optativos

- **La guarda de "misma página".** Escribir un filtro en la URL es una
  navegación. Sin esa salida, cada tecla en el buscador de `/paquetes`
  correría una transición de página entera.
- **El CSS apaga el fundido del navegador** (`animation: none` en los
  pseudo-elementos de `root`). Sin eso, el fundido por defecto se ve además
  del movimiento, como un parpadeo gris.
- **Al volver, la página que se va va encima** (`z-index: 1` sobre
  `::view-transition-old(root)`), porque se encoge hasta caber en una tarjeta
  de la página que llega.
- **El origen del retroceso se mide después de actualizar el DOM**, dentro del
  callback de `startViewTransition`: la tarjeta a la que hay que encogerse
  está en la página que llega. En el avance es al revés.
- **El scroll se coloca dentro de la transición.** Si se hiciera en un efecto
  posterior, la página nueva se fotografiaría con el scroll de la vieja y luego
  saltaría.
- **El fundido va atado al recorrido del muelle, no al reloj**: empieza cuando
  el muelle lleva el 70 % del camino (`alcanza()`).

### `data-superficie`: de dónde crece la página

Por defecto la transición sale del elemento pulsado. Cuando el enlace es un
"Ver más" pequeño dentro de una tarjeta, eso es el botón, no la tarjeta. Las
tarjetas marcan su contenedor con `data-superficie` y la medición sube hasta
él. Medido en `/paquetes`: el enlace mide 72×20 y el `<article>` 340×396; con
el atributo el recorte coincide con la tarjeta.

Si la superficie está fuera de pantalla, `superficieVisible` la descarta y la
transición sale de un rectángulo centrado de respaldo. **Al verificar esto, hay
que pulsar una tarjeta que esté a la vista**; si no, lo que se mide es el
respaldo.

## Precarga

| Cuándo                                                  | Qué                                                                | Dónde                             |
| ------------------------------------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| Tras `load` + primera interacción + 4 s + tiempo ocioso | Chunks de las rutas con `publica: true`                            | `usePrecargaDeRutas` en `App.tsx` |
| Al apuntar o enfocar un enlace interno                  | Su chunk y las imágenes `loading="lazy"` que hay dentro del enlace | `app/usePrecargaAlApuntar.ts`     |

La precarga ociosa **no corre** con `saveData` ni en conexiones `2g`/`3g`.

`usePrecargaAlApuntar` funciona por delegación en el documento (`pointerover`
y `focusin`), así que cubre todos los enlaces sin tocar ningún componente. En
táctil no hay hover y no se adelanta nada; la navegación espera igual.

El panel de admin queda fuera de la precarga ociosa a propósito: son los
chunks más grandes y solo le sirven a quien va a entrar.

## Qué hay en el bundle inicial

`HomePage` se importa **estática** en `App.tsx` para evitar la cascada
`index.js → HomePage.js` que retrasaba el LCP. El resto de páginas son chunks
aparte.

Grupos manuales de Rolldown (`build.rolldownOptions` en `vite.config.js`):

| Grupo    | Contenido                                                                                 |
| -------- | ----------------------------------------------------------------------------------------- |
| `vendor` | `react`, `react-dom`, `scheduler` (prioridad 20, para que no acaben dentro de otro grupo) |
| `maps`   | `leaflet`, `react-leaflet`                                                                |
| `ui`     | `react-icons`                                                                             |

Los chunks más pesados del build actual, comprimidos con gzip:

| Chunk             | gzip   |
| ----------------- | ------ |
| `vendor`          | ~68 KB |
| `UserProfilePage` | ~46 KB |
| `maps`            | ~44 KB |
| `index` (entrada) | ~42 KB |
| `NewPackagePage`  | ~38 KB |
| `PackageViewPage` | ~32 KB |
| `gsap`            | ~27 KB |
| CSS principal     | ~27 KB |

Para comparar después de un cambio: `pnpm build:gzip`, o `pnpm build:analyze`
para ver qué hay dentro de cada chunk.

> `UserProfilePage` pesa más que la ficha de paquete, que lleva el mapa y el
> carrusel. Merece una mirada con el analizador.

### Otras decisiones del build

- `target: "es2018"`, `minify: "terser"` con `drop_console` y `drop_debugger`.
- Se generan `.gz` y `.br` junto a cada archivo de más de 1 KB
  (`vite-plugin-compression`).
- `sourcemap: true`. Ver la nota de [despliegue](10-despliegue.md#sourcemaps-públicos).

## Imágenes

`OptimizedImage` (`shared/components/ui`) reserva el hueco con su
`aspect-ratio` mientras la imagen diferida no ha cargado, **sin** fondo gris ni
`aria-busy`: reservar sitio no es anunciar una espera.

## `100vh` frente a `dvh`

En un navegador móvil, `100vh` es el viewport **con la barra de direcciones
escondida**: siempre más alto que lo visible. Por eso la app usa `min-h-dvh` y
similares. **Tres sitios se quedan en `vh` a propósito**: el `h-screen` del
héroe es el disparador del pin de ScrollTrigger (GSAP), su tween anima a
`100vh` y su compañero es `lg:h-[80vh]`. GSAP cachea las medidas y no hay
`ScrollTrigger.refresh()` en `resize`, así que con `dvh` el pin derivaría cada
vez que la barra se pliega.
