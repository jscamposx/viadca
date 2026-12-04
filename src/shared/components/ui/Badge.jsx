import { cn } from "../../utils/cn";
import { badgeVariants } from "./variants";

const Badge = ({ className, tone, ...props }) => (
  <span className={cn(badgeVariants({ tone }), className)} {...props} />
);

export default Badge;
