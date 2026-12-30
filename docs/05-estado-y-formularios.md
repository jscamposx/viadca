# 5. Estado y formularios

## ¿Dónde vive este estado?

```mermaid
flowchart TD
  P{"¿Viene del servidor?"} -->|sí| Q["TanStack Query<br/><small>doc 3</small>"]
  P -->|no| U{"¿Tiene sentido<br/>compartirlo en un enlace?<br/><small>filtro, búsqueda, página, modal enlazable</small>"}
  U -->|sí| URL["URL<br/><small>useUrlParam / useUrlFilterObject</small>"]
  U -->|no| G{"¿Es global y sobrevive<br/>a la navegación?<br/><small>sesión, preferencia</small>"}
  G -->|sí| Z["Zustand"]
  G -->|no| D{"¿Se puede calcular<br/>a partir de otro estado?"}
  D -->|sí| R["Se calcula en el render<br/><small>nunca useState</small>"]
  D -->|no| S["useState local"]
```

### En la URL

Filtros, búsqueda y paginación van a la query string con los hooks de
`src/shared/hooks/useUrlState.ts`. La foto abierta en la ficha de un paquete
también, con `useFotoAbierta`. El detalle de una tarea sigue en estado local.

```ts
const [search, setSearch] = useUrlParam("q", "");
const [categoria, setCategoria] = useUrlParam("cat", "todos");
```

| Hook                          | Para qué                                                                                                                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useUrlParam(clave, defecto)` | Un parámetro. El tipo sale del valor por defecto (texto, número o booleano). El valor por defecto no se escribe en la URL                                                                      |
| `useUrlPage()`                | La página de una lista. Cambiar otro parámetro la devuelve a la 1, salvo si lleva `{ conservaPagina: true }`: es para lo que filtra u ordena en el cliente, que solo toca la página ya cargada |
| `useUrlFilters(claves)`       | Varios parámetros de texto a la vez                                                                                                                                                            |
| `useUrlFilterObject(esquema)` | Un objeto de filtros con su esquema                                                                                                                                                            |

Así un filtro sobrevive a una recarga, sigue puesto al volver de una ficha y la
vista se puede compartir. Se escribe con `replace`: "atrás" sale de la página en
vez de deshacer el filtro letra a letra. Abrir una foto hace lo contrario, añade
una entrada, para que "atrás" la cierre
([doc 6](06-navegacion-y-rendimiento.md#una-foto-abierta)).

**Escribir dos parámetros en el mismo manejador funciona solo a través de
estos hooks.** `setSearchParams` no es un `setState`: llama a `navigate`, y la
función que recibe parte de los parámetros del render, no de la escritura
anterior. Dos `setX("")` seguidos dejaban solo el último (por eso "Limpiar
filtros" no limpiaba). El hook compone todas las escrituras del mismo tick
sobre la misma `URLSearchParams`. Si se escribe la query a mano con
`useSearchParams`, el problema vuelve.

**Lo que no va en la URL:** los diálogos de confirmación. Con "¿estás seguro?"
en la query, recargar o compartir el enlace reabre un diálogo destructivo.

### En Zustand

Tres stores en `src/app/`, todos de estado de cliente global y ninguno con
datos de servidor:

| Store              | Qué guarda                                      | Persistencia (`localStorage`)  |
| ------------------ | ----------------------------------------------- | ------------------------------ |
| `authSessionStore` | `hasSession` (ver [doc 4](04-autenticacion.md)) | `auth_session`                 |
| `themeStore`       | Tema (`sistema`/`claro`/`oscuro`) y acento      | `viadca_tema`, `viadca_acento` |
| `motionStore`      | Movimiento (`sistema`/`normal`/`reducido`)      | `viadca_movimiento`            |

Las tres preferencias usan el mismo modelo: **`sistema` es el valor por
defecto y no se guarda**. Elegirlo borra la clave y el atributo del `<html>`,
así que la ausencia significa "sigue al sistema operativo". `claro` no es lo
mismo que `sistema`: significa "claro aunque mi sistema esté en oscuro".

No se crean stores nuevos para parecer conformes. El único estado global de
cliente que falta es un flujo de reserva, y todavía no existe.

### Derivados: nunca en `useState`

Un valor que se puede calcular a partir de otro estado se calcula en el render.
Un `useEffect` que solo hace `setX(f(y))` es la forma del antipatrón. Un estado
que se reinicia al cambiar un prop o la ruta se ajusta también en el render,
comparando con el valor anterior: así cierra `UnifiedNav` sus menús al navegar. Y
la búsqueda contra el backend se retrasa con `useDeferredValue`.

## Formularios: React Hook Form + Zod

Todos los formularios usan `useForm` con `zodResolver(esquema)`. Los esquemas
viven junto a su feature:

| Archivo                       | Esquemas                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `features/auth/schemas.ts`    | `LoginSchema`, `RegisterSchema`, `ForgotPasswordSchema`, `ResetPasswordSchema`, y `fuerzaDeContrasena` |
| `features/profile/schemas.ts` | `ProfileFormSchema` (lo reutiliza también el perfil del panel)                                         |
| `features/admin/schemas.ts`   | `MayoristaFormSchema`, `BuscarPaqueteSchema`, `PaqueteFormSchema`, `PaqueteEdicionSchema`              |

Los mensajes de error están en español y los nombres de campo son los del
cable (`tipo_producto`, `contrasena`), sin traducir.

### El formulario de paquete

Es el más grande de la app y tiene su propia arquitectura:

```mermaid
flowchart TD
  NP["NewPackagePage<br/><small>FormProvider</small>"] --> UPF["usePackageForm<br/><small>useForm + zodResolver(PaqueteFormSchema)<br/>mode: onTouched</small>"]
  UPF --> D["usePackageDestinations"]
  UPF --> H["useHotelImages"]
  UPF --> S["usePackageSubmit<br/><small>crear (POST) o editar (PATCH)</small>"]
  S --> M["packageFormMapper<br/><small>backend → formulario</small>"]
  S --> PL["packagePayload<br/><small>formulario → backend</small>"]
  S --> PH["patchHelper<br/><small>solo lo que cambió</small>"]
  NP --> SUB["subformularios<br/><small>useFormContext()</small>"]
  SUB --> B["BasicInfoForm"]
  SUB --> PR["PricingForm"]
  SUB --> MY["MayoristasForm"]
  SUB --> UV["UsuariosVisibilidadForm"]
  SUB --> W["widgets por callback:<br/>LocationSelector, DestinationImageManager, HotelFinder"]
```

Cosas que conviene saber antes de tocarlo:

1. **`PaqueteFormSchema` valida el objeto entero en un `superRefine`**, no con
   un tipo Zod por campo. Los valores vienen de `<input>`: cadena, número,
   `null` o ausente, y las tres últimas significan "vacío". Con un tipo por
   campo, una clave ausente fallaría en el tipo antes de llegar a la
   comprobación, y el administrador leería "expected nonoptional" en vez de
   "La fecha de inicio es obligatoria". **Un campo nuevo va a la lista de
   comprobaciones**, no al `z.looseObject({})`.
2. **Tres componentes no registran campos y está bien.** El mapa, el subidor
   de imágenes y el buscador de hoteles escriben por callback (`onMapClick`,
   `onImagesChange`, `onHotelSelect`).
3. **El precio que se teclea no es el que se guarda.** El administrador
   escribe el total antes de descuento (`precio_original`); al backend viaja
   `precio_total`, el precio final. `precio_original` existe para no tener que
   reconstruirlo al reabrir el paquete.
4. **Un descuento mayor que el total se avisa en rojo**, deja el precio final
   vacío y bloquea el alta. En edición (`PaqueteEdicionSchema`) el precio no es
   obligatorio, así que ese estado sí puede guardarse.
5. **Cuándo se marca un error.** Al salir del campo: `titulo`, fechas y
   `personas`, que tienen un input 1 a 1 con su comprobación. Solo al guardar:
   `precio_total` (derivado) y las coordenadas (las escribe el mapa).
6. **Los `<input>` llevan `required` y el `<form>` lleva `noValidate`.** El
   atributo se queda por lo que anuncia a un lector de pantalla; la validación
   nativa se apaga para que se vean los mensajes de Zod y no el globo del
   navegador.
7. **Los campos de dinero usan `useNumericField`**: se muestran con separador
   de miles y se guardan crudos. Su `name` solo admite las claves del
   formulario que son numéricas.

### Leer números de un formulario

`aNumeroDeFormulario` (`features/admin/packageFormTypes.ts`) reproduce
`parseFloat(valor || 0)`: vacío y `null` dan **0**; un texto que no es número
da **`NaN`**. Esa diferencia decide si un precio sale calculado o vacío, y no
se ve en pantalla sino en el total guardado. Hay pruebas que lo fijan.
