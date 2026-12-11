/**
 * Fantasma de un formulario de admin mientras llegan sus datos.
 *
 * Reemplaza a los spinners a pantalla completa que había en las dos páginas de
 * edición. La diferencia no es estética: un spinner centrado no dice **nada**
 * sobre lo que viene, así que la página salta de un vacío a un formulario
 * entero; un fantasma con la forma correcta reserva el hueco y lo que llega
 * encaja donde ya estaba mirando el ojo.
 *
 * Mismo vocabulario que los demás esqueletos del repo (`PackageListSkeleton`,
 * `PackageSkeleton`): `animate-pulse` sobre `bg-divider`, dentro de una
 * tarjeta con el borde de 1px de siempre.
 */
export type FormSkeletonProps = {
  /** Cuántas filas de campo dibujar. */
  campos?: number;
};

const FormSkeleton = ({ campos = 6 }: FormSkeletonProps) => (
  <div
    role="status"
    aria-live="polite"
    className="mx-auto w-full max-w-3xl px-4 py-8"
  >
    <span className="sr-only">Cargando el formulario…</span>

    <div aria-hidden="true" className="animate-pulse">
      <div className="mb-6 h-8 w-1/3 rounded-control bg-divider" />

      <div className="rounded-card border border-border-subtle bg-card p-5 sm:p-6">
        {Array.from({ length: campos }).map((_, indice) => (
          <div key={indice} className="mb-5 last:mb-0">
            <div className="mb-2 h-4 w-28 rounded-control bg-divider" />
            <div className="h-10 w-full rounded-control bg-divider" />
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <div className="h-11 w-28 rounded-control bg-divider" />
        <div className="h-11 w-36 rounded-control bg-divider" />
      </div>
    </div>
  </div>
);

export default FormSkeleton;
