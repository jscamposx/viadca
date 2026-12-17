import { FiUser } from "react-icons/fi";
import { useAuth } from "@/app/AuthContext";
import { cn } from "@/shared/utils/cn";
import { avatarVariants } from "./adminVariants";

/** Los tres tamaños que declara `avatarVariants`. */
type TamanoDeAvatar = "sm" | "md" | "lg";

const UserAvatar = ({
  name = null,
  email = null,
  avatarUrl = null,
  size = "md",
  showInfo = true,
}: {
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  size?: TamanoDeAvatar;
  showInfo?: boolean;
}) => {
  const { user } = useAuth();

  // Usar datos del usuario autenticado si no se pasan props específicos.
  // El campo del backend es `nombre_completo`: `nombre` no existe en
  // `UsuarioSchema`, asi que leerlo no daba nunca el nombre y caia a
  // `usuario`. Igual `email`, que en el cable es `correo`.
  const rawName = name || user?.nombre_completo || user?.usuario || "Usuario";
  const rawEmail = email || user?.correo || "No especificado";

  // Normalizar espacios y recortar extremos
  const normalize = (str?: string | null) =>
    (str || "").toString().trim().replace(/\s+/g, " ");
  const normalizedName = normalize(rawName);
  const normalizedEmail = normalize(rawEmail);

  // Estrategia de truncado manual (además del CSS) para nombres *muy* largos sin espacios
  const smartTruncate = (str: string, max = 38) => {
    if (!str) return "";
    if (str.length <= max) return str;
    // Si no hay espacios (token único), cortar más agresivamente
    if (!/\s/.test(str)) {
      return str.slice(0, max - 3) + "...";
    }
    return str.slice(0, max - 1).trimEnd() + "…";
  };

  const displayName = smartTruncate(normalizedName, 38);
  const displayEmail = smartTruncate(normalizedEmail, 48);

  const getInitials = (name?: string | null) => {
    if (!name) return "U";

    // Si es un solo nombre o palabra, tomar primera letra
    const words = name.trim().split(" ");
    if (words.length === 1) {
      return (words[0] ?? "").charAt(0).toUpperCase();
    }

    // Si son múltiples palabras, tomar primeras letras de las primeras dos palabras
    return words
      .slice(0, 2)
      .map((word: string) => word.charAt(0))
      .join("")
      .toUpperCase();
  };

  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className={cn("relative shrink-0", avatarVariants({ size }))}>
        <div className="h-full w-full overflow-hidden rounded-full">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-accent-bg font-semibold text-white">
              {displayName ? (
                getInitials(displayName)
              ) : (
                <FiUser className="h-1/2 w-1/2" />
              )}
            </div>
          )}
        </div>

        {/* Indicator en línea */}
        <div className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-white bg-success-bg" />
      </div>

      {showInfo && (
        <div className="max-w-[10.5rem] min-w-0 flex-1 sm:max-w-[12rem] md:max-w-[13rem] xl:max-w-[14rem]">
          <p
            className="truncate leading-snug font-semibold text-fg"
            title={normalizedName}
          >
            {displayName}
          </p>
          <p
            className="truncate text-xs leading-tight text-muted"
            title={normalizedEmail}
          >
            {displayEmail}
          </p>
        </div>
      )}
    </div>
  );
};

export default UserAvatar;
