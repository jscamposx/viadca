import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";

const Input = forwardRef(({ className, invalid, ...props }, ref) => (
  <input
    ref={ref}
    aria-invalid={invalid || undefined}
    className={cn(
      "h-10 w-full rounded-control border border-border-subtle bg-view px-3 text-sm text-fg",
      "placeholder:text-muted",
      "focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent",
      "disabled:opacity-50",
      invalid && "border-destructive focus-visible:outline-destructive",
      className,
    )}
    {...props}
  />
));

Input.displayName = "Input";

export default Input;
