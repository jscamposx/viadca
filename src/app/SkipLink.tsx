import { irAlAncla } from "@/app/scrollDePagina";

const CONTENIDO = "#main-content";

/**
 * Salto al contenido. Debe ser lo primero que recibe el foco en la página:
 * sin él, un usuario de teclado tiene que recorrer toda la navegación en
 * cada carga para llegar al contenido.
 *
 * Se mantiene fuera de pantalla hasta que recibe el foco. No deja que salte el
 * navegador porque su salto añade una entrada al historial, y "Volver" cuenta
 * entradas; el `href` queda de respaldo.
 */
const SkipLink = () => (
  <a
    href={CONTENIDO}
    onClick={(evento) => {
      if (irAlAncla(CONTENIDO)) evento.preventDefault();
    }}
    className="sr-only rounded-control bg-accent-bg text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[9999] focus:px-4 focus:py-2 focus:outline-2 focus:outline-offset-2 focus:outline-accent"
  >
    Saltar al contenido
  </a>
);

export default SkipLink;
