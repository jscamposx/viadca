import { Link } from "react-router-dom";
import { ROUTES } from "@/app/routes";
import { cn } from "@/shared/utils/cn";
import { buttonVariants } from "@/shared/components/ui/variants";

/** Accesos de entrar y registrarse cuando no hay sesión (escritorio). */
const NavAuthButtons = ({ onImage }: { onImage?: boolean }) => (
  <div className="hidden shrink-0 items-center gap-2 lg:flex">
    <Link
      to={ROUTES.login}
      className={cn(
        buttonVariants({ variant: "flat" }),
        onImage && "text-white hover:bg-white/15",
      )}
    >
      Iniciar sesión
    </Link>
    <Link
      to={ROUTES.register}
      className={cn(
        buttonVariants({ variant: "suggested" }),
        onImage && "bg-white/15 text-white hover:bg-white/25",
      )}
    >
      Registrarse
    </Link>
  </div>
);

export default NavAuthButtons;
