import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";
import { buttonVariants } from "./variants";

const Button = forwardRef(
  ({ className, variant, size, pill, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, pill }), className)}
      {...props}
    />
  ),
);

Button.displayName = "Button";

export default Button;
