/**
 * Tipos de `generateSitemap.js`, que corre en Node pelado y por eso es
 * JavaScript. Existen para que la prueba de `src/test/scripts` lo importe sin
 * que su `any` implícito se propague (la familia `no-unsafe-*` está en error).
 */

/** Lo que el generador lee de cada paquete de `/paquetes/listado`. */
export interface PaqueteDeSitemap {
  activo?: boolean;
  codigoUrl?: string | null;
  titulo?: string | null;
  duracion_dias?: number | string | null;
  primera_imagen?: string | null;
  fecha_modificacion?: string | null;
  fecha_creacion?: string | null;
}

export function generateSitemap(packages?: PaqueteDeSitemap[]): string;
export function generateRobots(): string;
export function fetchPackages(): Promise<PaqueteDeSitemap[]>;
