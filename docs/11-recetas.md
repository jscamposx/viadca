# 11. Recetas

Pasos concretos para los cambios más habituales. Cada receta termina igual:
**`pnpm verify`**, y si el cambio se ve en pantalla, recorrerlo contra
`pnpm build && pnpm preview` en claro, en oscuro y en los tres tamaños de
referencia.

## Añadir una página pública

1. **Ruta.** Añade la constante en `ROUTES` (`src/app/routes.ts`). Si tiene
   parámetros, añade también un builder (`toX = (id) => …`). Si debe aparecer
   en buscadores, añádela a `SITEMAP_ROUTES`.
2. **Página.** Crea `src/features/<dominio>/pages/<Nombre>Page.tsx`. Solo
   ensambla componentes y llama a `usePageSeo`:

   ```tsx
   import { usePageSeo } from "@/app/usePageSeo";
   import { ROUTES } from "@/app/routes";

   export default function OfertasPage() {
     usePageSeo(ROUTES.offers);
     return (
       <main id="main-content" className="min-h-dvh bg-window">
         <h1>…</h1>
         {/* secciones */}
       </main>
     );
   }
   ```

   El `id="main-content"` es el destino del `SkipLink`. Un solo `<main>` y
   un solo `<h1>` visible. El fondo de página es
   `bg-window`, nunca `bg-card`.

3. **Metadatos.** Añade la entrada en `PAGE_SEO` (`src/app/seo.ts`) con
   `title` y `description`. Si no debe indexarse, `noindex: true`.
4. **API pública de la feature.** Exporta la página en el `index.ts` de la
   feature.
5. **Registro perezoso y `<Route>`** en `src/App.tsx`:

   ```tsx
   const OfertasPage = perezosa(
     ROUTES.offers,
     () => import("./features/offers/pages/OfertasPage"),
   ); // { publica: false } si no debe entrar en la precarga ociosa

   <Route path={ROUTES.offers} element={<OfertasPage />} />;
   ```

6. **Enlaces.** Desde otras pantallas, `<Link to={ROUTES.offers}>`. Si una
   tarjeta enlaza a la página, marca su contenedor con `data-superficie` para
   que la transición crezca desde la tarjeta entera.
7. **"Volver".** Dale nombre a la ruta en `DESTINOS` (`src/app/destinos.ts`), o
   apúntala en `NUNCA` de `destinos.test.ts` si no tiene sentido volver a ella:
   la prueba falla hasta que se decide. `UnifiedNav` ya trae la flecha; sin esa
   cabecera, pon `<BackLink respaldo={ROUTES.home} />`. El botón de subir sale
   solo; si la página no acaba en el pie, deja `pb-20` para que no tape lo
   último.
8. **Lo que se despliega.** Un "ver más" o un acordeón va con
   `useRecordado("nombre", inicial)` en vez de `useState`: así, al volver, la
   página está como se dejó ([doc 6](06-navegacion-y-rendimiento.md)).

## Añadir una página al panel

Igual que la anterior, con estas diferencias:

- La constante va bajo `/admin/…` y el `<Route>` es **hijo** del de `/admin`,
  con `path={adminChildPath(ROUTES.adminX)}`.
- Registro con `{ publica: false }`.
- **No** llames a `usePageSeo`: `AdminLayout` ya aplica `ADMIN_SEO` (con
  `noindex`) a todo el panel.
- Añade el enlace a la navegación del panel en
  `features/admin/components/adminNavLinks.ts`.
- Si es una lista, su búsqueda, filtros y orden van con `useUrlParam`, y la
  página con `useUrlPage()`, para volver a ella como estaba. Lo que se filtre
  en el cliente, con `{ conservaPagina: true }`. El hook que pide los datos llama
  a `usePaginaQueExiste`: al borrar lo último de una página, pasa a la anterior.
- Sin credenciales de admin en local, escribe una prueba de página con los
  hooks de datos simulados (ver `src/test/features/admin/pages/`).

## Consumir un endpoint nuevo

1. **Esquema** en `src/shared/api/schemas/<recurso>.ts`, con
   `z.looseObject` y campos `.nullable().optional()`. Exporta el tipo con
   `z.infer`. Si el backend manda números como texto, usa
   `z.union([z.number(), z.string()])`.
2. **Servicio** en `src/shared/api/<recurso>Service.ts`:

   ```ts
   export const getOfertas = (params?: Record<string, unknown>) =>
     apiClient.get<unknown>("/ofertas", { params });
   ```

   Devuelve `unknown`; aquí no se valida.

3. **Clave** en `queryKeys` (`src/shared/api/queryKeys.ts`), jerárquica:

   ```ts
   ofertas: {
     all: ["ofertas"] as const,
     lista: (params?: Record<string, unknown>) =>
       ["ofertas", "lista", params ?? {}] as const,
   },
   ```

4. **Hook** en `features/<dominio>/hooks/useOfertas.ts`:

   ```ts
   export const useOfertas = (params: Record<string, unknown>) =>
     useQuery({
       queryKey: queryKeys.ofertas.lista(params),
       queryFn: async ({ signal }) => {
         const res = await api.ofertas.getOfertas(params, signal);
         return parseResponse("ofertas.lista", ListaOfertasSchema, res.data);
       },
     });
   ```

   Todo lo que use la `queryFn` va en la clave (el linter lo exige).

5. **Escrituras** con `useMutation`; en `onSuccess`, invalida por prefijo
   (`queryClient.invalidateQueries({ queryKey: queryKeys.ofertas.all })`).
6. **Errores en pantalla:** `mensajeDeError(error, "No se pudieron cargar las
   ofertas")`. Si la pantalla entera depende del dato, `ErrorScreen` con
   `onRetry={refetch}`; si el resto de la pantalla sirve, `ErrorState`. Nunca
   `window.location.reload()` para repetir una petición.

## Añadir un filtro que vive en la URL

```ts
const [destino, setDestino] = useUrlParam("destino", "");
const { page, onPageChange } = useUrlPage();
```

- El valor por defecto fija el tipo y no se escribe en la URL.
- Varias escrituras en el mismo manejador (por ejemplo "Limpiar filtros")
  funcionan **solo** a través de estos hooks; no mezcles con
  `useSearchParams` directo.
- Cambiar un filtro ya devuelve a la página 1; no hace falta hacerlo a mano.
- Los diálogos de confirmación no van a la URL.

## Añadir un formulario

1. Esquema Zod en `features/<dominio>/schemas.ts`, con mensajes en español y
   nombres de campo del cable.
2. `useForm({ resolver: zodResolver(Esquema), mode: "onTouched" })`.
3. `<form noValidate onSubmit={handleSubmit(enviar)}>`, y en los inputs
   obligatorios `required` (por accesibilidad; la validación la hace Zod).
4. Cada `<input>` con su `<label>` asociado y el error debajo, con
   `aria-invalid` y `aria-describedby`.
5. Botón de envío con `aria-busy` y texto de estado ("Guardando…"), **sin
   spinner**.
6. Pruebas del esquema: un caso por rama de fallo.

Para un campo nuevo del **formulario de paquete**, léete antes
[doc 5](05-estado-y-formularios.md#el-formulario-de-paquete): la comprobación
va a la lista del `superRefine` de `PaqueteFormSchema`, y hay que revisar
`packageFormMapper` (backend → formulario) y `packagePayload` (formulario →
backend).

## Añadir o cambiar un color

1. Declara el valor `--vd-<nombre>` en `:root` de `src/styles/theme.css`, y su
   par oscuro **en los dos bloques** de tema oscuro (el de
   `prefers-color-scheme` y el de `[data-theme="dark"]`).
2. Expónlo en `@theme inline` como `--color-<nombre>: var(--vd-<nombre>)`.
3. Si es un fondo sólido con texto encima, crea también su `-fg` y úsalos
   siempre juntos.
4. **Mide el contraste** de cada par en los dos temas contra el CSS del build
   (≥ 4,5:1 para texto normal). Si depende del acento, mídelo con los ocho
   acentos.
5. Si es de una escala nueva (radio, sombra, animación), decláralo en
   `src/shared/utils/cn.ts`.

## Cambiar la curva de un movimiento

1. Edita `MUELLES` en `src/shared/utils/spring.ts`.
2. `pnpm test`: falla `spring.test.ts` e imprime la curva nueva.
3. Pega la curva y la duración en `--vd-ease-*` y `--vd-duration-*` de
   `theme.css`, y actualiza el snapshot.
4. Verifícalo en el navegador contra `pnpm preview`: un `linear()` mal formado
   se descarta sin error y la animación sale lineal.

## Antes de dar algo por terminado

- [ ] `pnpm verify` en verde.
- [ ] Ningún literal de ruta: todo sale de `ROUTES` o de un builder.
- [ ] Sin `useEffect` + `useState` para pedir datos.
- [ ] Sin `<div onClick>`; los controles que solo navegan son `<Link>`.
- [ ] Clases dinámicas con `cn()`; pares fondo/texto juntos.
- [ ] La página llama a `usePageSeo` (o está bajo `AdminLayout`).
- [ ] Todo "Volver" es `BackLink`, y la ruta nueva está decidida en
      `destinos.ts`.
- [ ] Revisado en claro y en oscuro (incluido oscuro elegido a mano), a
      320×568, 390×844 y 844×390.
- [ ] Si toca el formulario de paquete: payload del PATCH revisado en la
      pestaña de red.
- [ ] Si un archivo pasa de 150 líneas, lleva una línea que lo justifica.
