import { lazy, useState, type ComponentType } from "react";

/**
 * `lazy`, pero que **deja de suspender** en cuanto su módulo está cargado.
 *
 * `React.lazy` suspende **siempre** la primera vez que se renderiza, aunque el
 * módulo ya esté en memoria, y React tarda 300 ms en retirar un `fallback` que
 * acaba de poner. Así que lo que hace falta no es tener el módulo, es **no
 * pasar por `lazy`**.
 */
export const conPrecarga = <P extends object>(
  cargar: () => Promise<{ default: ComponentType<P> }>,
) => {
  const Perezoso = lazy(cargar) as unknown as ComponentType<P>;
  let resuelto: ComponentType<P> | null = null;
  let enCurso: Promise<boolean> | null = null;

  const precargar = () => {
    enCurso ??= cargar().then(
      (modulo) => {
        resuelto = modulo.default;
        return true;
      },
      () => {
        // No es un error: quien la pidió mira si llegó. Volver a pedirla puede no
        // bastar, porque Safari recuerda el `import()` que falló.
        enCurso = null;
        return false;
      },
    );
    return enCurso;
  };

  /**
   * Se elige **una vez por montaje**, y por eso va en un estado.
   *
   * Elegir en cada render cambia de componente si la precarga termina con la
   * página ya puesta, y para React un componente distinto es desmontar todo.
   * Pasaba al entrar directo a `/paquetes`: la primera tecla en el buscador
   * después de la precarga ociosa repintaba la página entera y quitaba el foco.
   */
  const Componente = (props: P) => {
    const [Elegido] = useState(() => resuelto ?? Perezoso);
    return <Elegido {...props} />;
  };

  return { Componente, precargar, cargado: () => resuelto !== null };
};
