import { cn } from "@/shared/utils/cn";
import { badgeVariants } from "./variants";

const Badge = ({ className, tone, variant, ...props }) => (
  <span
    className={cn(badgeVariants({ tone, variant }), className)}
    {...props}
  />
);

export default Badge;
