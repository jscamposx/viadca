import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/utils/cn";

export type DividerProps = Omit<
  ComponentPropsWithoutRef<"hr">,
  "aria-orientation"
> & {
  orientation?: "horizontal" | "vertical";
};

/** Divisor de 1px. En Adwaita sustituye a la sombra para separar superficies. */
const Divider = ({
  className,
  orientation = "horizontal",
  ...props
}: DividerProps) => (
  <hr
    role="separator"
    aria-orientation={orientation}
    className={cn(
      "border-0 border-divider",
      orientation === "horizontal"
        ? "h-px w-full border-t"
        : "h-full w-px border-l",
      className,
    )}
    {...props}
  />
);

export default Divider;
