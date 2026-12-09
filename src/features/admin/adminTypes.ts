import type {
  Mayorista,
  Paquete,
  PaquetesStats,
  Usuario,
} from "@/shared/api/schemas";
import type { PaqueteDetallado } from "@/features/package";

/**
 * Las formas que comparten los componentes del panel.
 *
 * No duplican los esquemas Zod de `shared/api`: los extienden con lo que
 * el panel añade por su cuenta —el estado de selección de una fila, los
 * contadores que el backend no manda— y les ponen un nombre, para no
 * repetir la misma intersección en veinte archivos.
 */

/**
 * Un paquete en la lista del panel.
 *
 * `url` y `clave_mayorista` no estan en `PaqueteSchema` —pasan por ser
 * `looseObject`— pero los endpoints del panel los devuelven y las
 * tarjetas los pintan. La clave canonica del codigo es `codigoUrl`, que
 * es la que usan las paginas publicas.
 */
export type PaqueteDeAdmin = PaqueteDetallado & {
  url?: string | null;
  clave_mayorista?: string | null;
};

/**
 * Un mayorista en la lista del panel.
 *
 * Las fechas no estan en `MayoristaSchema` —el esquema es `looseObject`,
 * asi que pasan sin declararse— pero `MayoristaCard` las pinta, con las
 * dos grafias que ha devuelto el backend.
 */
export type MayoristaDeAdmin = Mayorista & {
  tipos_productos?: string[] | null;
  paquetes_count?: number | null;
  creadoEn?: string | null;
  created_at?: string | null;
  actualizadoEn?: string | null;
};

/**
 * Un usuario en la lista del panel.
 *
 * Las fechas de registro llegan con cinco grafias distintas segun el
 * endpoint y `UserCard` las prueba en orden; `email` es el alias que a
 * veces acompana a `correo`.
 */
export type UsuarioDeAdmin = Usuario & {
  ultimo_acceso?: string | null;
  paquetes_count?: number | null;
  email?: string | null;
  creadoEn?: string | null;
  createdAt?: string | null;
  created_at?: string | null;
  fechaCreacion?: string | null;
  fecha_creacion?: string | null;
  fechaRegistro?: string | null;
  emailVerificado?: boolean | null;
  verificado?: boolean | null;
};

/**
 * Los totales de la lista.
 *
 * `inactivos` es opcional porque el backend no siempre lo manda, y
 * entonces `PackageStatsChips` lo cuenta sobre la página cargada.
 */
export type EstadisticasDePaquetes = PaquetesStats & {
  paquetes?: number | null;
  inactivos?: number | null;
};

/**
 * Un elemento de la papelera, de cualquiera de las tres colecciones.
 *
 * `usePapelera` los junta en una lista y les pone `type` y `name` para
 * que una sola tarjeta sirva para los tres.
 */
/**
 * El dialogo de confirmacion de `/admin/usuarios`.
 *
 * Es el mismo objeto para las tres acciones: borrar, cambiar el rol y
 * ascender a administrador, que pide una confirmacion mas fuerte.
 * `user` es nulo mientras esta cerrado.
 */
export type DialogoDeUsuario = {
  isOpen: boolean;
  type: "" | "delete" | "role-change" | "role-admin";
  user: UsuarioDeAdmin | null;
  newRole?: string | null;
};

export type ElementoDePapelera = {
  id?: string | number;
  type: "paquete" | "mayorista" | "usuario";
  /** El nombre a enseñar: `titulo`, `nombre` o `usuario`, segun el tipo. */
  name?: string | null;
  titulo?: string | null;
  nombre?: string | null;
  usuario?: string | null;
  eliminadoEn?: string | null;
  eliminado_en?: string | null;
  // Lo que solo trae un paquete.
  imagen_principal?: string | null;
  url?: string | null;
  codigoUrl?: string | null;
  moneda?: string | null;
  precio_base?: number | string | null;
  destinos?: { nombre?: string | null }[] | null;
  // Lo que solo trae un mayorista o un usuario.
  clave?: string | null;
  correo?: string | null;
  email?: string | null;
  telefono?: string | null;
  rol?: string | null;
  [clave: string]: unknown;
};

/** Lo que devuelve el endpoint de lista, ya desempaquetado. */
export type ListaPaginada<T> = {
  data: T[];
  totalPages?: number;
  totalItems?: number;
  page?: number;
  limit?: number;
};

export type { Mayorista, Paquete, Usuario };
