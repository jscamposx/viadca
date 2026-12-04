import { forwardRef } from "react";
import { cn } from "@/shared/utils/cn";
import { cardVariants } from "./variants";

const Card = forwardRef(({ className, variant, padding, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(cardVariants({ variant, padding }), className)}
    {...props}
  />
));

Card.displayName = "Card";

export default Card;
