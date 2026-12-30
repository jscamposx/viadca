# 6. Navegación y rendimiento

## Idea central: se espera, y luego se mueve

No hay pantallas de carga al navegar: ni spinners, ni esqueletos, ni un
fallback de ruta. Solo se ven tres esperas, y la primera vez que se pide su
dato: las cifras de `/admin` y las tarjetas de la portada, con el hueco
latiendo, y el "Cargando tus paquetes..." de `/mis-paquetes`. Del resto se puede
prescindir porque **la navegación espera**: al pulsar un enlace, la página vieja
sigue en pantalla, entera y usable, hasta que la nueva está lista. Después la
página nueva **crece desde la tarjeta que se pulsó**, que es la transición de
contenedor de libadwaita. Al volver atrás, se encoge de vuelta a ella.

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

**Filtrar no espera.** Reescribe la entrada del historial en la que ya se está,
así que la página recibe la dirección en el mismo render. Los buscadores se
pintan con ella, y un paso por detrás el cursor saltaba al final al corregir y se
perdían letras. Por eso `main.tsx` lleva `useTransitions={false}`.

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
- **Si el archivo de la página ya no existe, se recarga en la dirección nueva.**
  Al publicar una versión desaparecen los archivos de la anterior, y a quien
  tenía la web abierta le salía "Ha ocurrido un error" al cambiar de página.
  También al volver desde otro sitio: el navegador recupera el HTML viejo de su
  caché. `precargarRuta` dice si llegó, y se pide dos veces con una pausa en
  medio, para que un corte de un momento no recargue nada. No hay bucle: la carga
  inicial no pasa por ahí.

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
| Con la ficha de un paquete abierta, en tiempo ocioso    | El mapa de la ruta, que lleva Leaflet                              | `RouteMapDeferred`                |
| Al apuntar o enfocar un enlace interno                  | Su chunk y las imágenes `loading="lazy"` que hay dentro del enlace | `app/usePrecargaAlApuntar.ts`     |

Las dos precargas ociosas **no corren** con `saveData` ni en conexiones
`2g`/`3g` (`conexionLenta`).

`usePrecargaAlApuntar` funciona por delegación en el documento (`pointerover`
y `focusin`), así que cubre todos los enlaces sin tocar ningún componente. En
táctil no hay hover y no se adelanta nada; la navegación espera igual.

El panel de admin queda fuera de la precarga ociosa a propósito: son los
chunks más grandes y solo le sirven a quien va a entrar.

**Quien pide un trozo mira si llegó.** `precargar()` devuelve `false` si no, y
montarlo entonces cambia la página entera por "Ha ocurrido un error". La
navegación recarga, la portada se queda con el héroe hasta el siguiente gesto, y
el mapa lo dice en su hueco. Volver a pedirlo no siempre basta: Safari recuerda
el `import()` que falló.

## Dibujado

Lo que frena una página al bajar no suele ser lo que se pinta, sino lo que se
vuelve a calcular. Al añadir algo:

| Si lo que añades es…                    | Haz esto                                                                                       | Y no esto                                     |
| --------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Algo que depende del scroll             | Un componente propio (`PackageTopBar`), o escribir directo en el elemento (`useParalaje`)      | Guardar `scrollY` en el estado de la página   |
| Algo que cambia la dirección            | Leerla solo donde se usa, y el resto en un `memo` (`Ficha`)                                    | Leerla en la página entera                    |
| Una animación infinita                  | Que corra solo a la vista, con `useEnVista`                                                    | Dejar un `animate-pulse` siempre encendido    |
| Una medida que cambia en cada fotograma | Leerla cuando haga falta                                                                       | Escribirla en una variable CSS de `<html>`    |
| Mucho contenido fuera de pantalla       | `MontajeEscalonado`, en el orden del documento, y todo de golpe si hay un scroll que recuperar | Un `lazy` por sección                         |
| Una librería pesada fuera de pantalla   | Pedirla en un rato libre y montarla al acercarse (`RouteMapDeferred`)                          | Cargarla y montarla a la vez, en plena bajada |
| Un precio o una fecha para el visitante | `formatPrecio`, `formatFechaLarga`, `formatDiaCorto`, `formatHora`                             | `toLocaleString` o `Intl`                     |

Cada fila sale de una medición: las cifras, lo que se probó y no compensa, y las
trampas al medir están en `CLAUDE.md`, "El coste de dibujar".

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
| `NewPackagePage`  | ~38 KB |
| `PackageViewPage` | ~32 KB |
| `index` (entrada) | ~28 KB |
| `gsap`            | ~27 KB |
| CSS principal     | ~27 KB |

React Router va en su propio chunk (~16 KB), que también se carga al arrancar.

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

## Volver y subir

"Volver" lleva a la página de la que venía la persona, con sus filtros y a la
altura donde la dejó. El navegador deja moverse por el historial pero no
leerlo, así que la app lleva su propio **rastro**.

| Archivo                          | Responsabilidad                                                                                          |
| -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `app/rastro.ts`                  | Qué páginas hay detrás y dónde se quedó el scroll de cada una. Por pestaña, y sobrevive a una recarga    |
| `app/destinos.ts`                | A qué páginas se puede volver, cómo se llaman y cuál toca (`destinoDeVuelta`)                            |
| `app/scrollDePagina.ts`          | Coloca el scroll y lo **sostiene** mientras la página termina de armarse                                 |
| `app/layout/BackLink.tsx`        | **El único "Volver" de la app.** No escribas otro con `navigate(-1)`, `history.back()` ni un enlace fijo |
| `app/layout/ScrollTopButton.tsx` | El botón de subir. Se monta una vez en `AppRoutes` y sale al bajar 400 px                                |
| `shared/hooks/useRecordado.ts`   | Lo desplegado y lo deslizado en una página. Se lo da `app/providers/HistorialProvider`                   |

### A dónde lleva

- **A la última página distinta que se vio.** Abrir un ancla o pulsar dos veces
  la misma tarjeta deja entradas de la misma página; "Volver" las salta de una
  vez. Y la que se pidió con la red lenta y no llegó a verse no cuenta.
- **Retrocede en el historial, no enlaza.** Por eso recupera los filtros y el
  scroll. El `href` está para abrirlo en otra pestaña.
- **Salta donde ya no se puede volver**: verificar el correo y restablecer la
  contraseña (su token es de un solo uso), los formularios del panel, una
  dirección inventada, las páginas privadas si se cerró sesión y las de entrar
  si ya se entró.
- **Sin página detrás no dice "Volver"**: con un enlace compartido o una
  pestaña nueva es "Ir a…", hacia su `respaldo`. Sin `respaldo`, no sale.

### Cómo se encuentra la página

Volver monta la página de cero, así que lo que nadie guarda se pierde. Y no es
un detalle: si lo que estaba desplegado sale recogido, la página mide menos y la
altura guardada cae en otro sitio.

| Qué                                                            | Dónde se guarda                                                                                                                       |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Búsqueda, filtros, orden y número de página                    | En la URL: `useUrlParam`, `useUrlPage` ([doc 5](05-estado-y-formularios.md)). El orden de usuarios y papelera, no: con `useRecordado` |
| Lo desplegado: preguntas, días del itinerario, tramos de lista | `useRecordado(nombre, inicial)`, que se usa como un `useState`                                                                        |
| Una fila que se desliza a lo ancho                             | `useFilaRecordada(ref, nombre)`                                                                                                       |
| La altura de la página                                         | Nada que hacer: la guarda la app                                                                                                      |

`useRecordado` guarda **por entrada del historial**: volver lo recupera y entrar
de nuevo en la página empieza como siempre. No va en la URL porque quien recibe
un enlace no tiene por qué abrir las mismas preguntas.

**Al guardar en el panel se vuelve a la lista como estaba.** "Editar" lleva la
query de la lista en `state.busqueda`, y el formulario la usa al terminar.

### Una foto abierta

En la ficha de un paquete, abrir una foto **añade una entrada** al historial con
su número en la dirección: `?foto=3`, o `?fotoHotel=2` en las del hotel. Por eso
"atrás" cierra la foto y deja a la persona en la ficha. Lo hace
`features/package/hooks/useFotoAbierta.ts`.

- **Pasar a la siguiente reescribe la entrada**: "atrás" cierra, no repasa las
  fotos una a una.
- **La X retrocede, no escribe.** Con una entrada más, el siguiente "atrás"
  volvería a abrir la foto.
- **Con un enlace que ya trae la foto no hay ficha detrás**, así que la X solo la
  quita de la dirección. Se distinguen por el `state` de la entrada.
- **Con otra página en camino no toca el historial.** Mientras llega el archivo de
  la que se ha pedido, la ficha sigue en pantalla, pero la dirección ya es la de
  esa otra. Ampliar no hace nada; la X y las flechas solo cambian lo que se ve.
- **Abrirla o cerrarla no mueve la página.** `useNavegacionAnimada` devuelve cada
  entrada a su altura, y girando el teléfono con la foto abierta esa altura ya era
  de otra sección. Las entradas que van encima se marcan con `ENCIMA`, en su `state`.
  Un salto más largo sí la recoloca: lleva a otra visita.
- **Los gestos son del visor** (`touch-none`). Sin eso, deslizar a la foto anterior
  es además el "atrás" del navegador, que la cierra. A cambio, el visor pone también
  el zoom: pinza, doble toque y botón.

### Detalles que no son optativos

- **Ir atrás o adelante deslizando no se anima**, ni la página ni la foto. El
  navegador ya lo enseña con el dedo, y con la nuestra detrás se veía dos veces. Lo
  dice `hasUAVisualTransition`, en el `popstate`. Hay un solo oyente para las dos, y
  se registra al cargar `rastro.ts`, no en un efecto: React pinta entre un oyente y
  el siguiente, así que detrás del router llegaba tarde.
- **No uses `document.referrer`**: en una SPA no cambia al navegar. Medido: de
  `/paquetes?q=europa` a una ficha, el "Volver" de antes acababa en la portada.
- **De la dirección, el rastro solo guarda el `pathname`.** La búsqueda puede
  llevar el token de un correo, y esto acaba en `sessionStorage`.
- **El scroll lo coloca la app** (`scrollRestoration = "manual"`). El navegador
  mueve la página que todavía está en pantalla, 24 ms antes de cambiarla, y la
  transición la fotografía fuera de su sitio.
- **Y también al volver de otra web.** El navegador guarda la página en memoria
  al salir, y Safari, con el scroll en `manual`, la devuelve arriba. Se recoloca
  en `pageshow`. Antes llega un `visibilitychange` con la altura ya en 0, así que
  la posición solo se anota al ocultarse.
- **Escribir otra vez la misma dirección no es recargar.** El navegador conserva
  el estado en los dos casos, y se quedaba a media página. Se distinguen por el
  tipo de carga (`navigate`): se empieza arriba, sin perder lo de detrás. Una
  pestaña que el teléfono descartó y recuperó dice `back_forward`, en Chromium y
  en WebKit, y sigue donde estaba.
- **Un refresco que falla no quita la página.** Al volver se pinta lo que hay en
  memoria y se pide de nuevo por detrás. Con el servidor caído, la ficha aparecía
  en su sitio y al segundo la tapaba la pantalla de error. Un 4xx sí la quita: ya
  no existe o ya no se puede ver (`errorVisible`).
- **Una página nueva se monta con el scroll ya arriba.** Al montarse lo mira, y
  si no leería el de la página que se va. La portada se creía a medio bajar y se
  montaba entera de golpe: con la CPU a ¼, su tarea más larga baja de 287 a
  120 ms.
- **Colocar el scroll una vez no basta.** Al volver, la lista puede no haber
  llegado, y en la portada `ScrollTrigger.refresh()` recoloca la página y corta
  un scroll suave en marcha: pulsando el botón de subir justo al empezar a
  bajar, no subía (3 de 3). `sostener` reintenta cuando cambia el alto y en
  cada `scrollend`, y **suelta en cuanto la persona toca algo**. Con una foto
  abierta no: debajo la página está bloqueada, y cerrarla nada más recargar la
  dejaba 122 px más abajo.
- **Un ancla nativa (`href="#…"`) crea una entrada sin estado**, y React Router
  pierde la cuenta en la siguiente navegación. `registrar` se la devuelve.
- **Un ancla se lleva también el foco** (`irAlAncla`), como hace el navegador
  con las suyas. Si no, el siguiente Tab seguía desde el índice.
- **Un `<iframe>` que cambia de `src` también añade una entrada**, y el primer
  "Volver" deshacía el mapa sin salir de la página. Pasaba en el pie, cuando la
  dirección llegaba después que el mapa. Los mapas llevan `key` con su
  dirección: si cambia, se monta otro.
- **Los pasos se cuentan desde donde está el historial ahora**, no desde lo que
  se pinta: con el chunk todavía en camino, un segundo clic volvería de más.
- **Una página que acaba en controles deja `pb-20`.** A media página lo que tape
  el botón de subir se aparta deslizando; al final, no, y tapaba "Eliminar" y
  "Siguiente" en las listas del panel. Con una barra propia pegada abajo, ponle
  `data-barra-inferior`: el botón se coloca justo encima.
